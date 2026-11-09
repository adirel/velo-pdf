# Directory listings

Ready-to-paste copy for app directories and stores. End-user positioning: **free, private PDF tool. View huge
files instantly, sign, write, draw, rotate, and the file never leaves your device.**

Replace the Netlify URL with the custom domain everywhere once it's live. Where a site lets you link a
specific feature, use the landing pages (`/sign-pdf/`, `/rotate-pdf/`, `/annotate-pdf/`, `/large-pdf-viewer/`,
Hebrew under `/he/...`) or a deep link that opens the app with a tool selected (e.g. `/?tool=sign`). Use the same name, logo
(`public/icons/icon-512.png`) and screenshots everywhere so listings reinforce each other.

## Shared copy

**Name:** Velo PDF

**Website:** https://jolly-horse-319b11.netlify.app/ · **Source:** https://github.com/adirel/velo-pdf ·
**License:** MIT (free, open source) · **Platforms:** Web (PWA), Windows (Microsoft Store), works in modern
browsers on macOS, Linux, Android, iOS

**Tagline (≤60 chars), pick per site:**
- `Sign and edit PDFs free. Nothing is ever uploaded.` (50)
- `Free, private PDF viewer and signer. Works offline.` (51)
- `View huge PDFs instantly, sign them without uploading` (53)

**Short description (≤160 chars):**

> Free, open-source PDF tool that runs on your device: sign, add text, draw and rotate pages. Opens huge files instantly. Works offline, no upload. (145)

**Long description:**

> Velo PDF is a free, open-source PDF viewer and editor that runs entirely on your device. Online PDF sites
> make you upload your contracts, ID copies and payslips to their servers; Velo never uploads anything.
>
> - **Sign PDFs:** draw your signature once, then stamp it on any page with one click.
> - **Write and draw:** add text with your choice of font, size and color (works for Hebrew and other
>   languages), draw freehand with any color and width.
> - **Rotate pages** one at a time.
> - **Safe editing:** changes stay pending with undo and discard until you choose "Save copy", which creates a
>   new PDF. Your original file is never modified.
> - **Built for huge files:** a 10,000-page PDF is on screen in about a second, and you can jump to any page
>   in under 0.1 s, even in 100,000-page documents.
> - **Full-text search**, text selection, dark reading mode and three themes.
> - **Works offline** and installs like a desktop app. On Windows it can be your default PDF viewer
>   ("Open with → Velo PDF"), and it's available on the Microsoft Store.
>
> No account, no ads, no upload. The code is MIT-licensed on GitHub.

**Note on signatures (use where there's room, e.g. FAQ fields):** the signature is an image of your
handwritten signature placed on the page, like signing a printout. It is not a certificate-based digital
signature.

**Categories / tags:** PDF Viewer, PDF Reader, PDF Editor, PDF Signer, E-signature, Annotation, Document
Viewer, Productivity, Office, Privacy, Offline, Open Source, PWA, Windows

**Alternative to:** Adobe Acrobat Reader, Foxit PDF Reader, Smallpdf, iLovePDF, Sumatra PDF, PDF24 Tools,
Sejda, DocuSign (for simple self-signing only), Microsoft Edge's built-in PDF viewer, Okular

## AlternativeTo

- **Name / URL / license:** as above; license "Free", "Open Source"; platforms: Online, Windows (add Self-Hosted only if self-host docs exist)
- **Description:** the short description, then the long description's bullet list
- **Tags (features):** Sign PDF, Annotate PDF, Offline, Privacy focused, No registration required, Lightweight, Portable (web), Dark mode, Ad-free
- **Add as alternative to (one at a time, from each app's page → "Suggest alternative"):** Adobe Acrobat Reader, Foxit PDF Reader, Smallpdf, iLovePDF, Sumatra PDF, PDF24 Creator
- AlternativeTo moderates new entries; it can take days. Add screenshots after approval.

## Slant

Slant is question-based: add Velo PDF as an option to existing questions, then write a short "Pro" / "Con".
Search for questions like "What are the best PDF readers for Windows?", "What are the best PDF editors?",
"What are the best ways to sign a PDF?" (exact titles vary; search the site).

- **Pros:**
  - *Files never leave your device:* signing, text and drawing happen locally; nothing is uploaded.
  - *Handles enormous files:* 10,000-page PDFs open in about a second; jump to any page instantly.
  - *Free and open source:* MIT license, no account, no ads.
  - *Non-destructive editing:* saves a new copy, the original is never modified.
- **Cons (be honest, it builds trust):**
  - *No form-field filling or certificate-based digital signatures yet.*
  - *No thumbnails/outline sidebar yet.*
  - *Installing as an app needs Edge/Chrome (or the Microsoft Store).*

## SaaSHub

- **Name, website, tagline, short and long description:** shared copy
- **Categories:** PDF Tools, PDF Editor, Document Management, Productivity
- **Alternatives to list:** Adobe Acrobat Reader, Foxit PDF Reader, Smallpdf, iLovePDF, Sumatra PDF, Sejda
- **Pricing:** Free / Open Source

## Product Hunt

Full launch copy is in [`product-hunt.md`](product-hunt.md). For the product page itself:
tagline `Sign, write on and view PDFs. Free, and nothing is uploaded`, topics Productivity, Privacy, Open Source, Windows.

## Open-source alternative directories

For OpenAlternative-style sites (list open-source alternatives to commercial software):

- **Description:** shared short description
- **Alternative to:** Adobe Acrobat Reader, Smallpdf, iLovePDF
- **Repository:** https://github.com/adirel/velo-pdf

## PWA directories (appsco.pe, store.app, findpwa and similar)

- **App URL:** the site root
- **Name:** Velo PDF · **Category:** Productivity (or Utilities / Business)
- **Description:** shared short description, then:
  > Install it from Edge or Chrome and it opens PDFs straight from Windows Explorer ("Open with → Velo PDF").
  > Fully offline after the first visit.
- **Screenshots:** `docs/screenshots/*.png`, plus a Daylight-theme screenshot and a signing screenshot
- **Icon:** `public/icons/icon-512.png`
- Most PWA directories crawl the manifest; make sure `name`, `description`, `screenshots` and `categories` in the manifest (`vite.config.ts`) are filled in before submitting.

## Microsoft Store (Partner Center listing)

Packaging steps live in [`microsoft-store.md`](microsoft-store.md). Listing copy:

**Product name:** Velo PDF (reserve this name in Partner Center first)

**Category:** Productivity (subcategory: none, or Utilities & tools as the second choice)

**Short description (top of the listing):**

> Free, private PDF viewer and signer. Sign, add text, draw and rotate pages, then save a new copy. Opens huge PDFs instantly. Works offline; your files never leave your PC.

**Description:**

> Velo PDF is a fast, free PDF viewer and editor that keeps your documents on your own PC.
>
> Sign forms without uploading them
> Draw your signature once and stamp it on any page with one click. Add text with your choice of font, size
> and color (Hebrew and other languages work), draw with a pen, and rotate pages. When you're done, "Save copy"
> creates a new PDF and leaves your original untouched.
>
> Built for big documents
> A 10,000-page PDF is on screen in about a second, and you can jump to any page instantly, even in documents
> with 100,000 pages. Smooth zoom up to 800%, full-text search, text selection and a dark reading mode.
>
> Private by design
> Nothing is uploaded. No account, no ads. Works fully offline. Recent files only store a reference to the
> file, never its contents.
>
> Make it your default PDF viewer
> Open PDFs from File Explorer with "Open with → Velo PDF", or set it as the default app for .pdf files.
>
> Velo PDF is open source (MIT): https://github.com/adirel/velo-pdf
>
> Note: signatures are an image of your handwritten signature on the page, like signing a printout; they are
> not certificate-based digital signatures.

**Product features (one per line, Partner Center has separate fields):**
- Sign PDFs with your saved handwritten signature in one click
- Add text in any font, size and color, including Hebrew
- Draw freehand with custom colors and widths
- Rotate individual pages
- Save edits as a new copy; the original is never modified
- Open 10,000-page PDFs in about a second
- Full-text search and text selection
- Dark reading mode and three themes
- Works offline; files never leave your PC
- Free, open source, no ads, no account

**Search terms (up to 7; Partner Center enforces the per-term length limit):**
1. pdf viewer
2. pdf reader
3. sign pdf
4. pdf editor
5. annotate pdf
6. rotate pdf
7. offline pdf

**What's new in this version:**

> Sign PDFs with your saved signature in one click. Add text (any font, size and color), draw with a pen and
> rotate pages, with undo, discard and "Save copy" so your original file is never changed. New themes: Neon,
> Ember and Daylight.

**Also needed in Partner Center:** privacy policy URL (a short page saying no data is collected or uploaded),
support contact (GitHub issues URL), screenshots (at least one, 1366×768 or larger; use the Daylight theme
for at least the first), app icon/logo tiles (PWABuilder generates them), age rating questionnaire (no user
content shared, no data collection).

## Where to submit

| # | Where | URL | Copy to use | Status |
|---|---|---|---|---|
| 1 | Microsoft Store | https://partner.microsoft.com/dashboard (package via https://www.pwabuilder.com/) | Microsoft Store section; steps in `microsoft-store.md` | ☐ |
| 2 | AlternativeTo | https://alternativeto.net/ (add via "Add new app" when signed in, verify URL) | AlternativeTo section | ☐ |
| 3 | Slant | https://www.slant.co/ | Slant section | ☐ |
| 4 | SaaSHub | https://www.saashub.com/ (submit page, verify URL) | SaaSHub section | ☐ |
| 5 | Product Hunt | https://www.producthunt.com/ | `product-hunt.md` | ☐ |
| 6 | OpenAlternative | https://openalternative.co/ (verify URL and submission rules) | Open-source alternative section | ☐ |
| 7 | appsco.pe | https://appsco.pe/ (verify URL; check it still accepts submissions) | PWA section | ☐ |
| 8 | store.app | https://store.app/ (verify URL) | PWA section | ☐ |
| 9 | findpwa | https://findpwa.com/ (verify URL) | PWA section | ☐ |
| 10 | LibHunt | https://www.libhunt.com/ (verify URL; usually auto-indexes GitHub repos) | Shared short description | ☐ |
| 11 | Awesome lists on GitHub | see `awesome-lists.md` | `awesome-lists.md` | ☐ |

Tips:
- Submit to 1–2 directories per day; some ask you to confirm by email.
- Write down each listing URL here once approved, so you can update all of them when the domain or features change.
- Directory reviews often mention "is it really free?": answer that it's MIT open source with no account and no ads.
