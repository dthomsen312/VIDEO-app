// Keeps Dead sector working offline. Serves the saved copy at once and
// refreshes it in the background, so an update shows on the next launch.
const CACHE = 'dead-sector-v1';
const SHELL = ['./', './index.html', './engine.js', './manifest.webmanifest', './archivo-latin.woff2',
  './apple-touch-icon.png', './icon-192.png', './icon-512.png', './favicon-32.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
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
    const key = req.mode === 'navigate' ? './' : req;
    const hit = await c.match(key, { ignoreSearch: true });
    const fresh = fetch(req).then((r) => { if (r.ok) c.put(key, r.clone()); return r; }).catch(() => hit);
    if (hit) { try { e.waitUntil(fresh); } catch (err) {} return hit; }
    return fresh;
  }));
});
