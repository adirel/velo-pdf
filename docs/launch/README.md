# Launch kit

Everything needed to launch Velo PDF 1.2. Work through it top to bottom.

**Positioning:** a free, private PDF tool for everyone: view huge files instantly, sign, write, draw, rotate,
and the file never leaves your device (unlike online PDF sites).
- **End-user channels** lead with privacy + signing ("Sign PDF free, no upload").
- **Developer channels** lead with the huge-file performance story; signing/editing is the second half.

| File | What it's for |
|---|---|
| [`directories.md`](directories.md) | Listing copy for AlternativeTo, Slant, SaaSHub, PWA directories, Microsoft Store, plus the submission checklist |
| [`microsoft-store.md`](microsoft-store.md) | Packaging with PWABuilder and submitting in Partner Center |
| [`release-notes.md`](release-notes.md) | GitHub release notes for v1.2.0 |
| [`reddit-and-social.md`](reddit-and-social.md) | Reddit, X, LinkedIn, Hebrew posts (end users and developers) |
| [`show-hn.md`](show-hn.md) | Show HN title and first comment |
| [`article.md`](article.md) | Technical article for dev.to / Hashnode / Medium |
| [`product-hunt.md`](product-hunt.md) | Product Hunt launch copy |
| [`awesome-lists.md`](awesome-lists.md) | GitHub awesome lists |
| [`good-first-issues.md`](good-first-issues.md), `create-issues.sh` | Starter issues for contributors |

## Phase 0: basics (one-time, before anything is posted)

- [ ] **GitHub About:** repo → ⚙️ next to "About". Description:
      `Free, private PDF viewer and signer. Sign, write, draw, rotate; opens huge PDFs instantly. 100% local, offline.`
      Website: the custom domain (or the Netlify URL until then).
- [ ] **Topics** (below).
- [ ] **Social preview:** Settings → General → Social preview → upload `docs/social-preview.png`
      (consider a new one that shows signing).
- [ ] **Release:** `gh release create v1.2.0 --title "Velo PDF 1.2: sign, write, draw, rotate" --notes-file docs/launch/release-notes.md`
      (and create the v1.0.0 release from its tag if it doesn't exist yet).
- [ ] **Custom domain (do this before directories and the Store, so listings never need changing):**
      e.g. `velopdf.app`. Netlify → Domain management → Add domain. Then update the URLs in README, `index.html`,
      the landing pages, the manifest and these docs.
- [ ] **Search Console:** verify the domain in Google Search Console and Bing Webmaster Tools, submit the sitemap
      so `/sign-pdf/`, `/rotate-pdf/`, `/annotate-pdf/`, `/large-pdf-viewer/` and `/he/...` get indexed.
- [ ] **Microsoft Store:** package with PWABuilder and submit; steps in [`microsoft-store.md`](microsoft-store.md),
      listing copy in [`directories.md`](directories.md#microsoft-store-partner-center-listing). Certification takes days,
      so start early.
- [ ] **Privacy policy page** (needed by the Store and reassuring for users): no data collected, nothing uploaded.
- [ ] **Starter issues:** `gh auth login` as `adirel`, then `bash docs/launch/create-issues.sh`.
- [ ] **Discussions:** Settings → Features → enable Discussions.
- [ ] **Pin the repo** on your GitHub profile.

Topics: `pdf-viewer pdf-reader pdf pdf-editor pdf-signature sign-pdf annotation pdfjs pdf-lib pwa
progressive-web-app offline-first privacy local-first typescript vite large-files performance windows document-viewer`
(GitHub allows 20 topics.)

## Phase 1: end-user channels (weeks 1–2)

The goal is people who just need to sign or view a PDF. Lead with "free, no upload".

| When | Channel | File |
|---|---|---|
| As soon as certified | Microsoft Store listing live; link it from README and the site | `directories.md`, `microsoft-store.md` |
| Day 1 | SEO landing pages indexed (Search Console), linked from the site footer and README | (Phase 0) |
| Days 1–10, 1–2 per day | AlternativeTo, Slant, SaaSHub, OpenAlternative, PWA directories | `directories.md` |
| Day 3 | Hebrew post for everyone: student, renters, parents and small-business groups | `reddit-and-social.md` → "Hebrew, everyone" |
| Ongoing | Answer "how do I sign a PDF?" questions (with disclosure) using the short Hebrew/English reply and the `/sign-pdf/` link | `reddit-and-social.md` |
| Day 5+ | r/software, r/opensource, r/sideproject, r/windows; privacy communities only where allowed | `reddit-and-social.md` → "End-user channels" |

## Phase 2: developer launch (week 3, one channel per day)

| Day | Channel | File |
|---|---|---|
| 1 (Tue–Thu) | Show HN | `show-hn.md` |
| 1, same day | Technical article on dev.to (+ cross-post to Hashnode/Medium) | `article.md` |
| 2 | r/javascript, then r/webdev the next morning | `reddit-and-social.md` |
| 3 | X thread + LinkedIn | `reddit-and-social.md` |
| 4 | r/PWA, r/typescript | `reddit-and-social.md` |
| 5 | Israeli dev communities (Hebrew dev post) | `reddit-and-social.md` → "Hebrew, developers" |
| Following week | Product Hunt (by then the Store listing and directories add credibility) | `product-hunt.md` |
| Through the week | Awesome-list PRs | `awesome-lists.md` |

## Ongoing

- Track the `directories.md` checklist; record each listing URL once approved.
- Check Search Console monthly: which landing pages get impressions, and which queries (e.g. "sign pdf without
  upload", "חתימה על PDF") are worth a new page or better copy.
- Ship a visible improvement every few weeks (thumbnails, moving/erasing edits, form filling) and post a short
  update in the channels that responded best; update the Store "What's new" each release.
- Reply to Store and AlternativeTo reviews.
- Keep the README, Store listing and directory descriptions in sync when features change.

## Rules of thumb

- Answer every comment and issue fast during launch weeks; it's what turns visitors into users and stargazers.
- Always disclose that you built it when recommending it in someone else's thread.
- Be honest that signatures are an image of a handwritten signature, not certificate-based digital signatures.
- Never buy stars, reviews or upvotes, or join "star for star" groups; it gets removed and hurts credibility.
- Keep the benchmark numbers honest: re-run `npm run benchmark` and update the README when they change.
