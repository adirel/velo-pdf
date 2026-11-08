# Changelog

All notable changes to Velo PDF. Versions follow [Semantic Versioning](https://semver.org/).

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

[1.1.0]: https://github.com/adirel/velo-pdf/releases/tag/v1.1.0
[1.0.0]: https://github.com/adirel/velo-pdf/releases/tag/v1.0.0
