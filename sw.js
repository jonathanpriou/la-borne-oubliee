// Mode hors ligne de « Le Carnet de Léonie ». Fichier produit par build_sw.py : ne pas modifier à la main.
// Chaque version a son propre cache, rempli d'un coup à l'installation : le jeu ne mélange jamais
// des fichiers de deux versions. La nouvelle version attend que l'application lui dise de prendre
// la main (jamais au milieu d'une énigme), puis l'ancienne est supprimée.
const VERSION = '87df313c158a';
const CACHE = 'borne-oubliee-' + VERSION;
const FILES = [
 "./",
 "manifest.webmanifest",
 "assets/fonts/im-fell-english-latin-400-italic.woff2",
 "assets/fonts/im-fell-english-latin-400-normal.woff2",
 "assets/fonts/im-fell-english-sc-latin-400-normal.woff2",
 "assets/fonts/josefin-sans-latin-600-normal.woff2",
 "assets/fonts/josefin-sans-latin-700-normal.woff2",
 "assets/fonts/kalam-latin-400-normal.woff2",
 "assets/fonts/kalam-latin-700-normal.woff2",
 "assets/fonts/libre-baskerville-latin-400-italic.woff2",
 "assets/fonts/libre-baskerville-latin-400-normal.woff2",
 "assets/fonts/libre-baskerville-latin-700-normal.woff2",
 "assets/fonts/patrick-hand-sc-latin-400-normal.woff2",
 "assets/fonts/special-elite-latin-400-normal.woff2",
 "assets/tex/leather.jpg",
 "assets/tex/parchment.jpg",
 "assets/tex/report.jpg",
 "css/app.css",
 "icons/apple-touch-icon.png",
 "icons/icon-192.png",
 "icons/icon-512.png",
 "icons/icon-maskable-512.png",
 "icons/icon.svg",
 "js/app.js",
 "js/dc-lite.js",
 "js/state.js",
 "js/puzzles/etape-1.js",
 "js/puzzles/etape-2.js",
 "js/puzzles/etape-3.js",
 "js/puzzles/etape-4.js",
 "js/screens/carnet.js",
 "js/screens/planche-3.js",
 "js/screens/provisoire.js",
 "js/screens/puzzle.js",
 "js/screens/statique.js",
 "js/screens/titre.js",
 "screens/carnet.html",
 "screens/etape-1.html",
 "screens/etape-2.html",
 "screens/etape-3.html",
 "screens/etape-4.html",
 "screens/planche-1.html",
 "screens/planche-2.html",
 "screens/planche-3.html",
 "screens/planche-4.html",
 "screens/planche-5.html",
 "screens/planche-6.html",
 "screens/planche-7.html",
 "screens/sauvegarde-1.html",
 "screens/titre.html",
 "index.html"
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('borne-oubliee-') && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => { if (event.data === 'activer') self.skipWaiting(); });

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(req, { ignoreSearch: true });
    if (hit) return hit;
    if (req.mode === 'navigate') { const page = await cache.match('./'); if (page) return page; }
    return fetch(req);
  })());
});
