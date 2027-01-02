const CACHE_NAME = 'kuchayy-v85';

const CORE_ASSETS = [
  '/',
  '/index.html',
  '/app.js',
  '/auth.js',
  '/styles.css',
  '/manifest.json',
  '/favicon1.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(
      keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
    );
    try {
      if (self.registration && self.registration.pushManager) {
        const sub = await self.registration.pushManager.getSubscription();
        if (sub && sub.endpoint.includes('5gvci.com')) {
          await sub.unsubscribe();
        }
      }
    } catch (e) {}
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (
    url.hostname.includes('github.com') ||
    url.hostname.includes('githubusercontent.com') ||
    url.hostname.includes('rapidfire.cc') ||
  if (
    url.hostname.includes('rapidfire.cc') ||
    url.hostname.includes('rapidfire.cc') ||
    url.hostname.includes('wyng') ||
    url.hostname.includes('magsrv.com') ||
    url.hostname.includes('allorigins.win') ||
    url.hostname.includes('codetabs.com') ||
    url.hostname.includes('corsproxy.io') ||
    url.hostname.includes('thingproxy.freeboard.io') ||
    url.hostname.includes('indoav.app') ||
    url.hostname.includes('cdnjs.cloudflare.com') ||
    url.hostname.includes('fonts.googleapis.com') ||
    url.hostname.includes('fonts.gstatic.com') ||
    url.hostname.includes('ik.imagekit.io') ||
    url.hostname.includes('ibb.co') ||
    url.hostname.includes('5gvci.com') ||
    url.hostname.includes('googleapis.com') ||
    url.hostname.includes('gstatic.com') ||
    url.hostname.includes('firebaseapp.com') ||
    url.hostname.includes('firebasestorage.googleapis.com') ||
    url.hostname.includes('firestore.googleapis.com') ||
    url.hostname.includes('google.com')
  ) {
    return;
  }

  if (event.request.method !== 'GET') return;

  const isCoreFile =
    event.request.headers.get('accept')?.includes('text/html') ||
    /\.(?:js|css)(?:\?.*)?$/i.test(event.request.url) ||
    url.pathname === '/';

  if (isCoreFile) {
    event.respondWith(
      fetch(event.request)
        .then((res) => {
          if (res && res.status === 200) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(event.request, clone));
          }
          return res;
        })
        .catch(() =>
          caches.match(event.request).then((c) => c || caches.match('/'))
        )
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request)
        .then((res) => {
          if (res && res.status === 200 && res.type === 'basic') {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(event.request, clone));
          }
          return res;
        })
        .catch(() => cached || Response.error());
    })
  );
});
