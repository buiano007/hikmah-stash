/* ==========================================================================
   Hikmah Stash — Offline-First Service Worker (App Shell + Studio Audio)
   ========================================================================== */

const CACHE_NAME = "hikmah-stash-v16";
const AUDIO_CACHE_NAME = "hikmah-stash-audio-v2";
const SHELL_ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./app.js",
  "./cards.json",
  "./essentials.json",
  "./manifest.webmanifest",
  "./icon.svg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME && key !== AUDIO_CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);

  // Let app.js handle live Google Apps Script, AlQuran Cloud metadata, AlAdhan Prayer Times, and live Edge TTS streaming
  if (
    url.hostname.includes("script.google.com") ||
    url.hostname.includes("googleusercontent.com") ||
    url.hostname.includes("api.alquran.cloud") ||
    url.hostname.includes("api.aladhan.com") ||
    url.pathname.startsWith("/api/")
  ) {
    return;
  }

  // Cache-first for studio neural MP3s and Alafasy Quran recitation MP3s for offline replay
  if (
    (url.origin === self.location.origin && url.pathname.endsWith(".mp3")) ||
    (url.hostname.includes("islamic.network") && url.pathname.endsWith(".mp3"))
  ) {
    event.respondWith(
      caches.open(AUDIO_CACHE_NAME).then((cache) =>
        cache.match(request).then((cached) => {
          if (cached) return cached;
          return fetch(request).then((res) => {
            if (res && res.ok && res.status === 200) {
              cache.put(request, res.clone());
            }
            return res;
          });
        })
      )
    );
    return;
  }

  // Cache-first with background refresh for Google Fonts & esm.sh ES module dependencies
  if (
    url.hostname === "fonts.googleapis.com" ||
    url.hostname === "fonts.gstatic.com" ||
    url.hostname === "esm.sh"
  ) {
    event.respondWith(
      caches.match(request).then((cached) => {
        const networkFetch = fetch(request)
          .then((res) => {
            if (res && res.ok) {
              const clone = res.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
            }
            return res;
          })
          .catch(() => cached);
        return cached || networkFetch;
      })
    );
    return;
  }

  // Same-origin app shell: Stale-While-Revalidate with offline index.html fallback
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.match(request).then((cached) => {
        const networkFetch = fetch(request)
          .then((res) => {
            if (res && res.ok) {
              const clone = res.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
            }
            return res;
          })
          .catch(() => cached || (request.mode === "navigate" ? caches.match("./index.html") : undefined));

        return cached || networkFetch;
      })
    );
  }
});
