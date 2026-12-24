// Netz zuerst, Zwischenspeicher als Rückfall: Updates kommen sofort an, offline läuft die letzte Fassung.
const CACHE = 'musicm8-1';
const FILES = ['./', 'css/style.css', 'fonts/rubik.woff2', 'icons/icon.svg', 'icons/icon-180.png', 'icons/icon-512.png', 'manifest.webmanifest', 'js/app.js', 'js/audio.js', 'js/combo.js', 'js/panels.js', 'js/sims.js', 'js/data/ep.js', 'js/data/sq.js', 'js/data/fm.js', 'js/data/together.js'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('musicm8-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./'))));
});
