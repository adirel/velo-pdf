# Publishing Velo PDF to the Microsoft Store

The Store is the biggest end-user channel for Velo PDF: people search it for "PDF reader" and install with one click.
Velo PDF is a PWA, so it is packaged with [PWABuilder](https://www.pwabuilder.com) (Microsoft's own tool) without any code changes.
The installed Store app is the same web app, so every deploy to the website updates it too.

Listing copy (description, short description, search terms, "What's new") is in [directories.md](directories.md#microsoft-store).

## What's already done in the app

- Web app manifest with name, description, categories, icons (192/512/maskable/SVG), screenshots and shortcuts (Sign, Write)
- Service worker: works offline (required by PWABuilder)
- `file_handlers`: once installed, Windows offers Velo PDF under "Open with" for `.pdf`
- Privacy policy page: `https://<site>/privacy/` (the Store requires a privacy policy URL)

## Steps

1. **Developer account.** Sign up at [Partner Center](https://partner.microsoft.com/dashboard/registration) as an *individual*
   developer with your own Microsoft account. (Check the current fee on the sign-up page; Microsoft made individual
   registration free in 2025.) Verification can take a day or two.
2. **Reserve the name.** Partner Center → Apps and games → New product → MSIX or PWA app → reserve **Velo PDF**.
3. **Copy the identity values.** In the new product → Product management → Product identity, copy:
   *Package/Identity name*, *Publisher* (`CN=…`) and *Publisher display name*.
4. **Package.** Go to [pwabuilder.com](https://www.pwabuilder.com), enter the site URL, wait for the report card
   (manifest, service worker and security should all pass), then *Package for stores* → **Windows** → *Generate package*.
   Paste the three identity values from step 3. Keep the default version (or use `1.2.0.0`).
   Download the zip; it contains a `.msixbundle` (for the Store) and a `.classic.appxbundle`.
5. **Submit.** Partner Center → your product → *Start submission*:
   - Packages: upload the `.msixbundle` (and the classic bundle, for older Windows 10 builds)
   - Properties: category **Productivity**; privacy policy URL `https://<site>/privacy/`
   - Age rating: complete the questionnaire (no user-generated content shared, no data collection)
   - Store listing: paste the copy from `directories.md`, add 4+ screenshots (1366×768 or larger; `docs/screenshots/`
     are 1440×900 and fit) and the 300×300 logo (export `public/logo.svg`)
   - Submit for certification (usually 1–3 business days)
6. **After approval.** Add the Store badge to the README and the landing pages, and link the Store listing from
   the GitHub "About" section.

## Updating

Web changes reach Store users automatically (the app loads the live site). Re-package only when the manifest
changes in a way Windows caches at install time (name, icons, file handlers, shortcuts), and bump the package version.

## If the domain changes

The Store package is tied to the site URL. If you move to a custom domain, do it **before** packaging, or plan to
publish a new package version with the new URL.
