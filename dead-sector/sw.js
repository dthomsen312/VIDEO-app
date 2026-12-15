// Keeps Dead sector working offline without re-downloading itself: every file
// is served from the phone's cache. A new version arrives only when this file
// changes (the browser compares it, a couple of kilobytes, when the app opens).
const CACHE = 'dead-sector-v2';
const SHELL = ['./', './index.html', './engine.js', './mp4.js', './manifest.webmanifest', './archivo-latin.woff2',
  './apple-touch-icon.png', './icon-192.png', './icon-512.png', './favicon-32.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(caches.open(CACHE).then(async (c) => {
    const hit = await c.match(req.mode === 'navigate' ? './' : req, { ignoreSearch: true });
    if (hit) return hit;
    const r = await fetch(req);
    if (r.ok && req.mode !== 'navigate') c.put(req, r.clone());
    return r;
  }));
});
