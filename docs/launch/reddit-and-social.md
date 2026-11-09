# Reddit and social posts

Post in one community per day, not all at once. Read each community's self-promotion rules first.
Always attach a visual: `docs/demo.gif` for developer posts, a short "open form → stamp signature → Save copy"
recording for end-user posts.

Two audiences, two stories:
- **Developers:** how it stays fast on 100,000-page files (lead with what you learned; links at the end).
- **Everyone else:** sign and edit PDFs for free *without uploading them anywhere*.

Site links below use the Netlify URL; switch to the custom domain once it's live.

---

# Developer channels

## r/javascript, r/webdev, r/typescript

**Title:** I built a PDF viewer that jumps to page 90,000 of a 100,000-page PDF in under 0.1 s. Here's what made it fast

I wanted a viewer for huge PDFs that never stutters. Five things made the difference:

1. Read local files by byte range (`Blob.slice` + a custom pdf.js range transport) instead of loading them.
2. Virtualize: only visible pages ±1 exist in the DOM.
3. A render queue that is replaced (and cancels in-flight work) on every scroll event.
4. Make pdf.js yield to the event loop between its 15ms render slices (it chains microtasks by default).
5. Zoom by stretching the existing canvas first; re-render sharp only once the gesture settles.

Bonus problem: a 100,000-page PDF is ~85 million px tall, but Chrome caps elements at ~33M px.
Solution: scroll inside a 15M px window that re-bases near its edges.

Since 1.2 it also signs, writes, draws and rotates pages, all client-side: edits stay in a pending session
and pdf-lib writes a *new* PDF (strokes as real PDF paths; text rendered by the browser to a hi-res image so
Hebrew/RTL just works). The original file is never touched.

Repo (MIT): https://github.com/adirel/velo-pdf · Live demo: https://jolly-horse-319b11.netlify.app/

Happy to go deeper on any of these. And if you have a PDF that makes it slow, I want it!

## r/PWA

**Title:** Velo PDF: an installable, offline PDF tool that registers as a Windows PDF app (and is now in the Microsoft Store)

Open-source PWA: install it from Edge or Chrome and it shows up in Windows "Open with" for PDFs (File Handling
API); I also packaged it for the Microsoft Store with PWABuilder. Handles 100,000-page files, full-text search,
dark reading mode, recent files that resume where you left off. New in 1.2: saved signature, text, pen,
page rotation, and "Save copy". Everything runs offline; files never leave your device.

Happy to share what worked and what didn't with file handlers and PWABuilder.

https://github.com/adirel/velo-pdf

## X / Twitter thread (developers)

1/ I built a PDF viewer that handles a 100,000-page, 335 MB PDF in the browser: jump to page 90,000 in 87 ms, zero jank while scrolling 🚀
Offline, installable, open source. [GIF]
https://github.com/adirel/velo-pdf

2/ Trick #1: no giant arrayBuffer(). A custom pdf.js transport reads byte ranges straight from disk with Blob.slice.

3/ Trick #2: render only what's on screen, and cancel everything else on every scroll event. A fling never builds a backlog.

4/ Trick #3: pdf.js chains its render slices as microtasks, which starves input. One MessageChannel hop between slices = zero jank.

5/ Trick #4: a 100k-page PDF is 85M px tall; Chrome caps elements at 33M. So the viewer scrolls inside a re-basing 15M px window.

6/ New in 1.2: sign, write, draw, rotate, then "Save copy" builds a new PDF with pdf-lib. All client-side; the original is never modified and nothing is uploaded.

7/ Try it: https://jolly-horse-319b11.netlify.app/ ⭐ on GitHub if you like it! #buildinpublic #javascript #pwa

Tag: @pdfjs (if active), @vite_js

---

# End-user channels

## r/software, r/opensource, r/sideproject, r/windows (check rules; some only allow it in a weekly thread)

**Title:** I made a free PDF tool that signs, writes on and rotates PDFs without uploading them anywhere

Every time I needed to sign a form, the "free" PDF sites wanted me to upload it first. Rental contracts, ID
copies, payslips: not things I want on a random server. So I built Velo PDF, which does it all on your own device:

- Draw your signature once, then stamp it on any page with one click
- Add text (any font, size, color; Hebrew and other languages work), draw with a pen, rotate pages
- "Save copy" creates a new PDF; your original is never changed
- Opens huge files fast (a 10,000-page PDF in about a second)
- Works offline; install it from the Microsoft Store or from Edge/Chrome, and set it as your default PDF viewer

It's free and open source, no account, no ads. Note: the signature is a picture of your handwriting on the
page (like signing a printout), not a certificate-based digital signature.

Sign a PDF: https://jolly-horse-319b11.netlify.app/sign-pdf/ · Code: https://github.com/adirel/velo-pdf

## r/privacy, r/degoogle and similar (check rules: many ban self-promotion outright)

Only post where self-promotion is allowed, and frame it as a question to the community, not an ad:

**Title:** Open-source, local-only alternative to uploading documents to online PDF sites (feedback welcome)

I built a free PDF tool that signs, adds text, draws and rotates pages entirely in the browser: no upload, no
account, works offline after the first visit. The code is MIT on GitHub, so you can check that nothing is sent
anywhere (open DevTools → Network while you use it). I'd appreciate a critical look from people who care about
this: https://github.com/adirel/velo-pdf

## X / Twitter (end users, single post)

Stop uploading your ID to random PDF sites just to sign a form. ✍️

Velo PDF signs, writes on and rotates PDFs right on your device. Free, open source, works offline.
[signing GIF]
https://jolly-horse-319b11.netlify.app/sign-pdf/

## LinkedIn

I just released Velo PDF 1.2, a free and open-source PDF tool that never uploads your files.

• Sign PDFs with your saved signature in one click, add text, draw and rotate pages
• Save a new copy; the original stays untouched
• Opens huge documents fast: a 10,000-page PDF in about a second, any page in under 0.1 s
• Works offline, installs from the Microsoft Store, and can be your default PDF viewer on Windows

Most online PDF tools ask you to upload contracts and IDs to their servers. This one runs entirely on your
device. Feedback welcome: https://jolly-horse-319b11.netlify.app/ · code: https://github.com/adirel/velo-pdf

---

# Hebrew

## Hebrew, everyone (Facebook groups for students, parents, neighborhood/city groups, "טיפים לחיסכון", WhatsApp)

Aimed at non-developers. No tech words. Attach the signing recording or a screenshot of a signed form.
Good fits: student groups of each university/college, "אמהות/אבות ממליצים", groups about rentals and
apartments (חוזי שכירות), small-business owner groups. Read each group's rules; many require admin approval for
links.

---

צריכים לחתום על טופס PDF ולא בא לכם להעלות את תעודת הזהות שלכם לאתר אקראי? ✍️

בניתי כלי חינמי בשם Velo PDF שעושה את זה ישר על המחשב או הטלפון שלכם, בלי להעלות את הקובץ לשום מקום:

✅ חותמים פעם אחת עם העכבר או האצבע, והחתימה נשמרת אצלכם במכשיר
✅ לוחצים על העמוד, והחתימה מופיעה. זהו.
✅ אפשר גם להוסיף טקסט בעברית (שם, ת"ז, תאריך), לצייר, לסמן ולסובב עמודים
✅ שומרים עותק חדש, והקובץ המקורי נשאר בדיוק כמו שהיה
✅ עובד גם בלי אינטרנט, ופותח בקלות גם קבצים ענקיים (סיכומים, סילבוסים, חוברות של מאות ואלפי עמודים)

למה זה חשוב? רוב אתרי ה-"PDF בחינם" מעלים את המסמך לשרתים שלהם. חוזה שכירות, תלוש שכר, צילום ת"ז,
טופס 101: אלה בדיוק המסמכים שלא כדאי לשלוח לאתר שאתם לא מכירים.

בלי הרשמה, בלי פרסומות, בלי תשלום. הקוד פתוח, כך שכל אחד יכול לבדוק שבאמת שום דבר לא נשלח.

לחתימה על PDF: https://jolly-horse-319b11.netlify.app/he/sign-pdf/
יש גם אפליקציה ל-Windows בחנות של מיקרוסופט (מחפשים "Velo PDF").

אשמח לשמוע מה עוד חסר לכם 🙏

---

Short version (WhatsApp / comment replies when someone asks "איך חותמים על PDF?"):

> יש כלי חינמי שחותם על PDF בלי להעלות את הקובץ לשום אתר, הכל נשאר אצלך במכשיר:
> https://jolly-horse-319b11.netlify.app/he/sign-pdf/ (גילוי נאות: אני בניתי אותו 🙂)

Always add the disclosure when replying to others' questions.

## Hebrew, developers (Facebook dev groups, Telegram, Discord, r/Israel tech threads)

בניתי קוד פתוח: Velo PDF, כלי PDF בדפדפן שנבנה למהירות על קבצים ענקיים, ומגרסה 1.2 גם חותם ועורך, בלי
שהקובץ יוצא מהמחשב 🚀

החלק הטכני שהכי נהניתי ממנו:
• קריאת הקובץ לפי טווחי בתים (`Blob.slice` + range transport מותאם ל-pdf.js) במקום `arrayBuffer()` ענק
• DOM וירטואלי (רק העמודים הנראים ±1) ותור רינדור שמבטל עבודה שלא רלוונטית בכל אירוע גלילה
• pdf.js משרשר את פרוסות הרינדור כ-microtasks וחוסם קלט; קפיצה דרך `MessageChannel` בין פרוסות = אפס תקיעות
• מסמך של 100,000 עמודים גבוה בערך 85 מיליון פיקסלים, ו-Chrome מגביל אלמנט ל-33 מיליון בערך. הפתרון: גלילה בתוך "חלון" של 15 מיליון פיקסלים שמתמקם מחדש ליד הקצוות

המספרים (Core Ultra 7, benchmark שנמצא בריפו): קובץ של 10,000 עמודים מוצג תוך כשנייה, קפיצה לעמוד 90,000 מתוך 100,000 ב-87 מילישניות, 0 long tasks בזמן גלילה מהירה.

חדש ב-1.2: חתימה שמורה, טקסט (כולל עברית, נשמר כתמונה ברזולוציה גבוהה כדי שכל פונט ו-RTL יעבדו), ציור,
סיבוב עמודים, ו-"Save copy" שכותב PDF חדש עם pdf-lib. המקור לא משתנה אף פעם.

TypeScript + pdf.js + Vite + Workbox, בלי פריימוורק, רישיון MIT. יש גם גרסה בחנות של מיקרוסופט (ארוז עם PWABuilder).

אשמח לפידבק, ל-PR-ים (יש good first issues) ולכוכב ⭐ בגיטהאב: https://github.com/adirel/velo-pdf
דמו: https://jolly-horse-319b11.netlify.app/
