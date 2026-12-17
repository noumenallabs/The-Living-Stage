const CACHE_NAME = "tls-v1";
const PRECACHE_URLS = ["/en/", "/te/", "/manifest.webmanifest", "/icons/icon-192.png"];

function buildOfflineHtml(pathname) {
  const homeHref = pathname.startsWith("/te/") ? "/te/" : "/en/";
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>The Living Stage — Offline</title>
<style>
  :root { color-scheme: light dark; }
  body { margin: 0; min-height: 100svh; display: grid; place-items: center; padding: 2rem; font-family: Georgia, serif; background: #F3EFE7; color: #191713; }
  @media (prefers-color-scheme: dark) { body { background: #0D0C0A; color: #F3EFE7; } }
  main { max-width: 30rem; text-align: center; }
  h1 { font-weight: 400; font-size: 2rem; margin: 0 0 0.75rem; }
  p { font-family: system-ui, sans-serif; font-size: 0.95rem; line-height: 1.6; opacity: 0.8; }
  a { display: inline-block; margin-top: 1.25rem; padding: 0.75rem 1.25rem; border: 1px solid currentColor; color: inherit; text-decoration: none; font-family: system-ui, sans-serif; font-size: 0.85rem; }
</style>
</head>
<body>
  <main>
    <h1>The Living Stage</h1>
    <p>You appear to be offline. Cached exhibition rooms remain available; reconnect to visit new rooms or play performance videos.</p>
    <a href="${homeHref}">Return to Stage</a>
  </main>
</body>
</html>`;
}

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

  // Stale-while-revalidate for HTML navigations, /search-index.json, and non-hashed /icons/ & /media/.
  if (request.mode === "navigate" || url.pathname === "/search-index.json" || isRevalidatedAsset(url.pathname)) {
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
        return network.then((res) => {
          if (res) return res;
          if (request.mode === "navigate") {
            return new Response(buildOfflineHtml(url.pathname), {
              status: 200,
              headers: { "Content-Type": "text/html; charset=utf-8" },
            });
          }
          if (url.pathname === "/search-index.json") {
            return new Response("[]", { status: 200, headers: { "Content-Type": "application/json" } });
          }
          return Response.error();
        });
      }),
    );
  }
});
