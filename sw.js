// Life's offline helper (iPhone app only; the Mac opens Life from its own files).
// Keeps a copy of the app's own files so Life opens with no signal. It never stores or sends your entries:
// those stay in the phone's storage for this app. Opens the saved copy at once, then quietly fetches any
// newer version for next time, so a change shows the second time you open Life.
const CACHE = 'life-app';
const FILES = ['./', 'index.html', 'styles.css', 'faith.js', 'art.js', 'app.js', 'icon.svg', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  const fresh = fetch(req).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  });
  e.waitUntil(fresh.then(() => {}, () => {}));
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(hit => hit || fresh));
});
