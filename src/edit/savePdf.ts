import {
  concatTransformationMatrix,
  degrees,
  drawObject,
  LineCapStyle,
  LineJoinStyle,
  lineTo,
  moveTo,
  PDFDocument,
  popGraphicsState,
  pushGraphicsState,
  setLineCap,
  setLineJoin,
  setLineWidth,
  setStrokingRgbColor,
  stroke,
  type PDFOperator,
} from "pdf-lib";
import type { PDFDocumentProxy } from "pdfjs-dist";
import { BASELINE, LINE_HEIGHT, type EditSession, type TextNote } from "./EditSession";

// Text is embedded as an image (any font, any script) at this many pixels per point (~290 dpi).
const TEXT_PIXELS_PER_POINT = 4;
const MAX_TEXT_PIXELS = 4096 * 4096;

type Matrix = [number, number, number, number, number, number];

const invert = ([a, b, c, d, e, f]: Matrix): Matrix => {
  const det = a * d - b * c;
  return [d / det, -b / det, -c / det, a / det, (c * f - d * e) / det, (b * e - a * f) / det];
};

const rgb = (hex: string): [number, number, number] => {
  const n = Number.parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

/** Builds a new PDF: the original file plus the session's rotations, drawings and text. */
export async function buildEditedPdf(file: File, doc: PDFDocumentProxy, session: EditSession): Promise<Uint8Array<ArrayBuffer>> {
  const pdf = await PDFDocument.load(await file.arrayBuffer(), { updateMetadata: false });
  const pages = pdf.getPages();

  for (const [index, extra] of session.rotatedPages()) {
    const page = pages[index];
    page.setRotation(degrees((page.getRotation().angle + extra) % 360));
  }

  for (const [index, annotations] of session.annotatedPages()) {
    const page = pages[index];
    // Annotations are in PDF.js viewport coordinates at scale 1; this maps them back to PDF space.
    const viewport = (await doc.getPage(index + 1)).getViewport({ scale: 1 });
    const ops: PDFOperator[] = [pushGraphicsState(), concatTransformationMatrix(...invert(viewport.transform as Matrix))];
    for (const annotation of annotations) {
      if (annotation.kind === "ink") {
        ops.push(pushGraphicsState(), ...strokeOps([annotation.points], annotation.color, annotation.width), popGraphicsState());
      } else if (annotation.kind === "signature") {
        const rad = (annotation.angle * Math.PI) / 180;
        const k = annotation.scale;
        ops.push(
          pushGraphicsState(),
          concatTransformationMatrix(Math.cos(rad) * k, Math.sin(rad) * k, -Math.sin(rad) * k, Math.cos(rad) * k, annotation.x, annotation.y),
          ...strokeOps(annotation.strokes, annotation.color, annotation.lineWidth),
          popGraphicsState(),
        );
      } else {
        const image = await rasterizeText(annotation);
        if (!image) continue;
        const embedded = await pdf.embedPng(image.png);
        const name = page.node.newXObject("Image", embedded.ref);
        const rad = (annotation.angle * Math.PI) / 180;
        const cos = Math.cos(rad);
        const sin = Math.sin(rad);
        const { left, top, width, height } = image;
        ops.push(
          pushGraphicsState(),
          concatTransformationMatrix(cos, sin, -sin, cos, annotation.x, annotation.y),
          // Unit image square -> text box; images are drawn bottom-up, the viewport is top-down.
          concatTransformationMatrix(width, 0, 0, -height, left, top + height),
          drawObject(name),
          popGraphicsState(),
        );
      }
    }
    ops.push(popGraphicsState());
    page.pushOperators(...ops);
  }

  return (await pdf.save()) as Uint8Array<ArrayBuffer>;
}

/** Round-capped strokes through each point list ([x0, y0, x1, y1, …]). */
function strokeOps(strokes: number[][], color: string, width: number): PDFOperator[] {
  const ops = [
    setStrokingRgbColor(...rgb(color)),
    setLineWidth(width),
    setLineCap(LineCapStyle.Round),
    setLineJoin(LineJoinStyle.Round),
  ];
  for (const pts of strokes) {
    ops.push(moveTo(pts[0], pts[1]));
    // A lone point becomes a dot.
    if (pts.length === 2) ops.push(lineTo(pts[0], pts[1]));
    for (let i = 2; i < pts.length; i += 2) ops.push(lineTo(pts[i], pts[i + 1]));
    ops.push(stroke());
  }
  return ops;
}

/** Draws a text note to a PNG. The box is relative to the note's origin, in points. */
async function rasterizeText(note: TextNote) {
  await document.fonts.load(`${note.size}px ${note.font}`, note.text).catch(() => undefined);
  const lines = note.text.split("\n");
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d")!;
  ctx.font = `${note.size}px ${note.font}`;
  const textWidth = Math.max(1, ...lines.map((line) => ctx.measureText(line).width));
  const pad = note.size * 0.35;
  const width = textWidth + 2 * pad;
  const height = lines.length * LINE_HEIGHT * note.size + 2 * pad;
  const k = Math.min(TEXT_PIXELS_PER_POINT, Math.sqrt(MAX_TEXT_PIXELS / (width * height)));
  canvas.width = Math.ceil(width * k);
  canvas.height = Math.ceil(height * k);
  ctx.scale(k, k);
  ctx.font = `${note.size}px ${note.font}`;
  ctx.fillStyle = note.color;
  ctx.textBaseline = "alphabetic";
  lines.forEach((line, i) => ctx.fillText(line, pad, pad + (i * LINE_HEIGHT + BASELINE) * note.size));
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
  canvas.width = canvas.height = 0;
  if (!blob) return null;
  return { png: new Uint8Array(await blob.arrayBuffer()), left: -pad, top: -pad, width, height };
}
