const CACHE_VERSION = 'snaptools-offline-v9';
const PRECACHE_URLS = [
  '/',
  '/manifest.json',
  '/icon-192.png',
  '/tools-index.json',
  '/pdf.worker.min.mjs',
];
const recentlyRevalidated = new Set();

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_VERSION)
      .then((cache) => Promise.allSettled(PRECACHE_URLS.map((u) => cache.add(u))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE_VERSION).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/')) return;

  // Immutable cache-first for static bundles, WASM, workers, icons, and search catalog
  if (
    url.pathname.startsWith('/_next/static/') ||
    url.pathname.endsWith('.mjs') ||
    url.pathname.endsWith('.json') ||
    url.pathname.endsWith('.png') ||
    url.pathname.endsWith('.wasm')
  ) {
    event.respondWith(
      caches.match(req).then(
        (cached) =>
          cached ||
          fetch(req).then((resp) => {
            if (resp && resp.status === 200) {
              const copy = resp.clone();
              caches.open(CACHE_VERSION).then((c) => c.put(req, copy));
            }
            return resp;
          })
      )
    );
    return;
  }

  // Cache-first with session-throttled background revalidation for repeat HTML visits
  if (req.mode === 'navigate' || req.headers.get('accept')?.includes('text/html')) {
    event.respondWith(
      caches.match(req).then((cached) => {
        if (cached && recentlyRevalidated.has(url.pathname)) {
          return cached;
        }
        const networkPromise = fetch(req)
          .then((resp) => {
            if (resp && resp.status === 200) {
              if (recentlyRevalidated.size > 150) recentlyRevalidated.clear();
              recentlyRevalidated.add(url.pathname);
              const copy = resp.clone();
              caches.open(CACHE_VERSION).then((c) => c.put(req, copy));
            }
            return resp;
          })
          .catch(() => cached || caches.match('/'));
        return cached || networkPromise;
      })
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((cached) => {
      const networkFetch = fetch(req)
        .then((resp) => {
          if (resp && resp.status === 200) {
            const copy = resp.clone();
            caches.open(CACHE_VERSION).then((c) => c.put(req, copy));
          }
          return resp;
        })
        .catch(() => cached);
      return cached || networkFetch;
    })
  );
});
