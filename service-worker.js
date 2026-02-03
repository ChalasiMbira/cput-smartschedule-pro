// Production Service Worker
const CACHE_NAME = 'cput-schedule-v2.0';
const DYNAMIC_CACHE = 'cput-dynamic-v1';

const STATIC_ASSETS = [
  './',
  './index.html',
  './app.js',
  './styles.css',
  './manifest.json',
  'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css',
  'https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&family=Inter:wght@400;500;600&display=swap',
  'https://cdn.tailwindcss.com'
];

// Install - Cache static assets
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(STATIC_ASSETS))
      .then(() => self.skipWaiting())
  );
});

// Activate - Clean old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheName !== CACHE_NAME && cacheName !== DYNAMIC_CACHE) {
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch - Smart caching strategy
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  
  // Network First for navigation
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request)
        .then(response => {
          const clone = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
          return response;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }
  
  // Cache First for static assets
  if (url.origin === location.origin || url.hostname.includes('cdn')) {
    event.respondWith(
      caches.match(event.request)
        .then(cached => {
          if (cached) {
            // Update cache in background
            fetch(event.request).then(network => {
              caches.open(CACHE_NAME).then(cache => cache.put(event.request, network));
            }).catch(() => {});
            return cached;
          }
          return fetch(event.request)
            .then(network => {
              const clone = network.clone();
              caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
              return network;
            })
            .catch(() => new Response('Offline'));
        })
    );
    return;
  }
  
  // Default: Network with cache fallback
  event.respondWith(
    fetch(event.request)
      .then(response => {
        if (response.ok) {
          const clone = response.clone();
          caches.open(DYNAMIC_CACHE).then(cache => cache.put(event.request, clone));
        }
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});

// Handle messages from app
self.addEventListener('message', (event) => {
  if (event.data.type === 'CACHE_SCHEDULE') {
    event.waitUntil(
      caches.open(DYNAMIC_CACHE).then(cache => {
        const scheduleUrl = new Request('/api/schedule');
        const response = new Response(
          JSON.stringify(event.data.data),
          { headers: { 'Content-Type': 'application/json' } }
        );
        return cache.put(scheduleUrl, response);
      })
    );
  }
  
  if (event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});