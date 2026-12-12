// Offline-Speicher für die Web-Version. Bei jeder Änderung an index.html, assets/, manifest.json oder icons/
// VERSION hier und in assets/app.js gleich hochzählen.
const VERSION = 'v1';
const CACHE = 'umbenenner-' + VERSION;
const FILES = ['./', 'index.html', 'manifest.json', 'assets/style.css', 'assets/rules.js', 'assets/i18n.js', 'assets/app.js',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'];

self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('umbenenner-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request)));
});
