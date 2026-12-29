/* Offline support. Bump VERSION with each release so phones pick up the new files. */
const VERSION = 'wt-11';
const FILES = ['./', 'index.html', 'styles.css', 'figures.js', 'engine.js', 'board.js', 'app.js', 'data/program.json', 'data/pain.json', 'manifest.webmanifest', 'fonts/lilita.woff2', 'fonts/figtree.woff2', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('wt-') && x !== VERSION).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => { if (e.request.method === 'GET' && new URL(e.request.url).origin === location.origin) e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request))); });
