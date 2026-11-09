// Generates the static SEO landing pages (English + Hebrew), sitemap.xml and robots.txt into public/.
// Usage: node scripts/make-landing-pages.mjs   (re-run after editing the copy below or SITE_URL)
import { copyFileSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

// Change this when the site moves to a custom domain.
const SITE_URL = "https://jolly-horse-319b11.netlify.app";
const GITHUB = "https://github.com/adirel/velo-pdf";

const PAGES = [
  {
    slug: "sign-pdf",
    tool: "sign",
    en: {
      title: "Sign PDF free: no upload, no account | Velo PDF",
      description:
        "Sign a PDF in your browser for free. Draw your signature once, stamp it with one click, save a signed copy. The file never leaves your device.",
      h1: "Sign a PDF for free, without uploading it",
      lead: "Draw your signature once, click where it goes, save a signed copy. Your document stays on your computer: nothing is uploaded, no account, no watermark.",
      cta: "Sign a PDF now",
      steps: [
        "Open the PDF (or drop it on the page).",
        "Pick the signature tool and draw your signature. It's remembered in this browser.",
        "Click where the signature goes, then Save copy.",
      ],
      faq: [
        ["Is my document uploaded anywhere?", "No. Velo PDF runs entirely in your browser. The file is read and signed on your device and never sent to a server."],
        ["Is it really free?", "Yes. Velo PDF is open source (MIT). No account, no watermark, no limits on pages or file size."],
        ["Can I also add the date or my name?", "Yes. Use the text tool to type anything, in any font, size and color, including right-to-left languages like Hebrew."],
        ["Does it work offline?", "Yes. Install it as an app (one click in Chrome or Edge) and it works without an internet connection."],
      ],
    },
    he: {
      title: "חתימה על PDF בחינם, בלי להעלות את הקובץ | Velo PDF",
      description:
        "לחתום על PDF בדפדפן בחינם: מציירים חתימה פעם אחת, מדביקים בקליק ושומרים עותק חתום. הקובץ לא יוצא מהמחשב שלכם.",
      h1: "חתימה על PDF בחינם, בלי להעלות את הקובץ לשום אתר",
      lead: "מציירים את החתימה פעם אחת, לוחצים איפה שצריך לחתום ושומרים עותק חתום. המסמך נשאר אצלכם במחשב: בלי העלאה, בלי הרשמה ובלי סימן מים.",
      cta: "לחתום על PDF עכשיו",
      steps: [
        "פותחים את קובץ ה-PDF (או גוררים אותו לחלון).",
        "בוחרים בכלי החתימה ומציירים חתימה. היא נשמרת בדפדפן לפעם הבאה.",
        "לוחצים במקום החתימה ואז על Save copy.",
      ],
      faq: [
        ["הקובץ שלי עולה לאיזשהו שרת?", "לא. Velo PDF רץ כולו בדפדפן. הקובץ נקרא ונחתם אצלכם במחשב ולא נשלח לשום מקום. מושלם למסמכים עם תעודת זהות או פרטים אישיים."],
        ["זה באמת בחינם?", "כן. זה פרויקט קוד פתוח (MIT): בלי הרשמה, בלי סימן מים ובלי הגבלה על מספר עמודים או גודל קובץ."],
        ["אפשר להוסיף גם תאריך או שם?", "כן. בכלי הטקסט אפשר לכתוב כל דבר, בעברית או באנגלית, ולבחור גופן, גודל וצבע."],
        ["זה עובד בלי אינטרנט?", "כן. מתקינים כאפליקציה (קליק אחד בכרום או באדג') והיא עובדת גם אופליין."],
      ],
    },
  },
  {
    slug: "rotate-pdf",
    tool: "rotate",
    en: {
      title: "Rotate PDF pages free and offline | Velo PDF",
      description:
        "Rotate individual PDF pages in your browser and save a corrected copy. Free, private, works offline. No upload, no account.",
      h1: "Rotate PDF pages, one at a time",
      lead: "Scanned a page sideways? Turn just that page, keep the rest, and save a corrected copy. Everything happens on your device.",
      cta: "Rotate a PDF now",
      steps: [
        "Open the PDF.",
        "Go to the page and press the rotate button (or R; Shift+R turns it the other way).",
        "Click Save copy. The original file is left untouched.",
      ],
      faq: [
        ["Can I rotate only one page?", "Yes. Rotation applies to the page you're looking at, so mixed portrait/landscape scans are easy to fix."],
        ["Is my file uploaded?", "No. Velo PDF works entirely in your browser; the PDF never leaves your device."],
        ["Does it change the original file?", "No. Your changes are saved as a new copy, so the original is always safe."],
        ["Does it handle large files?", "Yes. Velo PDF was built for huge documents and opens files with tens of thousands of pages instantly."],
      ],
    },
    he: {
      title: "סיבוב עמודים ב-PDF בחינם | Velo PDF",
      description: "לסובב עמוד אחד או כמה עמודים ב-PDF ולשמור עותק מתוקן. בחינם, פרטי ועובד גם בלי אינטרנט.",
      h1: "סיבוב עמודים ב-PDF, עמוד-עמוד",
      lead: "סרקתם עמוד הפוך או על הצד? מסובבים רק אותו, משאירים את השאר ושומרים עותק מתוקן. הכול קורה אצלכם במחשב.",
      cta: "לסובב PDF עכשיו",
      steps: [
        "פותחים את קובץ ה-PDF.",
        "עוברים לעמוד ולוחצים על כפתור הסיבוב (או R; Shift+R לכיוון השני).",
        "לוחצים Save copy. הקובץ המקורי לא משתנה.",
      ],
      faq: [
        ["אפשר לסובב רק עמוד אחד?", "כן. הסיבוב חל על העמוד שמולכם, כך שקל לתקן סריקות עם עמודים לאורך ולרוחב."],
        ["הקובץ עולה לאינטרנט?", "לא. הכול רץ בדפדפן והקובץ לא יוצא מהמחשב."],
        ["הקובץ המקורי משתנה?", "לא. השינויים נשמרים כעותק חדש, כך שהמקור תמיד נשמר."],
        ["זה עובד גם עם קבצים גדולים?", "כן. Velo PDF נבנה במיוחד לקבצים ענקיים ופותח מסמכים של עשרות אלפי עמודים מיד."],
      ],
    },
  },
  {
    slug: "annotate-pdf",
    tool: "write",
    en: {
      title: "Write and draw on PDF free: add text, notes, highlights | Velo PDF",
      description:
        "Add text, draw, circle and underline on any PDF in your browser. Choose font, size and color, then save a copy. Free, private, no upload.",
      h1: "Write and draw on any PDF",
      lead: "Fill in a form, add a note, circle what matters. Pick a font, size and color, draw freehand with a pen, and save a copy. Nothing leaves your device.",
      cta: "Write on a PDF now",
      steps: [
        "Open the PDF.",
        "Pick the text tool (A) and click where to type, or the pen (P) to draw.",
        "Undo anything with Ctrl+Z, then Save copy.",
      ],
      faq: [
        ["Which fonts can I use?", "Inter, Arial, Times New Roman, Georgia, Courier New, Comic Sans and Orbitron, in any size and color."],
        ["Does it support Hebrew and other languages?", "Yes. Text is rendered exactly as you see it, including right-to-left scripts."],
        ["Can I undo or discard my changes?", "Yes. Undo steps back one change at a time, and Discard returns to the original document."],
        ["Is my PDF uploaded?", "No. Everything runs in your browser and the file never leaves your device."],
      ],
    },
    he: {
      title: "לכתוב ולצייר על PDF בחינם | Velo PDF",
      description: "להוסיף טקסט, לצייר, להקיף ולסמן על כל PDF ישירות בדפדפן. בחירת גופן, גודל וצבע ושמירת עותק. בחינם ובלי להעלות את הקובץ.",
      h1: "לכתוב ולצייר על כל קובץ PDF",
      lead: "למלא טופס, להוסיף הערה, להקיף את מה שחשוב. בוחרים גופן, גודל וצבע, מציירים ביד חופשית ושומרים עותק. שום דבר לא יוצא מהמחשב.",
      cta: "לכתוב על PDF עכשיו",
      steps: [
        "פותחים את קובץ ה-PDF.",
        "בוחרים בכלי הטקסט (A) ולוחצים איפה לכתוב, או בעט (P) כדי לצייר.",
        "מבטלים כל שינוי עם Ctrl+Z ואז Save copy.",
      ],
      faq: [
        ["אפשר לכתוב בעברית?", "כן. הטקסט נשמר בדיוק כמו שהוא נראה על המסך, כולל עברית ושפות מימין לשמאל."],
        ["אילו גופנים יש?", "Arial, Times New Roman, Georgia, Courier New ועוד, בכל גודל וצבע."],
        ["אפשר לבטל שינויים?", "כן. אפשר לבטל שינוי אחרי שינוי, או ללחוץ Discard ולחזור למסמך המקורי."],
        ["הקובץ עולה לאינטרנט?", "לא. הכול רץ בדפדפן והקובץ נשאר אצלכם."],
      ],
    },
  },
  {
    slug: "large-pdf-viewer",
    tool: null,
    en: {
      title: "Open huge PDF files instantly: fast viewer for large PDFs | Velo PDF",
      description:
        "A free PDF viewer built for huge files: open 100,000-page or multi-GB PDFs instantly, jump to any page, zoom and search without lag. Local and offline.",
      h1: "Open huge PDF files instantly",
      lead: "Most viewers freeze on big documents. Velo PDF reads only the bytes it needs, renders only what's on screen, and stays smooth at 100,000 pages.",
      cta: "Open a large PDF",
      steps: [
        "Open the PDF: it appears immediately, even if it's gigabytes.",
        "Type any page number to jump there in a fraction of a second.",
        "Zoom with the wheel and search with Ctrl+F while results stream in.",
      ],
      faq: [
        ["How big can the file be?", "Velo PDF has been benchmarked on documents with 100,000 pages. Files are read in byte ranges straight from disk, so they never need to fit in memory."],
        ["Is it free and open source?", "Yes, MIT licensed. The source is on GitHub."],
        ["Does it work offline?", "Yes. It's an installable app that works without a connection, and Windows can use it to open PDFs directly."],
        ["Is anything uploaded?", "No. Files are opened locally and never leave your device."],
      ],
    },
    he: {
      title: "פתיחת קבצי PDF ענקיים במהירות | Velo PDF",
      description: "מציג PDF חינמי שנבנה לקבצים ענקיים: פותח מסמכים של 100,000 עמודים מיד, קפיצה לכל עמוד, זום וחיפוש בלי תקיעות. מקומי ועובד אופליין.",
      h1: "פתיחת קבצי PDF ענקיים, מיד",
      lead: "רוב התוכנות נתקעות על מסמכים גדולים. Velo PDF קורא רק את מה שצריך, מצייר רק את מה שעל המסך ונשאר חלק גם ב-100,000 עמודים.",
      cta: "לפתוח PDF גדול",
      steps: [
        "פותחים את הקובץ: הוא מופיע מיד, גם אם הוא בגודל של ג'יגה-בייטים.",
        "מקלידים מספר עמוד וקופצים אליו בשבריר שנייה.",
        "זום עם גלגלת העכבר וחיפוש עם Ctrl+F, עם תוצאות שמגיעות תוך כדי.",
      ],
      faq: [
        ["כמה גדול יכול להיות הקובץ?", "Velo PDF נבדק על מסמכים של 100,000 עמודים. הקובץ נקרא בחלקים ישר מהדיסק, כך שהוא לא צריך להיכנס לזיכרון."],
        ["זה חינמי וקוד פתוח?", "כן, ברישיון MIT. הקוד נמצא ב-GitHub."],
        ["זה עובד בלי אינטרנט?", "כן. מתקינים כאפליקציה, וב-Windows אפשר לפתוח איתה קבצי PDF ישירות."],
        ["משהו עולה לשרת?", "לא. הקבצים נפתחים אצלכם ולא יוצאים מהמחשב."],
      ],
    },
  },
];

const UI = {
  en: {
    dir: "ltr",
    lang: "en",
    how: "How it works",
    faq: "Questions",
    more: "More free PDF tools",
    why: ["100% private: files never leave your device", "Free and open source, no account", "Works offline, installs like an app"],
    footer: "Open source on GitHub",
    switchLabel: "עברית",
  },
  he: {
    dir: "rtl",
    lang: "he",
    how: "איך זה עובד",
    faq: "שאלות נפוצות",
    more: "עוד כלים חינמיים ל-PDF",
    why: ["פרטי לגמרי: הקבצים לא יוצאים מהמחשב", "חינמי וקוד פתוח, בלי הרשמה", "עובד אופליין ומותקן כמו אפליקציה"],
    footer: "קוד פתוח ב-GitHub",
    switchLabel: "English",
  },
};

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const pathOf = (lang, slug) => (lang === "en" ? `/${slug}/` : `/he/${slug}/`);

function render(page, lang) {
  const c = page[lang];
  const ui = UI[lang];
  const other = lang === "en" ? "he" : "en";
  const url = SITE_URL + pathOf(lang, page.slug);
  const app = page.tool ? `/?tool=${page.tool}` : "/";
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: c.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
  };
  const appLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Velo PDF",
    url: SITE_URL + "/",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Windows, macOS, Linux, ChromeOS, Android",
    browserRequirements: "Requires a modern browser (Chrome, Edge, Firefox, Safari)",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    description: c.description,
  };
  const others = PAGES.filter((p) => p !== page)
    .map((p) => `<a href="${pathOf(lang, p.slug)}">${esc(p[lang].h1)}</a>`)
    .join("\n          ");
  return `<!doctype html>
<html lang="${ui.lang}" dir="${ui.dir}">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${esc(c.title)}</title>
    <meta name="description" content="${esc(c.description)}" />
    <link rel="canonical" href="${url}" />
    <link rel="alternate" hreflang="${lang}" href="${url}" />
    <link rel="alternate" hreflang="${other}" href="${SITE_URL + pathOf(other, page.slug)}" />
    <link rel="alternate" hreflang="x-default" href="${SITE_URL + pathOf("en", page.slug)}" />
    <meta name="theme-color" content="#070914" />
    <link rel="icon" type="image/svg+xml" href="/logo.svg" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="Velo PDF" />
    <meta property="og:title" content="${esc(c.h1)}" />
    <meta property="og:description" content="${esc(c.description)}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:image" content="${SITE_URL}/social-preview.png" />
    <meta property="og:locale" content="${lang === "en" ? "en_US" : "he_IL"}" />
    <meta name="twitter:card" content="summary_large_image" />
    <script type="application/ld+json">${JSON.stringify(appLd)}</script>
    <script type="application/ld+json">${JSON.stringify(faqLd)}</script>
    <link rel="stylesheet" href="/landing.css" />
  </head>
  <body>
    <header class="bar">
      <a class="brand" href="/" dir="ltr"><img src="/logo.svg" alt="" width="28" height="28" />VELO<span>PDF</span></a>
      <a class="lang" href="${pathOf(other, page.slug)}" hreflang="${other}">${ui.switchLabel}</a>
    </header>
    <main>
      <section class="hero">
        <h1>${esc(c.h1)}</h1>
        <p class="lead">${esc(c.lead)}</p>
        <a class="cta" href="${app}">${esc(c.cta)}</a>
        <ul class="why">
          ${ui.why.map((w) => `<li>${esc(w)}</li>`).join("\n          ")}
        </ul>
      </section>
      <section>
        <h2>${ui.how}</h2>
        <ol class="steps">
          ${c.steps.map((s) => `<li>${esc(s)}</li>`).join("\n          ")}
        </ol>
      </section>
      <section>
        <h2>${ui.faq}</h2>
        ${c.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("\n        ")}
      </section>
      <section>
        <h2>${ui.more}</h2>
        <nav class="more">
          ${others}
        </nav>
      </section>
    </main>
    <footer><a href="${GITHUB}">${ui.footer}</a> · MIT</footer>
  </body>
</html>
`;
}

const write = (path, content) => {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, content);
};

const urls = [SITE_URL + "/"];
for (const page of PAGES) {
  for (const lang of ["en", "he"]) {
    write(`public${pathOf(lang, page.slug)}index.html`, render(page, lang));
    urls.push(SITE_URL + pathOf(lang, page.slug));
  }
}
const today = new Date().toISOString().slice(0, 10);
write(
  "public/sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${u}</loc><lastmod>${today}</lastmod></url>`).join("\n")}
</urlset>
`,
);
write("public/robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);
copyFileSync("docs/social-preview.png", "public/social-preview.png");
// Manifest screenshots (install dialog, Microsoft Store).
mkdirSync("public/screenshots", { recursive: true });
for (const name of ["viewer", "home"]) copyFileSync(`docs/screenshots/${name}.png`, `public/screenshots/${name}.png`);
console.log(`wrote ${urls.length - 1} landing pages, sitemap.xml, robots.txt`);
