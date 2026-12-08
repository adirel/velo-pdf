/** A freehand stroke. Points are in the page's base coordinates (PDF.js viewport at scale 1, before any user rotation). */
export interface InkStroke {
  kind: "ink";
  page: number;
  color: string;
  width: number;
  /** Flat [x0, y0, x1, y1, …] list. */
  points: number[];
}

/** A block of text whose top-left corner is at (x, y), rotated by `angle` degrees around it. */
export interface TextNote {
  kind: "text";
  page: number;
  x: number;
  y: number;
  angle: number;
  text: string;
  font: string;
  size: number;
  color: string;
}

/** A saved handwritten signature, drawn once on a pad. Strokes are in the pad's units, origin at the top-left. */
export interface Signature {
  width: number;
  height: number;
  lineWidth: number;
  strokes: number[][];
}

/** A signature stamped on a page: top-left at (x, y), rotated by `angle` degrees and scaled by `scale`. */
export interface SignatureStamp extends Signature {
  kind: "signature";
  page: number;
  x: number;
  y: number;
  angle: number;
  scale: number;
  color: string;
}

export type Annotation = InkStroke | TextNote | SignatureStamp;

type Change =
  | { kind: "annotation"; annotation: Annotation }
  | { kind: "rotate"; page: number; from: number }
  /** Pages were merged in: the document itself was replaced. `undo` brings the previous one back. */
  | { kind: "merge"; undo: () => void };

/** Everything the session holds, to put back after undoing a merge. */
export interface SessionSnapshot {
  annotations: [number, Annotation[]][];
  rotations: [number, number][];
  history: Change[];
}

/** Text layout shared by the on-screen overlay and the saved PDF, so both look the same. */
export const LINE_HEIGHT = 1.25;
export const BASELINE = 1.02;

/**
 * Unsaved edits to the open document: drawings, text and page rotations, with an
 * undo history. Nothing touches the original file until a copy is saved.
 */
export class EditSession {
  #annotations = new Map<number, Annotation[]>();
  #rotations = new Map<number, number>();
  #history: Change[] = [];

  /** Called with the pages a change touched. */
  onChange: (pages: number[]) => void = () => {};

  get changeCount(): number {
    return this.#history.length;
  }

  get dirty(): boolean {
    return this.#history.length > 0;
  }

  annotations(page: number): readonly Annotation[] {
    return this.#annotations.get(page) ?? [];
  }

  /** Extra clockwise rotation (0, 90, 180 or 270) the user applied to a page. */
  rotation(page: number): number {
    return this.#rotations.get(page) ?? 0;
  }

  annotatedPages(): [number, readonly Annotation[]][] {
    return [...this.#annotations].filter(([, list]) => list.length > 0);
  }

  rotatedPages(): [number, number][] {
    return [...this.#rotations];
  }

  add(annotation: Annotation): void {
    const list = this.#annotations.get(annotation.page) ?? [];
    list.push(annotation);
    this.#annotations.set(annotation.page, list);
    this.#history.push({ kind: "annotation", annotation });
    this.onChange([annotation.page]);
  }

  rotate(page: number, delta: number): void {
    const from = this.rotation(page);
    this.#setRotation(page, from + delta);
    this.#history.push({ kind: "rotate", page, from });
    this.onChange([page]);
  }

  /** True if pages were merged in since the file was opened, so the open document is not the file on disk. */
  get merged(): boolean {
    return this.#history.some((change) => change.kind === "merge");
  }

  snapshot(): SessionSnapshot {
    return {
      annotations: [...this.#annotations].map(([page, list]) => [page, [...list]]),
      rotations: [...this.#rotations],
      history: [...this.#history],
    };
  }

  /** Puts back a snapshot, e.g. once the document from before a merge is open again. */
  restore(snapshot: SessionSnapshot): void {
    const pages = new Set([...this.#annotations.keys(), ...this.#rotations.keys()]);
    this.#annotations = new Map(snapshot.annotations.map(([page, list]) => [page, [...list]]));
    this.#rotations = new Map(snapshot.rotations);
    this.#history = [...snapshot.history];
    for (const page of [...this.#annotations.keys(), ...this.#rotations.keys()]) pages.add(page);
    this.onChange([...pages]);
  }

  /**
   * Records a merge. The current edits were baked into the merged document, so they are
   * dropped here; undoing the merge calls `undo`, which is expected to reopen the previous
   * document and `restore()` the snapshot taken before.
   */
  recordMerge(undo: () => void): void {
    const pages = [...this.#annotations.keys(), ...this.#rotations.keys()];
    this.#annotations.clear();
    this.#rotations.clear();
    this.#history = [{ kind: "merge", undo }];
    this.onChange(pages);
  }

  undo(): void {
    const change = this.#history.pop();
    if (!change) return;
    if (change.kind === "merge") {
      change.undo();
    } else if (change.kind === "rotate") {
      this.#setRotation(change.page, change.from);
      this.onChange([change.page]);
    } else {
      const { page } = change.annotation;
      const list = this.#annotations.get(page) ?? [];
      list.splice(list.lastIndexOf(change.annotation), 1);
      this.onChange([page]);
    }
  }

  /** Drops every change, back to the document as it is on disk. */
  clear(): void {
    const pages = new Set([...this.#annotations.keys(), ...this.#rotations.keys()]);
    this.#annotations.clear();
    this.#rotations.clear();
    this.#history = [];
    this.onChange([...pages]);
  }

  #setRotation(page: number, degrees: number): void {
    const normalized = ((degrees % 360) + 360) % 360;
    if (normalized) this.#rotations.set(page, normalized);
    else this.#rotations.delete(page);
  }
}
