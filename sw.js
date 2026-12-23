// Keeps a full copy of the app on the phone so it opens offline.
// Change VERSION whenever any file changes, or phones keep the old copy.
const VERSION = 'my-day-1';
const FILES = ['./', 'app.css', 'fonts.css', 'art.js', 'app.js', 'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png', 'fonts/rounded-500.woff2', 'fonts/rounded-700.woff2', 'fonts/rounded-800.woff2', 'fonts/thai-500.woff2', 'fonts/thai-700.woff2'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('my-day-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { if (e.request.method === 'GET' && new URL(e.request.url).origin === location.origin) e.respondWith(caches.open(VERSION).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request))); });
