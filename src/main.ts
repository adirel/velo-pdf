import "@fontsource-variable/inter";
import "@fontsource/orbitron/600.css";
import "@fontsource/orbitron/800.css";
import "./style.css";
import "./textLayer.css";
import { AnnotationLayer } from "./edit/AnnotationLayer";
import { EditSession } from "./edit/EditSession";
import { buildEditedPdf } from "./edit/savePdf";
import { drawSignature, loadSignature, storeSignature } from "./edit/SignaturePad";
import { openPdf } from "./pdf/openPdf";
import {
  clearRecent,
  fileFromRecent,
  listRecent,
  removeRecent,
  saveRecent,
  updatePage,
  type RecentFile,
} from "./recentFiles";
import { PdfSearch, type SearchMatch } from "./search/PdfSearch";
import { PdfViewer, type Highlights, type ViewerState } from "./viewer/PdfViewer";

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

const scroller = $<HTMLElement>("scroller");
const empty = $<HTMLElement>("empty");
const status = $<HTMLDivElement>("status");
const docChip = $<HTMLDivElement>("doc-chip");
const fileName = $<HTMLSpanElement>("file-name");
const fileInput = $<HTMLInputElement>("file-input");
const pageInput = $<HTMLInputElement>("page-input");
const pageCount = $<HTMLSpanElement>("page-count");
const zoomValue = $<HTMLSpanElement>("zoom-value");
const sidebar = $<HTMLElement>("sidebar");
const scrim = $<HTMLDivElement>("scrim");
const menuButton = $<HTMLButtonElement>("menu-btn");
const recentList = $<HTMLUListElement>("recent-list");
const heroRecent = $<HTMLUListElement>("hero-recent");

const viewer = new PdfViewer(scroller);
viewer.onStateChange = showState;

const session = new EditSession();
const annotations = new AnnotationLayer(session, () => viewer.document, (page) => viewer.rotation(page));
viewer.overlay = annotations;
session.onChange = (pages) => {
  for (const page of pages) {
    viewer.setRotation(page, session.rotation(page));
    annotations.refresh(page);
  }
  updateEditbar();
};

/** History id of the open document, used to remember the last page viewed. */
let currentId: string | null = null;
/** The open file, needed to write an edited copy. */
let currentFile: File | null = null;
let savePageTimer = 0;

function showState({ page, pageCount: count, scale }: ViewerState): void {
  if (document.activeElement !== pageInput) pageInput.value = String(page);
  pageCount.textContent = `/ ${count}`;
  zoomValue.textContent = `${Math.round(scale * 100)}%`;
  if (currentId) {
    const id = currentId;
    clearTimeout(savePageTimer);
    savePageTimer = window.setTimeout(() => void updatePage(id, page), 500);
  }
}

let statusTimer = 0;
function showStatus(text: string | null, autoHideMs = 0): void {
  clearTimeout(statusTimer);
  status.hidden = text === null;
  status.textContent = text ?? "";
  if (text && autoHideMs) statusTimer = window.setTimeout(() => showStatus(null), autoHideMs);
}

let openToken = 0;

/**
 * In-app yes/no dialog. The native confirm() is unreliable here: installed-app windows,
 * embedded browsers and "block dialogs from this page" make it return false silently.
 */
function askConfirm(message: string, confirmLabel: string): Promise<boolean> {
  const dialog = $<HTMLDialogElement>("confirm-dialog");
  $("confirm-message").textContent = message;
  $("confirm-ok").textContent = confirmLabel;
  dialog.returnValue = "";
  dialog.showModal();
  $("confirm-cancel").focus();
  return new Promise((resolve) => {
    dialog.addEventListener("close", () => resolve(dialog.returnValue === "ok"), { once: true });
  });
}

/** Asks before throwing away unsaved edits. Returns false if the user wants to keep them. */
async function confirmDiscard(): Promise<boolean> {
  if (!session.dirty) return true;
  if (!(await askConfirm("You have unsaved changes. Discard them?", "Discard"))) return false;
  annotations.cancelText();
  session.clear();
  return true;
}

async function openFile(file: File, handle?: FileSystemFileHandle, startPage?: number): Promise<void> {
  annotations.commitText();
  if (!(await confirmDiscard())) return;
  const token = ++openToken;
  closeMenu();
  showStatus(`Opening ${file.name}…`);
  try {
    const doc = await openPdf(file);
    if (token !== openToken) return void doc.loadingTask.destroy();
    currentId = null;
    closeSearch();
    search = new PdfSearch(doc);
    await viewer.load(doc, file.size);
    currentFile = file;
    empty.hidden = true;
    $("nav").hidden = $("zoom").hidden = $("tools").hidden = docChip.hidden = false;
    fileName.textContent = file.name;
    docChip.title = file.name;
    document.title = `${file.name} · Velo PDF`;

    const entry = await saveRecent(file, handle);
    const page = startPage ?? entry.page;
    if (page > 1) viewer.goToPage(page);
    currentId = entry.id;
    showState(viewer.state);
    showStatus(null);
    updateEditbar();
    applyLinkedTool();
    scroller.focus();
    void renderRecent();
  } catch (err) {
    if (token !== openToken) return;
    console.error(err);
    showStatus(`Could not open ${file.name}: ${(err as Error).message}`, 5000);
  }
}

async function goHome(): Promise<void> {
  annotations.commitText();
  if (!(await confirmDiscard())) return;
  openToken++;
  currentFile = null;
  currentId = null;
  closeSearch();
  search = null;
  viewer.close();
  empty.hidden = false;
  $("nav").hidden = $("zoom").hidden = $("tools").hidden = docChip.hidden = true;
  document.title = "Velo PDF";
  if (isEditTool(tool)) setTool("hand");
  updateEditbar();
  closeMenu();
  void renderRecent();
}

async function pickFile(): Promise<void> {
  if (!window.showOpenFilePicker) return fileInput.click();
  try {
    const [handle] = await window.showOpenFilePicker({
      types: [{ description: "PDF documents", accept: { "application/pdf": [".pdf"] } }],
    });
    await openFile(await handle.getFile(), handle);
  } catch (err) {
    if ((err as DOMException).name !== "AbortError") console.error(err);
  }
}

async function openRecent(entry: RecentFile): Promise<void> {
  try {
    await openFile(await fileFromRecent(entry), entry.handle);
  } catch (err) {
    if (!entry.handle) return void pickFile();
    const message = (err as DOMException).name === "NotFoundError" ? "File was moved or deleted." : (err as Error).message;
    showStatus(`${entry.name}: ${message}`, 5000);
  }
}

// ---- Recent files ----------------------------------------------------------------

const formatSize = (bytes: number) =>
  bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

function formatAgo(time: number): string {
  const minutes = Math.round((Date.now() - time) / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.round(hours / 24);
  return days < 30 ? `${days} d ago` : new Date(time).toLocaleDateString();
}

function recentItem(entry: RecentFile): HTMLLIElement {
  const li = document.createElement("li");
  li.classList.toggle("active", entry.id === currentId);
  const open = document.createElement("button");
  open.className = "recent-item";
  open.title = entry.handle ? `Open ${entry.name}` : `${entry.name} (choose the file again to reopen)`;
  open.innerHTML = `<svg><use href="#i-file" /></svg><span class="r-text"><span class="r-name"></span><span class="r-meta"></span></span>`;
  open.querySelector(".r-name")!.textContent = entry.name;
  open.querySelector(".r-meta")!.textContent =
    `${formatSize(entry.size)} · p. ${entry.page} · ${formatAgo(entry.openedAt)}`;
  open.addEventListener("click", () => void openRecent(entry));

  const remove = document.createElement("button");
  remove.className = "r-remove icon-btn";
  remove.setAttribute("aria-label", `Remove ${entry.name} from history`);
  remove.innerHTML = `<svg><use href="#i-close" /></svg>`;
  remove.addEventListener("click", async () => {
    await removeRecent(entry.id);
    void renderRecent();
  });
  li.append(open, remove);
  return li;
}

async function renderRecent(): Promise<void> {
  const entries = await listRecent();
  recentList.replaceChildren(...entries.map(recentItem));
  heroRecent.replaceChildren(...entries.slice(0, 6).map(recentItem));
  $("recent-empty").hidden = entries.length > 0;
  $("clear-recent").hidden = entries.length === 0;
  $("hero-recent-wrap").hidden = entries.length === 0;
}

$("clear-recent").addEventListener("click", async () => {
  await clearRecent();
  void renderRecent();
});

// ---- Sidebar ---------------------------------------------------------------------

function openMenu(): void {
  sidebar.classList.add("open");
  sidebar.inert = false;
  scrim.hidden = false;
  menuButton.setAttribute("aria-expanded", "true");
  void renderRecent();
  $("menu-close").focus();
}

function closeMenu(): void {
  if (!sidebar.classList.contains("open")) return;
  sidebar.classList.remove("open");
  sidebar.inert = true;
  scrim.hidden = true;
  menuButton.setAttribute("aria-expanded", "false");
}

menuButton.addEventListener("click", () => (sidebar.classList.contains("open") ? closeMenu() : openMenu()));
$("menu-close").addEventListener("click", closeMenu);
scrim.addEventListener("click", closeMenu);
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeMenu();
    closeThemeMenu();
  }
});

// ---- Opening files ---------------------------------------------------------------

// Files opened from Windows Explorer ("Open with" / double-click) once installed.
window.launchQueue?.setConsumer(async ({ files }) => {
  const handle = files.find((f): f is FileSystemFileHandle => f.kind === "file");
  if (handle) await openFile(await handle.getFile(), handle);
});

$("open").addEventListener("click", () => void pickFile());
$("sidebar-open").addEventListener("click", () => void pickFile());
$("brand").addEventListener("click", () => void goHome());
fileInput.addEventListener("change", () => {
  const file = fileInput.files?.[0];
  if (file) void openFile(file);
  fileInput.value = "";
});

// Drag and drop anywhere in the window.
let dragDepth = 0;
window.addEventListener("dragenter", (e) => {
  e.preventDefault();
  if (++dragDepth === 1) document.body.classList.add("dragging");
});
window.addEventListener("dragleave", () => {
  if (--dragDepth === 0) document.body.classList.remove("dragging");
});
window.addEventListener("dragover", (e) => e.preventDefault());
window.addEventListener("drop", (e) => {
  e.preventDefault();
  dragDepth = 0;
  document.body.classList.remove("dragging");
  const isPdf = (f: File) => f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf");
  const item = [...(e.dataTransfer?.items ?? [])].find((i) => i.kind === "file" && isPdf(i.getAsFile()!));
  const file = item?.getAsFile();
  if (!item || !file) return;
  // The handle must be requested synchronously, while the drop data is still accessible.
  const handlePromise = item.getAsFileSystemHandle?.() ?? Promise.resolve(null);
  void handlePromise
    .catch(() => null)
    .then((handle) => openFile(file, handle?.kind === "file" ? (handle as FileSystemFileHandle) : undefined));
});

// ---- Navigation and zoom ---------------------------------------------------------

pageInput.addEventListener("keydown", (e) => {
  if (e.key !== "Enter") return;
  viewer.goToPage(Number.parseInt(pageInput.value, 10) || 1);
  scroller.focus();
});
pageInput.addEventListener("focus", () => pageInput.select());
pageInput.addEventListener("blur", () => showState(viewer.state));

$("zoom-in").addEventListener("click", () => viewer.zoomBy(1.25));
$("zoom-out").addEventListener("click", () => viewer.zoomBy(0.8));
$("fit-width").addEventListener("click", () => viewer.fitWidth());
$("fit-page").addEventListener("click", () => viewer.fitPage());

const hasDocument = () => empty.hidden;

// The mouse wheel (and touchpad pinch, which arrives as ctrl+wheel) zooms around the cursor.
// Scrolling is done by dragging, the scrollbars or the keyboard.
scroller.addEventListener(
  "wheel",
  (e) => {
    if (!hasDocument()) return;
    e.preventDefault();
    if (e.deltaMode === WheelEvent.DOM_DELTA_PAGE) return viewer.zoomBy(e.deltaY < 0 ? 1.25 : 0.8, e.clientX, e.clientY);
    const delta = e.deltaMode === WheelEvent.DOM_DELTA_LINE ? e.deltaY * 33 : e.deltaY;
    viewer.zoomBy(Math.exp(-delta * 0.002), e.clientX, e.clientY);
  },
  { passive: false },
);

// Left-button drag pans the document, with a short glide after release.
const GLIDE_FRICTION = 0.92;
let drag: { x: number; y: number; time: number; vx: number; vy: number } | null = null;
let glideFrame = 0;

scroller.addEventListener("pointerdown", (e) => {
  if (e.button !== 0 || e.pointerType === "touch" || !hasDocument() || tool !== "hand") return;
  // Leave clicks on the scrollbars alone.
  const rect = scroller.getBoundingClientRect();
  if (e.clientX - rect.left >= scroller.clientWidth || e.clientY - rect.top >= scroller.clientHeight) return;
  e.preventDefault();
  cancelAnimationFrame(glideFrame);
  scroller.setPointerCapture(e.pointerId);
  scroller.classList.add("panning");
  scroller.focus();
  drag = { x: e.clientX, y: e.clientY, time: e.timeStamp, vx: 0, vy: 0 };
});

scroller.addEventListener("pointermove", (e) => {
  if (!drag) return;
  const dx = e.clientX - drag.x;
  const dy = e.clientY - drag.y;
  const dt = Math.max(1, e.timeStamp - drag.time);
  scroller.scrollLeft -= dx;
  scroller.scrollTop -= dy;
  // Smoothed velocity (px/ms) for the glide.
  drag.vx = 0.8 * (dx / dt) + 0.2 * drag.vx;
  drag.vy = 0.8 * (dy / dt) + 0.2 * drag.vy;
  drag.x = e.clientX;
  drag.y = e.clientY;
  drag.time = e.timeStamp;
});

const endDrag = (e: PointerEvent) => {
  if (!drag) return;
  scroller.classList.remove("panning");
  // No glide if the pointer stopped before release.
  let vx = e.timeStamp - drag.time < 80 ? drag.vx * 16 : 0;
  let vy = e.timeStamp - drag.time < 80 ? drag.vy * 16 : 0;
  drag = null;
  const glide = () => {
    if (Math.abs(vx) < 0.5 && Math.abs(vy) < 0.5) return;
    scroller.scrollLeft -= vx;
    scroller.scrollTop -= vy;
    vx *= GLIDE_FRICTION;
    vy *= GLIDE_FRICTION;
    glideFrame = requestAnimationFrame(glide);
  };
  glideFrame = requestAnimationFrame(glide);
};
scroller.addEventListener("pointerup", endDrag);
scroller.addEventListener("pointercancel", endDrag);

window.addEventListener("keydown", (e) => {
  if (!(e.ctrlKey || e.metaKey)) return;
  const actions: Record<string, () => void> = {
    o: () => void pickFile(),
    f: () => hasDocument() && openSearch(),
    "=": () => viewer.zoomBy(1.25),
    "+": () => viewer.zoomBy(1.25),
    "-": () => viewer.zoomBy(0.8),
    "0": () => viewer.fitPage(),
    z: () => hasDocument() && session.undo(),
    s: () => hasDocument() && session.dirty && void saveCopy(),
  };
  const action = actions[e.key.toLowerCase()];
  if (action) {
    e.preventDefault();
    action();
  }
});

// ---- Tools: hand / select text / draw / write, dark pages -------------------------

type Tool = "hand" | "select" | "draw" | "write" | "sign";
const isEditTool = (t: Tool) => t === "draw" || t === "write" || t === "sign";
let tool: Tool = "hand";

const stored = (key: string) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};
const store = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Storage unavailable (private mode): the preference just isn't remembered.
  }
};

function setTool(next: Tool): void {
  annotations.commitText();
  tool = next;
  scroller.classList.toggle("select-mode", tool === "select");
  scroller.classList.toggle("draw-mode", tool === "draw");
  scroller.classList.toggle("text-mode", tool === "write");
  scroller.classList.toggle("sign-mode", tool === "sign");
  annotations.tool = tool === "draw" ? "draw" : tool === "write" ? "text" : tool === "sign" ? "sign" : null;
  for (const t of ["hand", "select", "draw", "write", "sign"] as const) {
    $(`tool-${t}`).setAttribute("aria-pressed", String(tool === t));
  }
  // Editing tools aren't remembered: a fresh session starts in reading mode.
  if (tool === "hand" || tool === "select") store("velo.tool", tool);
  updateEditbar();
  // First use of the sign tool: draw the signature right away.
  if (tool === "sign" && !annotations.signature) void redrawSignature();
}

function setDarkPages(dark: boolean): void {
  scroller.classList.toggle("dark-pages", dark);
  $("dark-btn").setAttribute("aria-pressed", String(dark));
  store("velo.dark", dark ? "1" : "0");
}

$("tool-hand").addEventListener("click", () => setTool("hand"));
$("tool-select").addEventListener("click", () => setTool("select"));
$("tool-draw").addEventListener("click", () => setTool(tool === "draw" ? "hand" : "draw"));
$("tool-write").addEventListener("click", () => setTool(tool === "write" ? "hand" : "write"));
$("tool-sign").addEventListener("click", () => setTool(tool === "sign" ? "hand" : "sign"));
$("rotate-btn").addEventListener("click", () => rotateCurrent(90));
$("dark-btn").addEventListener("click", () => setDarkPages(!scroller.classList.contains("dark-pages")));
setTool(stored("velo.tool") === "select" ? "select" : "hand");
setDarkPages(stored("velo.dark") === "1");

window.addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || !hasDocument()) return;
  if (["INPUT", "TEXTAREA", "SELECT"].includes((e.target as HTMLElement).tagName)) return;
  // Keys pressed in a dialog (e.g. Esc to cancel) belong to it.
  if ((e.target as HTMLElement).closest("dialog")) return;
  const key = e.key.toLowerCase();
  if (key === "h") setTool("hand");
  else if (key === "t") setTool("select");
  else if (key === "p") setTool("draw");
  else if (key === "a") setTool("write");
  else if (key === "s") setTool("sign");
  else if (key === "r") rotateCurrent(e.shiftKey ? -90 : 90);
  else if (e.key === "Escape" && isEditTool(tool)) setTool("hand");
  else if (key === "d") setDarkPages(!scroller.classList.contains("dark-pages"));
  else if (e.key === "F3") {
    e.preventDefault();
    if (searchbar.hidden) openSearch();
    else step(e.shiftKey ? -1 : 1);
  }
});

// ---- Deep links: /?tool=sign|write|draw|rotate (landing pages, app shortcuts) -----

let linkedTool = new URLSearchParams(location.search).get("tool");
const LINKED_HINTS: Record<string, string> = {
  sign: "Open a PDF to sign it",
  write: "Open a PDF to write on it",
  draw: "Open a PDF to draw on it",
  rotate: "Open a PDF to rotate its pages",
};
if (linkedTool && !LINKED_HINTS[linkedTool]) linkedTool = null;
if (linkedTool) {
  // Keep the address clean so a reload or bookmark doesn't re-trigger it.
  history.replaceState(null, "", location.pathname);
  $("open").querySelector("span")!.textContent = LINKED_HINTS[linkedTool];
}

/** Once the first document is open, switches to the tool the link asked for. */
function applyLinkedTool(): void {
  const linked = linkedTool;
  if (!linked) return;
  linkedTool = null;
  $("open").querySelector("span")!.textContent = "Open PDF";
  if (linked === "rotate") showStatus("Press the rotate button (or R) to turn the current page.", 5000);
  else setTool(linked as Tool);
}

// ---- Editing: rotate, edit bar, save a copy / discard -----------------------------

const colorInput = $<HTMLInputElement>("edit-color");
const widthInput = $<HTMLInputElement>("edit-width");
const fontSelect = $<HTMLSelectElement>("edit-font");
const sizeSelect = $<HTMLSelectElement>("edit-size");
const swatches = [...document.querySelectorAll<HTMLButtonElement>(".swatch[data-color]")];

function rotateCurrent(delta: number): void {
  if (!hasDocument()) return;
  annotations.commitText();
  session.rotate(viewer.state.page - 1, delta);
}

function updateEditbar(): void {
  const editing = hasDocument() && isEditTool(tool);
  $("editbar").hidden = !hasDocument() || (!editing && !session.dirty);
  $("edit-options").hidden = !editing;
  $("width-control").hidden = tool !== "draw";
  $("text-controls").hidden = tool !== "write";
  $("sign-controls").hidden = tool !== "sign";
  $("edit-changes").hidden = !session.dirty;
  const count = session.changeCount;
  $("edit-count").textContent = `${count} change${count === 1 ? "" : "s"}`;
}

function setColor(color: string): void {
  annotations.style.color = color;
  colorInput.value = color;
  for (const swatch of swatches) swatch.setAttribute("aria-checked", String(swatch.dataset.color === color));
  store("velo.color", color);
}

for (const swatch of swatches) swatch.addEventListener("click", () => setColor(swatch.dataset.color!));
colorInput.addEventListener("input", () => setColor(colorInput.value));
widthInput.addEventListener("input", () => {
  annotations.style.width = Number(widthInput.value);
  $("width-value").textContent = widthInput.value;
  store("velo.width", widthInput.value);
});
fontSelect.addEventListener("change", () => {
  annotations.style.font = fontSelect.value;
  store("velo.font", fontSelect.value);
});
sizeSelect.addEventListener("change", () => {
  annotations.style.size = Number(sizeSelect.value);
  store("velo.size", sizeSelect.value);
});
// Restore the last pen/text style.
const savedColor = stored("velo.color");
setColor(savedColor && /^#[0-9a-f]{6}$/i.test(savedColor) ? savedColor : "#e11d48");
for (const [input, key] of [
  [widthInput, "velo.width"],
  [fontSelect, "velo.font"],
  [sizeSelect, "velo.size"],
] as const) {
  const value = stored(key);
  if (value === null) continue;
  const before = input.value;
  input.value = value;
  // An unknown option leaves a select empty: keep the default instead.
  if (!input.value) input.value = before;
  input.dispatchEvent(new Event(input instanceof HTMLSelectElement ? "change" : "input"));
}

// ---- Signature -------------------------------------------------------------------

const signSize = $<HTMLSelectElement>("sign-size");
annotations.signature = loadSignature();
annotations.onNeedSignature = () => void redrawSignature();

async function redrawSignature(): Promise<void> {
  const signature = await drawSignature($<HTMLDialogElement>("sign-dialog"));
  if (signature) {
    annotations.signature = signature;
    storeSignature(signature);
    showStatus("Signature saved. Click on a page to sign.", 3500);
  } else if (!annotations.signature && tool === "sign") {
    setTool("hand");
  }
}

$("sign-redraw").addEventListener("click", () => void redrawSignature());
signSize.addEventListener("change", () => {
  annotations.style.signatureWidth = Number(signSize.value);
  store("velo.signSize", signSize.value);
});
{
  const value = stored("velo.signSize");
  if (value && [...signSize.options].some((o) => o.value === value)) {
    signSize.value = value;
    annotations.style.signatureWidth = Number(value);
  }
}

$("edit-undo").addEventListener("click", () => session.undo());
$("edit-discard").addEventListener("click", async () => {
  annotations.commitText();
  if (!session.dirty) return;
  if (!(await askConfirm("Discard all changes and go back to the original?", "Discard"))) return;
  session.clear();
  showStatus("Changes discarded.", 2500);
});
$("edit-save").addEventListener("click", () => void saveCopy());

const copyName = (name: string) => `${name.replace(/\.pdf$/i, "")} (edited).pdf`;

let saving = false;

async function saveCopy(): Promise<void> {
  annotations.commitText();
  const file = currentFile;
  const doc = viewer.document;
  if (!file || !doc || !session.dirty || saving) return;
  saving = true;
  const name = copyName(file.name);
  try {
    // Ask where to save first, while the click still counts as a user gesture.
    let handle: FileSystemFileHandle | undefined;
    if (window.showSaveFilePicker) {
      try {
        handle = await window.showSaveFilePicker({
          suggestedName: name,
          types: [{ description: "PDF document", accept: { "application/pdf": [".pdf"] } }],
        });
      } catch (err) {
        if ((err as DOMException).name === "AbortError") return;
        throw err;
      }
    }
    showStatus("Saving copy…");
    const bytes = await buildEditedPdf(file, doc, session);
    let saved: File;
    if (handle) {
      const writable = await handle.createWritable();
      await writable.write(bytes);
      await writable.close();
      saved = await handle.getFile();
    } else {
      saved = new File([bytes], name, { type: "application/pdf" });
      const url = URL.createObjectURL(saved);
      const a = Object.assign(document.createElement("a"), { href: url, download: name });
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
    }
    // Continue in the saved copy, on the same page.
    const page = viewer.state.page;
    session.clear();
    await openFile(saved, handle, page);
    showStatus(`Saved ${saved.name}`, 4000);
  } catch (err) {
    console.error(err);
    showStatus(`Could not save the copy: ${(err as Error).message}`, 6000);
  } finally {
    saving = false;
  }
}

window.addEventListener("beforeunload", (e) => {
  if (session.dirty) e.preventDefault();
});

// ---- Theme -----------------------------------------------------------------------

const THEMES = ["neon", "ember", "daylight"] as const;
type Theme = (typeof THEMES)[number];
const THEME_COLORS: Record<Theme, string> = { neon: "#070914", ember: "#120a08", daylight: "#eef1f8" };
const themeButton = $<HTMLButtonElement>("theme-btn");
const themeMenu = $<HTMLDivElement>("theme-menu");

function setTheme(theme: Theme): void {
  if (theme === "neon") delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEME_COLORS[theme]);
  for (const option of themeMenu.querySelectorAll<HTMLElement>("[data-theme-value]")) {
    option.setAttribute("aria-checked", String(option.dataset.themeValue === theme));
  }
  store("velo.theme", theme);
}

function closeThemeMenu(): void {
  themeMenu.hidden = true;
  themeButton.setAttribute("aria-expanded", "false");
}

themeButton.addEventListener("click", (e) => {
  e.stopPropagation();
  themeMenu.hidden = !themeMenu.hidden;
  themeButton.setAttribute("aria-expanded", String(!themeMenu.hidden));
});
themeMenu.addEventListener("click", (e) => {
  const option = (e.target as HTMLElement).closest<HTMLElement>("[data-theme-value]");
  if (!option) return;
  setTheme(option.dataset.themeValue as Theme);
  closeThemeMenu();
});
document.addEventListener("click", (e) => {
  if (!themeMenu.hidden && !(e.target as HTMLElement).closest(".theme-picker")) closeThemeMenu();
});
const savedTheme = stored("velo.theme");
setTheme(THEMES.includes(savedTheme as Theme) ? (savedTheme as Theme) : "neon");

// ---- Search ----------------------------------------------------------------------

const searchbar = $<HTMLDivElement>("searchbar");
const searchInput = $<HTMLInputElement>("search-input");
const searchCount = $<HTMLSpanElement>("search-count");
let search: PdfSearch | null = null;
let matches: SearchMatch[] = [];
let matchesByPage = new Map<number, SearchMatch[]>();
let selected: SearchMatch | null = null;
let searchTimer = 0;

const highlights: Highlights = {
  ranges: (page) =>
    (matchesByPage.get(page) ?? []).map((m) => ({ start: m.start, end: m.end, selected: m === selected })),
  offsets: (page) => search?.offsets(page),
};

function openSearch(): void {
  searchbar.hidden = false;
  searchInput.focus();
  searchInput.select();
}

function closeSearch(): void {
  searchbar.hidden = true;
  clearTimeout(searchTimer);
  search?.cancel();
  matches = [];
  matchesByPage = new Map();
  selected = null;
  searchCount.textContent = "";
  viewer.setHighlights(null);
}

function showCount(searched: number, total: number): void {
  const progress = searched < total ? ` · ${Math.floor((searched / total) * 100)}%` : "";
  if (!matches.length) searchCount.textContent = searched < total ? `Searching${progress}` : "No results";
  else searchCount.textContent = `${selected ? matches.indexOf(selected) + 1 : 0} / ${matches.length}${progress}`;
}

let searchedPages = 0;

async function runSearch(query: string): Promise<void> {
  if (!search) return;
  matches = [];
  matchesByPage = new Map();
  selected = null;
  if (!query.trim()) {
    search.cancel();
    searchCount.textContent = "";
    viewer.setHighlights(null);
    return;
  }
  const fromPage = viewer.state.page - 1;
  const total = viewer.state.pageCount;
  await search.find(query, fromPage, (found, searched) => {
    searchedPages = searched;
    matches = found;
    matchesByPage = new Map();
    for (const m of found) {
      if (!matchesByPage.has(m.page)) matchesByPage.set(m.page, []);
      matchesByPage.get(m.page)!.push(m);
    }
    let reveal: number | undefined;
    if (!selected && found.length) {
      // Start from the first match at or after the page being read.
      selected = found.find((m) => m.page >= fromPage) ?? found[0];
      reveal = selected.page;
    }
    viewer.setHighlights(highlights, reveal);
    showCount(searched, total);
  });
}

function step(direction: 1 | -1): void {
  if (!matches.length) return;
  const index = selected ? matches.indexOf(selected) : -1;
  selected = matches[(index + direction + matches.length) % matches.length];
  viewer.setHighlights(highlights, selected.page);
  showCount(searchedPages, viewer.state.pageCount);
}

searchInput.addEventListener("input", () => {
  clearTimeout(searchTimer);
  searchTimer = window.setTimeout(() => void runSearch(searchInput.value), 200);
});
searchInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    step(e.shiftKey ? -1 : 1);
  } else if (e.key === "Escape") {
    e.stopPropagation();
    closeSearch();
    scroller.focus();
  }
});
$("search-btn").addEventListener("click", () => (searchbar.hidden ? openSearch() : closeSearch()));
$("search-prev").addEventListener("click", () => step(-1));
$("search-next").addEventListener("click", () => step(1));
$("search-close").addEventListener("click", closeSearch);

// ---- Install ---------------------------------------------------------------------

// Install buttons show only when the browser offers installation (not yet installed).
interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}
const installButtons = [$<HTMLButtonElement>("install"), $<HTMLButtonElement>("sidebar-install")];
let installPrompt: BeforeInstallPromptEvent | null = null;
const setInstallable = (prompt: BeforeInstallPromptEvent | null) => {
  installPrompt = prompt;
  for (const button of installButtons) button.hidden = !prompt;
};
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  setInstallable(e as BeforeInstallPromptEvent);
});
for (const button of installButtons) {
  button.addEventListener("click", async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    if (outcome === "accepted") setInstallable(null);
  });
}
window.addEventListener("appinstalled", () => {
  setInstallable(null);
  showStatus("Velo PDF installed. PDFs can now be opened with it from Windows.", 5000);
});

void renderRecent();
// Keep "x min ago" labels fresh.
setInterval(() => void renderRecent(), 60_000);
