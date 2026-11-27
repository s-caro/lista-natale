/**
 * sw.js — service worker: makes the site installable and readable offline.
 *  - The app shell (HTML, CSS, JS, fonts, icons) is cached at install.
 *  - GET /api/... (lists, session): network first, last copy when offline.
 *  - Saving needs the network: offline writes get a clear "offline" answer.
 * Bump VERSION after changing files so phones download the new version.
 */
const VERSION = 'v5';
const SHELL = `shell-${VERSION}`;
const DATA = 'data-v1';
const FILES = [
  './', 'index.html', 'css/style.css', 'config.js', 'manifest.webmanifest',
  'js/app.js', 'js/api.js', 'js/texts.js', 'js/util.js', 'js/avatar.js', 'js/characters.js', 'js/music.js', 'js/hero.js', 'js/icons.js', 'js/sheet.js', 'js/image.js',
  'fonts/fredoka.woff2', 'fonts/mountains-of-christmas-700.woff2', 'icons/icon.svg', 'icons/icon-192.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(SHELL).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== SHELL && k !== DATA).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

const offline = () => new Response(JSON.stringify({ error: 'offline' }), { status: 503, headers: { 'Content-Type': 'application/json' } });

self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  if (url.pathname.startsWith('/api/')) {
    if (req.method !== 'GET') { e.respondWith(fetch(req).catch(offline)); return; }
    if (url.pathname.startsWith('/api/unfurl')) return;
    e.respondWith(
      fetch(req).then((res) => {
        if (res.ok) { const copy = res.clone(); caches.open(DATA).then((c) => c.put(req, copy)); }
        return res;
      }).catch(async () => (await caches.match(req)) || offline())
    );
    return;
  }

  // static files: cache first, then network (and keep avatars/images we have seen)
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req).then((res) => {
      if (res.ok && req.method === 'GET') { const copy = res.clone(); caches.open(SHELL).then((c) => c.put(req, copy)); }
      return res;
    }).catch(() => (req.mode === 'navigate' ? caches.match('index.html') : Response.error())))
  );
});
