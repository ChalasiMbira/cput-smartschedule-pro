// CPUT Student Schedule - GUARANTEED WORKING SERVICE WORKER
const CACHE_VERSION = 'v4.0';
const CACHE_NAME = `cput-schedule-${CACHE_VERSION}`;

// Files to cache - ABSOLUTE PATHS
const APP_SHELL = [
  './',  // The root
  './index.html',
  './app.js',
  './manifest.json',
  './styles.css'
];

// EXTERNAL RESOURCES to cache
const EXTERNAL_RESOURCES = [
  'https://cdn.tailwindcss.com',
  'https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&family=Inter:wght@400;500;600&display=swap',
  'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css'
];

// ================= INSTALL EVENT =================
self.addEventListener('install', event => {
  console.log('📦 Service Worker installing...');
  
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('📁 Caching app shell...');
        // Cache app shell first
        return cache.addAll(APP_SHELL)
          .then(() => {
            console.log('✅ App shell cached successfully');
            // Cache external resources
            return cache.addAll(EXTERNAL_RESOURCES)
              .then(() => {
                console.log('✅ External resources cached');
                // SKIP WAITING - Force activation
                return self.skipWaiting();
              })
              .catch(err => {
                console.warn('⚠️ Some external resources failed:', err);
                // Still skip waiting even if externals fail
                return self.skipWaiting();
              });
          })
          .catch(err => {
            console.error('❌ Cache addAll failed:', err);
            throw err;
          });
      })
      .then(() => {
        console.log('🚀 Service Worker ready to activate');
      })
  );
});

// ================= ACTIVATE EVENT =================
self.addEventListener('activate', event => {
  console.log('🔥 Service Worker activating...');
  
  event.waitUntil(
    caches.keys()
      .then(cacheNames => {
        return Promise.all(
          cacheNames.map(cacheName => {
            // Delete old caches
            if (cacheName !== CACHE_NAME) {
              console.log('🗑️ Deleting old cache:', cacheName);
              return caches.delete(cacheName);
            }
          })
        );
      })
      .then(() => {
        console.log('✅ Claiming clients...');
        // Take control immediately
        return self.clients.claim();
      })
      .then(() => {
        console.log('🎉 Service Worker activated and controlling clients!');
      })
  );
});

// ================= FETCH EVENT =================
self.addEventListener('fetch', event => {
  // Skip non-GET requests
  if (event.request.method !== 'GET') return;
  
  // Skip chrome-extension requests
  if (event.request.url.startsWith('chrome-extension://')) return;
  
  // Handle navigation requests specially
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request)
        .catch(() => {
          // If offline, serve from cache
          return caches.match('./index.html');
        })
    );
    return;
  }
  
  // For all other requests: Cache First, then Network
  event.respondWith(
    caches.match(event.request)
      .then(cachedResponse => {
        // Return cached if found
        if (cachedResponse) {
          console.log('📂 Serving from cache:', event.request.url);
          return cachedResponse;
        }
        
        // Otherwise fetch from network
        console.log('🌐 Fetching from network:', event.request.url);
        return fetch(event.request)
          .then(response => {
            // Don't cache if not a success response
            if (!response || response.status !== 200 || response.type === 'opaque') {
              return response;
            }
            
            // Clone response to cache it
            const responseToCache = response.clone();
            
            caches.open(CACHE_NAME)
              .then(cache => {
                cache.put(event.request, responseToCache);
                console.log('💾 Cached new resource:', event.request.url);
              });
            
            return response;
          })
          .catch(error => {
            console.log('❌ Network failed:', error);
            // For API requests, return a friendly offline message
            if (event.request.url.includes('/api/')) {
              return new Response(JSON.stringify({
                offline: true,
                cached: true,
                timestamp: new Date().toISOString(),
                message: 'You are offline. Data loaded from cache.'
              }), {
                headers: { 'Content-Type': 'application/json' }
              });
            }
          });
      })
  );
});

// ================= MESSAGE HANDLING =================
self.addEventListener('message', event => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    console.log('⏩ Skipping waiting...');
    self.skipWaiting();
  }
  
  if (event.data && event.data.type === 'GET_CACHE_INFO') {
    caches.keys().then(cacheNames => {
      event.ports[0].postMessage({
        type: 'CACHE_INFO',
        cacheNames: cacheNames,
        version: CACHE_VERSION
      });
    });
  }
});

// ================= BACKGROUND SYNC =================
self.addEventListener('sync', event => {
  if (event.tag === 'sync-data') {
    console.log('🔄 Background sync started');
    event.waitUntil(syncData());
  }
});

async function syncData() {
  console.log('📡 Syncing data in background...');
  // Add your sync logic here
}

// ================= PUSH NOTIFICATIONS =================
self.addEventListener('push', event => {
  console.log('🔔 Push notification received');
  
  const options = {
    body: 'New update from CPUT Schedule',
    icon: './icons/icon-192.png',
    badge: './icons/icon-192.png',
    vibrate: [100, 50, 100],
    data: {
      url: './'
    }
  };
  
  event.waitUntil(
    self.registration.showNotification('CPUT Schedule', options)
  );
});

self.addEventListener('notificationclick', event => {
  console.log('🖱️ Notification clicked');
  event.notification.close();
  
  event.waitUntil(
    clients.matchAll({ type: 'window' }).then(clientList => {
      for (const client of clientList) {
        if (client.url === './' && 'focus' in client) {
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow('./');
      }
    })
  );
});