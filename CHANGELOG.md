# Changelog

All notable changes to Velo PDF. Versions follow [Semantic Versioning](https://semver.org/).

## [1.3.0] - 2026-12-08

### Editing
- Merge & replace pages (M): click the pages to replace (Shift+click for a range), press ✓ and pick another PDF. The selected pages are removed and the new PDF's pages take their places, in order; extra pages go after the last selected one. With no pages selected, choose whether the new PDF goes at the top or the bottom. ✗ (or Esc) goes back to reading. Hovering the button explains how it works.
- A merge is an unsaved change like any other edit: undo it (Ctrl+Z), Discard back to the original file, or Save copy. Pending drawings, text and rotations are kept through the merge.

### Fixes
- In-app dialogs (Discard, unsaved changes) no longer depend on the dialog's close event, which some embedded browsers deliver late or not at all.

## [1.2.0] - 2026-11-09

### Editing
- Sign PDFs (S): draw your signature once on a pad, it's saved in this browser, then click anywhere on a page to stamp it. Small / medium / large sizes, any color, "Redraw" to replace it. Stamped as vector lines, so it stays sharp in the saved PDF.
- Discard and the unsaved-changes prompts use an in-app dialog (the browser's built-in confirm() could be silently blocked).

### Discoverability
- Landing pages in English and Hebrew: Sign PDF, Rotate PDF, Write on PDF, Huge PDF viewer (`scripts/make-landing-pages.mjs`), plus a privacy page, sitemap.xml and robots.txt.
- Deep links `/?tool=sign|write|draw|rotate` open the app ready to use that tool; the installed app gets "Sign" and "Write" shortcuts.
- Open Graph / Twitter cards and structured data on every page; richer web app manifest (categories, screenshots) ready for the Microsoft Store via PWABuilder.

## [1.1.0] - 2026-11-08

### Editing
- Draw on pages with a freehand pen: preset or custom colors, adjustable width (P).
- Add text anywhere on a page with a choice of font, size and color (A). Works with any script, including Hebrew.
- Rotate the current page clockwise (R) or counter-clockwise (Shift+R).
- Edits are pending until saved: an edit bar shows the change count, Undo (Ctrl+Z), Discard (back to the original) and Save copy (Ctrl+S).
- Save copy writes a new PDF ("name (edited).pdf") with rotations applied and drawings/text baked into the pages, then opens it. The original file is never modified.
- Unsaved edits are protected: a prompt appears before opening another file, going home or closing the tab.

### App
- Theme picker with three themes (Neon, Ember, Daylight), remembered between visits.

## [1.0.0] - 2026-10-29

First public release.

### Viewing
- Opens local PDFs by byte range: large files are never read into memory in one piece.
- Virtualized continuous scroll: only visible pages (±1) exist in the DOM.
- Priority render queue that cancels off-screen work on every scroll; quick previews while flinging.
- pdf.js render slices yield to the event loop, so input is never blocked.
- Instant zoom (mouse wheel, pinch, Ctrl +/-), anchored at the cursor; sharp "detail" rendering at high zoom.
- Documents taller than the browser's maximum element height (e.g. 100,000 pages) scroll correctly.
- Memory budget for rendered pages (384 MB), independent of document size.

### Tools
- Full-text search (Ctrl+F) with streamed results, highlights, and next/previous navigation (Enter, F3).
- Text selection tool (T) alongside the hand tool for drag-to-pan (H).
- Dark reading mode (D).
- Fit width / fit page, go to page.

### App
- Installable PWA, works offline.
- Registers as a PDF handler on Windows ("Open with" → Velo PDF).
- Recent files with resume position; history keeps only file references, never contents.
- Drag and drop anywhere, Ctrl+O to open.

[1.2.0]: https://github.com/adirel/velo-pdf/releases/tag/v1.2.0
[1.1.0]: https://github.com/adirel/velo-pdf/releases/tag/v1.1.0
[1.0.0]: https://github.com/adirel/velo-pdf/releases/tag/v1.0.0
