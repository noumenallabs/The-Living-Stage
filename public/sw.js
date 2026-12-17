const CACHE_NAME = "tls-__BUILD_HASH__";
const PRECACHE_URLS = ["/en/offline/", "/te/offline/", "/manifest.webmanifest", "/icons/icon-192.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

function isImmutableAsset(pathname) {
  return pathname.startsWith("/_next/static/") || pathname.endsWith(".woff2");
}

function isRevalidatedAsset(pathname) {
  return pathname.startsWith("/icons/") || pathname.startsWith("/media/");
}

function offlineFallbackUrl(pathname) {
  return pathname.startsWith("/te/") || pathname === "/te" ? "/te/offline/" : "/en/offline/";
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Cache-first for immutable hashed build assets and fonts.
  if (isImmutableAsset(url.pathname)) {
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ||
          fetch(request).then((res) => {
            if (res.ok) {
              const copy = res.clone();
              void caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
            }
            return res;
          }),
      ),
    );
    return;
  }

  // Network-first for HTML navigations and /search-index.json so deploys and content fixes appear immediately.
  if (request.mode === "navigate" || url.pathname === "/search-index.json") {
    event.respondWith(
      fetch(request)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            void caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return res;
        })
        .catch(() =>
          caches.match(request).then((cached) => {
            if (cached) return cached;
            if (request.mode === "navigate") {
              return caches.match(offlineFallbackUrl(url.pathname)).then((offline) => offline || Response.error());
            }
            return new Response("[]", { status: 200, headers: { "Content-Type": "application/json" } });
          }),
        ),
    );
    return;
  }

  // Stale-while-revalidate for non-hashed /icons/ and /media/ assets.
  if (isRevalidatedAsset(url.pathname)) {
    event.respondWith(
      caches.match(request).then((cached) => {
        const network = fetch(request)
          .then((res) => {
            if (res.ok) {
              const copy = res.clone();
              void caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
            }
            return res;
          })
          .catch(() => null);

        if (cached) {
          event.waitUntil(network);
          return cached;
        }
        return network.then((res) => res || Response.error());
      }),
    );
  }
});
