import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";

// Installable app + offline shell. Only the app's own files are cached: API data never is,
// so scores can't go stale. A new version waits for the user to tap "Reload" (src/pwa.js).
const pwa = VitePWA({
  registerType: "prompt",
  injectRegister: false,
  includeAssets: ["maidaan-icon.svg", "icons/apple-touch-icon.png"],
  manifest: {
    name: "Maidaan",
    short_name: "Maidaan",
    description: "Local football tournaments, live scores and live streams.",
    lang: "en-IN",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    theme_color: "#0F7B3F",
    background_color: "#0F7B3F",
    categories: ["sports"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  },
  workbox: {
    globPatterns: ["**/*.{js,css,html,svg,png}"],
    // Not downloaded up front: font subsets (the browser fetches only the ones a page uses),
    // the error-monitoring SDK and the photo compressor. They're cached the first time they load.
    globIgnores: ["assets/esm-*.js", "assets/browser-image-compression-*.js"],
    // Page navigations get the app shell (it shows the offline notice); the API is never cached
    navigateFallback: "/index.html",
    navigateFallbackDenylist: [/^\/api\//, /^\/socket\.io\//],
    runtimeCaching: [
      {
        // Build files have content hashes in their names, so a cached copy never goes stale
        urlPattern: ({ url, sameOrigin }) => sameOrigin && url.pathname.startsWith("/assets/"),
        handler: "CacheFirst",
        options: {
          cacheName: "maidaan-assets",
          expiration: { maxEntries: 150, maxAgeSeconds: 60 * 60 * 24 * 60 },
        },
      },
    ],
    cleanupOutdatedCaches: true,
    maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
  },
});

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), pwa],
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  server: {
    host: "0.0.0.0", // Allows access from phones on the same network
    port: 5173,
  },
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: ["./src/test/setup.js"],
    css: false,
  },
});
