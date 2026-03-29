import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      // WHY: injectRegister:'auto' adds the SW registration script automatically,
      // so we don't need to call navigator.serviceWorker.register() manually.
      injectRegister: "auto",
      manifest: {
        name: "Novel Tracker",
        short_name: "NovelTracker",
        description: "Track your light novels, web novels, and manga reading progress",
        start_url: "/",
        display: "standalone",
        theme_color: "#1e2f1c",
        background_color: "#f0ebe0",
        icons: [
          {
            src: "/icons/icon-192.svg",
            sizes: "192x192",
            type: "image/svg+xml",
            purpose: "any maskable",
          },
          {
            src: "/icons/icon-192.svg",
            sizes: "512x512",
            type: "image/svg+xml",
            purpose: "any maskable",
          },
        ],
      },
      workbox: {
        // WHY: cache-first for static assets — they're content-hashed so
        // stale content is never served for a changed file.
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/graphql\.anilist\.co/,
            handler: "NetworkFirst",
            options: {
              cacheName: "anilist-api",
              networkTimeoutSeconds: 10,
              expiration: { maxEntries: 50, maxAgeSeconds: 60 * 60 * 24 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            // WHY: stale-while-revalidate for cover images — shows cached cover
            // instantly while fetching a fresh one in the background.
            urlPattern: /^https:\/\/wsrv\.nl/,
            handler: "StaleWhileRevalidate",
            options: {
              cacheName: "cover-images",
              expiration: { maxEntries: 200, maxAgeSeconds: 60 * 60 * 24 * 7 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com/,
            handler: "CacheFirst",
            options: {
              cacheName: "google-fonts-stylesheets",
              expiration: { maxAgeSeconds: 60 * 60 * 24 * 365 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            urlPattern: /^https:\/\/fonts\.gstatic\.com/,
            handler: "CacheFirst",
            options: {
              cacheName: "google-fonts-webfonts",
              expiration: { maxEntries: 30, maxAgeSeconds: 60 * 60 * 24 * 365 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
      // WHY: devOptions enables the SW in dev mode so we can test offline behavior
      devOptions: { enabled: false },
    }),
  ],
  server: { port: 5173 },
});
