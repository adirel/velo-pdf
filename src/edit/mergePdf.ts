import { PDFDocument } from "pdf-lib";

/** Where the pages of the inserted PDF go. */
export type MergeTarget =
  /** Indexes (0-based) of the pages to remove; the new pages take their places, in order. */
  | { replace: number[] }
  | { position: "top" | "bottom" };

/**
 * Merges `insert` into `base` and returns the new file plus the number of pages inserted.
 *
 * Replacing: the selected pages are removed and the inserted PDF's pages fill their slots in
 * order (first new page in the first selected slot, and so on). Extra new pages go right after
 * the last selected slot; if the new PDF is shorter, the remaining selected pages are just removed.
 */
export async function mergePdf(
  base: ArrayBuffer | Uint8Array,
  insert: ArrayBuffer | Uint8Array,
  target: MergeTarget,
): Promise<{ bytes: Uint8Array<ArrayBuffer>; inserted: number }> {
  const pdf = await PDFDocument.load(base, { updateMetadata: false });
  const source = await PDFDocument.load(insert, { updateMetadata: false });
  const pages = await pdf.copyPages(source, source.getPageIndices());

  if ("position" in target) {
    let at = target.position === "top" ? 0 : pdf.getPageCount();
    for (const page of pages) pdf.insertPage(at++, page);
  } else {
    const slots = [...new Set(target.replace)].sort((a, b) => a - b);
    if (!slots.length) throw new Error("No pages selected.");
    // Last slot first, so the indexes of earlier slots stay valid.
    for (let k = slots.length - 1; k >= 0; k--) {
      pdf.removePage(slots[k]);
      if (k < pages.length) pdf.insertPage(slots[k], pages[k]);
    }
    let at = slots[slots.length - 1] + 1;
    for (let k = slots.length; k < pages.length; k++) pdf.insertPage(at++, pages[k]);
  }

  return { bytes: (await pdf.save()) as Uint8Array<ArrayBuffer>, inserted: pages.length };
}
