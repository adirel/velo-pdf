import type { Signature } from "./EditSession";

const PAD_LINE_WIDTH = 3;

/**
 * Opens the signature dialog and resolves with the drawn signature (trimmed to its
 * bounding box), or null if the user cancels or leaves the pad empty.
 */
export function drawSignature(dialog: HTMLDialogElement): Promise<Signature | null> {
  const canvas = dialog.querySelector("canvas")!;
  const ctx = canvas.getContext("2d")!;
  const strokes: number[][] = [];
  let current: number[] | null = null;

  // Back the canvas with device pixels so the preview is crisp.
  const rect = canvas.getBoundingClientRect();
  const width = rect.width || 480;
  const height = rect.height || 180;
  canvas.width = Math.round(width * devicePixelRatio);
  canvas.height = Math.round(height * devicePixelRatio);

  const redraw = () => {
    ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.lineWidth = PAD_LINE_WIDTH;
    ctx.lineCap = ctx.lineJoin = "round";
    ctx.strokeStyle = "#111827";
    for (const pts of strokes) {
      ctx.beginPath();
      ctx.moveTo(pts[0], pts[1]);
      if (pts.length === 2) ctx.lineTo(pts[0], pts[1]);
      for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
      ctx.stroke();
    }
    dialog.classList.toggle("has-ink", strokes.length > 0);
  };

  const point = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    return [
      Math.round(((e.clientX - r.left) / r.width) * width * 10) / 10,
      Math.round(((e.clientY - r.top) / r.height) * height * 10) / 10,
    ];
  };
  const down = (e: PointerEvent) => {
    if (e.button !== 0) return;
    e.preventDefault();
    canvas.setPointerCapture(e.pointerId);
    current = point(e);
    strokes.push(current);
    redraw();
  };
  const move = (e: PointerEvent) => {
    if (!current) return;
    for (const ev of e.getCoalescedEvents?.() ?? [e]) current.push(...point(ev));
    redraw();
  };
  const up = () => (current = null);
  const clear = () => {
    strokes.length = 0;
    redraw();
  };

  const clearButton = dialog.querySelector<HTMLButtonElement>("[data-sign-clear]")!;
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);
  clearButton.addEventListener("click", clear);

  redraw();
  dialog.returnValue = "";
  dialog.showModal();

  return new Promise((resolve) => {
    dialog.addEventListener(
      "close",
      () => {
        canvas.removeEventListener("pointerdown", down);
        canvas.removeEventListener("pointermove", move);
        canvas.removeEventListener("pointerup", up);
        canvas.removeEventListener("pointercancel", up);
        clearButton.removeEventListener("click", clear);
        resolve(dialog.returnValue === "ok" && strokes.length ? normalize(strokes) : null);
      },
      { once: true },
    );
  });
}

/** Moves the strokes so their bounding box (with room for the line caps) starts at 0,0. */
function normalize(strokes: number[][]): Signature {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const pts of strokes) {
    for (let i = 0; i < pts.length; i += 2) {
      minX = Math.min(minX, pts[i]);
      maxX = Math.max(maxX, pts[i]);
      minY = Math.min(minY, pts[i + 1]);
      maxY = Math.max(maxY, pts[i + 1]);
    }
  }
  const pad = PAD_LINE_WIDTH / 2;
  const round = (n: number) => Math.round(n * 10) / 10;
  return {
    width: round(maxX - minX + 2 * pad),
    height: round(maxY - minY + 2 * pad),
    lineWidth: PAD_LINE_WIDTH,
    strokes: strokes.map((pts) => pts.map((v, i) => round(v - (i % 2 ? minY : minX) + pad))),
  };
}

const STORAGE_KEY = "velo.signature";

export function loadSignature(): Signature | null {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
    return value && Array.isArray(value.strokes) && value.width > 0 ? (value as Signature) : null;
  } catch {
    return null;
  }
}

export function storeSignature(signature: Signature): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(signature));
  } catch {
    // Storage unavailable: the signature lasts for this session only.
  }
}
