// Minimal offline cache: network-first for pages, cache-first for engine/data/assets.
const CACHE = 'ratsu-v1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const cacheFirst = /\/(engine|data|assets|pieces)\//.test(url.pathname);
  e.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      if (cacheFirst) {
        const hit = await cache.match(e.request);
        if (hit) return hit;
      }
      try {
        const res = await fetch(e.request);
        if (res.ok) cache.put(e.request, res.clone());
        return res;
      } catch (err) {
        const hit = await cache.match(e.request);
        if (hit) return hit;
        throw err;
      }
    })(),
  );
});
