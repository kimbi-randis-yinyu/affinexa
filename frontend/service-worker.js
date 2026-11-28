const CACHE_NAME = 'affilipro-shell-v2';
const APP_SHELL = [
  './',
  './index.html',
  './manifest.json',
  './assets/logo.jpeg',
  './assets/pwa-icon.svg',
  './assets/affilipro-192.png',
  './assets/affilipro-512.png',
  './css/main.css',
  './css/navbar.css',
  './css/hero.css',
  './css/cards.css',
  './css/animations.css',
  './css/openpromoter.css',
  './js/api.js',
  './js/auth.js',
  './js/index.js',
  './js/navbar.js',
  './js/subscriptions.js',
  './pages/login.html',
  './pages/register.html',
  './pages/subscriptions.html',
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys
        .filter(key => key !== CACHE_NAME)
        .map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);

  const isApiRequest = url.pathname === '/api' || url.pathname.startsWith('/api/');
  if (request.method !== 'GET' || url.origin !== self.location.origin || isApiRequest) {
    return;
  }

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then(response => {
          if (!response.ok) return response;
          return caches.open(CACHE_NAME)
            .then(cache => cache.put(request, response.clone()))
            .then(() => response);
        })
        .catch(async () => (await caches.match(request)) || caches.match('./index.html'))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then(cached => cached || fetch(request).then(response => {
      if (!response.ok) return response;
      return caches.open(CACHE_NAME)
        .then(cache => cache.put(request, response.clone()))
        .then(() => response);
    }))
  );
});
