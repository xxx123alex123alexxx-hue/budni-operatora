// Cache the app shell for offline play. Relative URLs keep project Pages paths working.
const CACHE_PREFIX = 'budni-v';
const CACHE_NAME = 'budni-v184';
const APP_ROOT = new URL('./', self.location);
const INDEX_URL = new URL('./index.html', self.location).href;
const PRECACHE_URLS = [
  APP_ROOT.href,
  INDEX_URL,
  new URL('./manifest.webmanifest', self.location).href,
  new URL('./icon-180.png', self.location).href,
  new URL('./icon-192.png', self.location).href,
  new URL('./icon-512.png', self.location).href
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys
        .filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
        .map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin || !url.pathname.startsWith(APP_ROOT.pathname)) return;

  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response.ok) {
          const cache = await caches.open(CACHE_NAME);
          await cache.put(request, response.clone());
        }
        return response;
      } catch (_) {
        return (await caches.match(request, { ignoreSearch: true }))
          || (await caches.match(APP_ROOT.href))
          || (await caches.match(INDEX_URL));
      }
    })());
    return;
  }

  event.respondWith((async () => {
    const cached = await caches.match(request);
    if (cached) return cached;
    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(CACHE_NAME);
      await cache.put(request, response.clone());
    }
    return response;
  })());
});
