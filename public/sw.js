const CACHE_NAME = "fitri-olshop-pwa-v1";
const STATIC_ASSETS = [
  "/manifest.json",
  "/logo.png",
  "/icon.svg",
  "/koleksi/rajut.webp",
  "/koleksi/jeans.webp",
  "/koleksi/kemeja.webp",
];

self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS))
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Never cache API calls so data stays live & realtime
  if (url.pathname.startsWith("/api/")) return;

  // Network-first for HTML page navigations so updates appear immediately
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).catch(() => caches.match(request))
    );
    return;
  }

  // Cache-first for static assets & hashed Next.js bundles
  const isStatic =
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/koleksi/") ||
    url.pathname === "/logo.png" ||
    url.pathname === "/icon.svg" ||
    url.pathname === "/manifest.json";

  if (isStatic) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request).then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return res;
        });
      })
    );
  }
});
