// ABC English - Lightweight PWA Service Worker for Offline & Cache
const CACHE_NAME = 'abc-english-v2';
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(STATIC_ASSETS);
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const request = event.request;

  // Only handle GET requests over http(s), and skip backend API calls.
  // Cache Storage only supports http/https — schemes like chrome-extension://
  // (injected by browser extensions) must be left alone, otherwise
  // cache.put() throws "Request scheme 'chrome-extension' is unsupported".
  let url;
  try {
    url = new URL(request.url);
  } catch (_) {
    return;
  }
  if (
    request.method !== 'GET' ||
    (url.protocol !== 'http:' && url.protocol !== 'https:') ||
    url.pathname.includes('/api/') ||
    url.hostname !== self.location.hostname
  ) {
    return;
  }

  event.respondWith(
    fetch(request)
      .then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200) {
          const responseToCache = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            // Never let a cache failure break the page load.
            cache.put(request, responseToCache).catch(() => {});
          }).catch(() => {});
        }
        return networkResponse;
      })
      .catch(async () => {
        const cachedResponse = await caches.match(request);
        if (cachedResponse) return cachedResponse;
        const accept = request.headers.get('accept') || '';
        if (accept.includes('text/html')) {
          const index = await caches.match('/index.html');
          if (index) return index;
        }
        // respondWith() must always resolve to a Response.
        return new Response('Offline', { status: 504, statusText: 'Offline' });
      })
  );
});
