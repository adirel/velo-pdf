import type { PDFDocumentProxy } from "pdfjs-dist";
import { BASELINE, LINE_HEIGHT, type Annotation, type EditSession, type InkStroke, type Signature } from "./EditSession";

const SVG_NS = "http://www.w3.org/2000/svg";

export type EditTool = "draw" | "text" | "sign";

export interface EditStyle {
  color: string;
  /** Stroke width in PDF points. */
  width: number;
  /** CSS font-family list. */
  font: string;
  /** Font size in PDF points. */
  size: number;
  /** Width of a stamped signature, in PDF points. */
  signatureWidth: number;
}

/** Per-page decoration the viewer mounts on each visible page. */
export interface PageOverlay {
  attach(page: number, el: HTMLElement): void;
  detach(page: number): void;
  /** The page's rotation changed. */
  refresh(page: number): void;
}

interface Mounted {
  el: HTMLElement;
  svg: SVGSVGElement;
  g: SVGGElement;
  /** Page size in base coordinates, once known. */
  size: { width: number; height: number } | null;
}

interface Editing {
  page: number;
  textarea: HTMLTextAreaElement;
  x: number;
  y: number;
  angle: number;
  style: EditStyle;
}

const round = (n: number) => Math.round(n * 100) / 100;

/**
 * Shows the session's drawings and text over each visible page and turns pointer
 * input into new ones. Annotations live in base page coordinates, and an SVG
 * transform maps them onto the page as the user rotated it.
 */
export class AnnotationLayer implements PageOverlay {
  #mounted = new Map<number, Mounted>();
  #editing: Editing | null = null;
  #stroke: { annotation: InkStroke; path: SVGPathElement; pointerId: number } | null = null;
  tool: EditTool | null = null;
  style: EditStyle = { color: "#e11d48", width: 3, font: '"Inter Variable", sans-serif', size: 18, signatureWidth: 160 };
  /** The user's saved signature, if any. */
  signature: Signature | null = null;
  /** Called when the sign tool is used but no signature has been drawn yet. */
  onNeedSignature: () => void = () => {};

  constructor(
    private readonly session: EditSession,
    private readonly getDocument: () => PDFDocumentProxy | null,
    private readonly rotationOf: (page: number) => number,
  ) {}

  attach(page: number, el: HTMLElement): void {
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.classList.add("annot-layer");
    svg.setAttribute("preserveAspectRatio", "none");
    const g = document.createElementNS(SVG_NS, "g");
    svg.append(g);
    el.append(svg);
    const mounted: Mounted = { el, svg, g, size: null };
    this.#mounted.set(page, mounted);

    svg.addEventListener("pointerdown", (e) => this.#onPointerDown(page, mounted, e));
    svg.addEventListener("pointermove", (e) => this.#onPointerMove(mounted, e));
    svg.addEventListener("pointerup", (e) => this.#endStroke(e));
    svg.addEventListener("pointercancel", (e) => this.#endStroke(e));

    void this.getDocument()
      ?.getPage(page + 1)
      .then((pdfPage) => {
        if (this.#mounted.get(page) !== mounted) return;
        const { width, height } = pdfPage.getViewport({ scale: 1 });
        mounted.size = { width, height };
        this.refresh(page);
      });
  }

  detach(page: number): void {
    if (this.#editing?.page === page) this.commitText();
    this.#mounted.get(page)?.svg.remove();
    this.#mounted.delete(page);
  }

  refresh(page: number): void {
    const mounted = this.#mounted.get(page);
    if (!mounted?.size) return;
    const { width: w, height: h } = mounted.size;
    const rotation = this.rotationOf(page);
    const swap = rotation % 180 !== 0;
    mounted.svg.setAttribute("viewBox", `0 0 ${swap ? h : w} ${swap ? w : h}`);
    const transforms: Record<number, string> = {
      0: "",
      90: `translate(${h} 0) rotate(90)`,
      180: `translate(${w} ${h}) rotate(180)`,
      270: `translate(0 ${w}) rotate(270)`,
    };
    mounted.g.setAttribute("transform", transforms[rotation]);
    mounted.g.replaceChildren(...this.session.annotations(page).map(render));
  }

  /** Re-renders all visible pages (after undo, discard, …). */
  refreshAll(): void {
    for (const page of this.#mounted.keys()) this.refresh(page);
  }

  /** Finishes the text being typed, if any. */
  commitText(): void {
    const editing = this.#editing;
    if (!editing) return;
    this.#editing = null;
    const text = editing.textarea.value.replace(/\s+$/, "");
    editing.textarea.remove();
    if (!text) return;
    this.session.add({
      kind: "text",
      page: editing.page,
      x: editing.x,
      y: editing.y,
      angle: editing.angle,
      text,
      font: editing.style.font,
      size: editing.style.size,
      color: editing.style.color,
    });
  }

  cancelText(): void {
    this.#editing?.textarea.remove();
    this.#editing = null;
  }

  /** Converts a screen point to base page coordinates. */
  #toPage(mounted: Mounted, clientX: number, clientY: number): { x: number; y: number } {
    const ctm = mounted.g.getScreenCTM();
    if (!ctm) return { x: 0, y: 0 };
    const p = new DOMPoint(clientX, clientY).matrixTransform(ctm.inverse());
    return { x: round(p.x), y: round(p.y) };
  }

  #onPointerDown(page: number, mounted: Mounted, e: PointerEvent): void {
    if (!this.tool || e.button !== 0 || !mounted.size) return;
    e.preventDefault();
    e.stopPropagation();
    if (this.tool === "sign") return this.#stampSignature(page, mounted, e);
    if (this.tool === "text") {
      // A click outside the box being typed in just finishes it.
      if (this.#editing) return this.commitText();
      return this.#startText(page, mounted, e);
    }
    const { x, y } = this.#toPage(mounted, e.clientX, e.clientY);
    const annotation: InkStroke = {
      kind: "ink",
      page,
      color: this.style.color,
      width: this.style.width,
      points: [x, y],
    };
    const path = render(annotation) as SVGPathElement;
    mounted.g.append(path);
    mounted.svg.setPointerCapture(e.pointerId);
    this.#stroke = { annotation, path, pointerId: e.pointerId };
  }

  #onPointerMove(mounted: Mounted, e: PointerEvent): void {
    const stroke = this.#stroke;
    if (!stroke || stroke.pointerId !== e.pointerId) return;
    const events = e.getCoalescedEvents?.() ?? [e];
    for (const ev of events.length ? events : [e]) {
      const { x, y } = this.#toPage(mounted, ev.clientX, ev.clientY);
      const pts = stroke.annotation.points;
      const dx = x - pts[pts.length - 2];
      const dy = y - pts[pts.length - 1];
      // Skip sub-pixel jitter.
      if (dx * dx + dy * dy < 0.25) continue;
      pts.push(x, y);
    }
    stroke.path.setAttribute("d", pathData(stroke.annotation.points));
  }

  #endStroke(e: PointerEvent): void {
    const stroke = this.#stroke;
    if (!stroke || stroke.pointerId !== e.pointerId) return;
    this.#stroke = null;
    stroke.path.remove();
    this.session.add(stroke.annotation);
  }

  /** Places the saved signature centered on the pointer. */
  #stampSignature(page: number, mounted: Mounted, e: PointerEvent): void {
    const signature = this.signature;
    if (!signature) return this.onNeedSignature();
    const { x, y } = this.#toPage(mounted, e.clientX, e.clientY);
    const scale = this.style.signatureWidth / signature.width;
    // Upright on screen, like text.
    const angle = -this.rotationOf(page);
    const rad = (angle * Math.PI) / 180;
    const hx = (signature.width * scale) / 2;
    const hy = (signature.height * scale) / 2;
    this.session.add({
      kind: "signature",
      page,
      x: round(x - (hx * Math.cos(rad) - hy * Math.sin(rad))),
      y: round(y - (hx * Math.sin(rad) + hy * Math.cos(rad))),
      angle,
      scale,
      color: this.style.color,
      ...signature,
    });
  }

  #startText(page: number, mounted: Mounted, e: PointerEvent): void {
    const { x, y } = this.#toPage(mounted, e.clientX, e.clientY);
    const rect = mounted.el.getBoundingClientRect();
    const style = { ...this.style };
    const textarea = document.createElement("textarea");
    textarea.className = "text-editor";
    textarea.rows = 1;
    textarea.spellcheck = false;
    textarea.dir = "auto";
    Object.assign(textarea.style, {
      left: `${((e.clientX - rect.left) / rect.width) * 100}%`,
      top: `${((e.clientY - rect.top) / rect.height) * 100}%`,
      fontFamily: style.font,
      fontSize: `calc(var(--total-scale-factor) * ${style.size}px)`,
      lineHeight: String(LINE_HEIGHT),
      color: style.color,
    });
    const autosize = () => {
      textarea.style.height = "auto";
      textarea.style.width = "auto";
      textarea.style.height = `${textarea.scrollHeight}px`;
      textarea.style.width = `${textarea.scrollWidth + 4}px`;
    };
    textarea.addEventListener("input", autosize);
    textarea.addEventListener("keydown", (ev) => {
      ev.stopPropagation();
      if (ev.key === "Escape") this.cancelText();
      else if (ev.key === "Enter" && !ev.shiftKey) {
        ev.preventDefault();
        this.commitText();
      }
    });
    textarea.addEventListener("blur", () => {
      if (this.#editing?.textarea === textarea) this.commitText();
    });
    textarea.addEventListener("pointerdown", (ev) => ev.stopPropagation());
    mounted.el.append(textarea);
    // Text stays upright on screen whatever the page's rotation.
    this.#editing = { page, textarea, x, y, angle: -this.rotationOf(page), style };
    requestAnimationFrame(() => {
      textarea.focus();
      autosize();
    });
  }
}

function pathData(points: number[]): string {
  let d = `M${points[0]} ${points[1]}`;
  // A single click draws a dot (a zero-length line with round caps).
  if (points.length === 2) return `${d}L${points[0]} ${points[1]}`;
  for (let i = 2; i < points.length; i += 2) d += `L${points[i]} ${points[i + 1]}`;
  return d;
}

function strokePath(points: number[], color: string, width: number): SVGPathElement {
  const path = document.createElementNS(SVG_NS, "path");
  path.setAttribute("d", pathData(points));
  path.setAttribute("fill", "none");
  path.setAttribute("stroke", color);
  path.setAttribute("stroke-width", String(width));
  path.setAttribute("stroke-linecap", "round");
  path.setAttribute("stroke-linejoin", "round");
  return path;
}

function render(annotation: Annotation): SVGElement {
  if (annotation.kind === "ink") return strokePath(annotation.points, annotation.color, annotation.width);
  if (annotation.kind === "signature") {
    const g = document.createElementNS(SVG_NS, "g");
    g.setAttribute(
      "transform",
      `translate(${annotation.x} ${annotation.y}) rotate(${annotation.angle}) scale(${annotation.scale})`,
    );
    for (const points of annotation.strokes) g.append(strokePath(points, annotation.color, annotation.lineWidth));
    return g;
  }
  const text = document.createElementNS(SVG_NS, "text");
  text.setAttribute("transform", `translate(${annotation.x} ${annotation.y}) rotate(${annotation.angle})`);
  text.setAttribute("font-family", annotation.font);
  text.setAttribute("font-size", String(annotation.size));
  text.setAttribute("fill", annotation.color);
  text.setAttribute("xml:space", "preserve");
  annotation.text.split("\n").forEach((line, i) => {
    const span = document.createElementNS(SVG_NS, "tspan");
    span.setAttribute("x", "0");
    span.setAttribute("y", String((i * LINE_HEIGHT + BASELINE) * annotation.size));
    span.textContent = line || " ";
    text.append(span);
  });
  return text;
}
