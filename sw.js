// ==========================================
// SERVICE WORKER — KuchayyAV
// Menggantikan SW Monetag (5gvci.com) dengan caching SW.
// ==========================================
const CACHE_NAME = 'kuchayy-v3';

const CORE_ASSETS = [
  '/',
  '/index.html',
  '/app.js',
  '/styles.css',
  '/manifest.json',
];

// ------------------------------------------
// INSTALL — precache asset inti + langsung aktif
// ------------------------------------------
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS))
  );
  // Langsung aktif tanpa tunggu tab lama ditutup
  self.skipWaiting();
});

// ------------------------------------------
// ACTIVATE — hapus cache lama + sisa Monetag
// ------------------------------------------
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    // 1. Hapus cache lama
    const keys = await caches.keys();
    await Promise.all(
      keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
    );

    // 2. Bersihkan sisa push subscription Monetag (kalau ada)
    try {
      if (self.registration && self.registration.pushManager) {
        const sub = await self.registration.pushManager.getSubscription();
        if (sub && sub.endpoint.includes('5gvci.com')) {
          await sub.unsubscribe();
        }
      }
    } catch (e) { /* abaikan */ }

    // 3. Langsung ambil alih semua tab
    await self.clients.claim();
  })());
});

// ------------------------------------------
// FETCH — bypass CDN eksternal, network-first HTML
// ------------------------------------------
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  // Bypass SW untuk CDN eksternal (Adcash, FontAwesome, Google Fonts, ImageKit, Monetag legacy)
  if (
    url.hostname.includes('acscdn.com') ||
    url.hostname.includes('cdnjs.cloudflare.com') ||
    url.hostname.includes('fonts.googleapis.com') ||
    url.hostname.includes('fonts.gstatic.com') ||
    url.hostname.includes('ik.imagekit.io') ||
    url.hostname.includes('5gvci.com')
  ) {
    return;
  }

  // Skip non-GET
  if (event.request.method !== 'GET') return;

  // Network-first untuk HTML (biar selalu fresh)
  if (event.request.headers.get('accept')?.includes('text/html')) {
    event.respondWith(
      fetch(event.request)
        .then((res) => {
          if (res && res.status === 200) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(event.request, clone));
          }
          return res;
        })
        .catch(() => caches.match(event.request).then((c) => c || caches.match('/')))
    );
    return;
  }

  // Cache-first untuk asset lain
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
