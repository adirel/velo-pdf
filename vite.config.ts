import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  build: { target: "es2022" },
  plugins: [
    VitePWA({
      registerType: "autoUpdate",
      injectRegister: "auto",
      workbox: {
        globPatterns: ["**/*.{js,mjs,css,html,svg,png,wasm,bcmap,pfb,ttf,icc,woff2}"],
        maximumFileSizeToCacheInBytes: 8 * 1024 * 1024,
        // The static landing pages are real pages, not app routes: don't answer them with the app shell.
        navigateFallbackDenylist: [/^\/(he\/)?(sign-pdf|rotate-pdf|annotate-pdf|large-pdf-viewer|privacy)\//, /^\/(sitemap\.xml|robots\.txt)$/],
      },
      manifest: {
        id: "/",
        name: "Velo PDF",
        short_name: "Velo PDF",
        description:
          "Free, private PDF viewer and editor: open huge PDFs instantly, sign, write, draw and rotate pages. Files never leave your device. Works offline.",
        categories: ["productivity", "utilities", "business"],
        lang: "en",
        dir: "ltr",
        start_url: "/",
        scope: "/",
        display: "standalone",
        background_color: "#070914",
        theme_color: "#070914",
        icons: [
          { src: "icons/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "icons/icon-512.png", sizes: "512x512", type: "image/png" },
          { src: "icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
          { src: "logo.svg", sizes: "any", type: "image/svg+xml" },
        ],
        // Registers the installed app with the OS (Windows "Open with") as a PDF handler.
        // `icons` and `launch_type` are valid manifest members the plugin's types don't know yet.
        file_handlers: [
          {
            action: "/",
            accept: { "application/pdf": [".pdf"] },
            icons: [{ src: "icons/file-256.png", sizes: "256x256", type: "image/png" }],
            launch_type: "multiple-clients",
          } as { action: string; accept: Record<string, string[]> },
        ],
        launch_handler: { client_mode: "navigate-new" },
        // Richer install dialog in Chrome/Edge, and reused by PWABuilder for the Microsoft Store listing.
        screenshots: [
          { src: "screenshots/viewer.png", sizes: "1440x900", type: "image/png", form_factor: "wide", label: "Reading a large PDF" },
          { src: "screenshots/home.png", sizes: "1440x900", type: "image/png", form_factor: "wide", label: "Home screen with recent files" },
        ],
        shortcuts: [
          { name: "Sign a PDF", short_name: "Sign", url: "/?tool=sign", icons: [{ src: "icons/icon-192.png", sizes: "192x192" }] },
          { name: "Write on a PDF", short_name: "Write", url: "/?tool=write", icons: [{ src: "icons/icon-192.png", sizes: "192x192" }] },
        ],
      },
    }),
  ],
});
