// Mode hors ligne de « Le Carnet de Léonie ». Fichier produit par build_sw.py : ne pas modifier à la main.
// Chaque version a son propre cache, rempli d'un coup à l'installation. Une fois installée, la nouvelle
// version prend la main aussitôt ; l'application recharge la page dès qu'elle passe sur un écran sans
// énigme en cours, sans jamais charger un écran de la nouvelle version avec le code de l'ancienne.
const VERSION = 'ceba271eb558';
const CACHE = 'borne-oubliee-' + VERSION;
const FILES = [
 "./",
 "manifest.webmanifest",
 "assets/bd/COUVERTURE.jpg",
 "assets/bd/E-ARCHI.jpg",
 "assets/bd/E-BORNE.jpg",
 "assets/bd/E-BOULANGER.jpg",
 "assets/bd/E-COFFRE.jpg",
 "assets/bd/E-FONTAINE.jpg",
 "assets/bd/E-GARCON.jpg",
 "assets/bd/E-JOGGEUSE.jpg",
 "assets/bd/E-LEONIE.jpg",
 "assets/bd/E-MOSAIQUE.jpg",
 "assets/bd/E-PLAN.jpg",
 "assets/bd/MENU.jpg",
 "assets/bd/P1-C1.jpg",
 "assets/bd/P1-C2.jpg",
 "assets/bd/P1-C3.jpg",
 "assets/bd/P1-C4.jpg",
 "assets/bd/P1-C5.jpg",
 "assets/bd/P2-C1.jpg",
 "assets/bd/P2-C2.jpg",
 "assets/bd/P2-C3.jpg",
 "assets/bd/P2-C4.jpg",
 "assets/bd/P3-C1.jpg",
 "assets/bd/P3-C2.jpg",
 "assets/bd/P3-C3.jpg",
 "assets/bd/P3-C4.jpg",
 "assets/bd/P4-C1.jpg",
 "assets/bd/P4-C2.jpg",
 "assets/bd/P4-C3.jpg",
 "assets/bd/P4-C4.jpg",
 "assets/bd/P5-C1.jpg",
 "assets/bd/P5-C2.jpg",
 "assets/bd/P5-C3.jpg",
 "assets/bd/P5-C4.jpg",
 "assets/bd/P5-C5.jpg",
 "assets/bd/P6-C1.jpg",
 "assets/bd/P6-C2.jpg",
 "assets/bd/P6-C3.jpg",
 "assets/bd/P6-C4.jpg",
 "assets/bd/P6-C5.jpg",
 "assets/bd/P7-C1.jpg",
 "assets/bd/P7-C2.jpg",
 "assets/bd/P7-C3.jpg",
 "assets/bd/P7-C4.jpg",
 "assets/bd/P7-C5.jpg",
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
 "js/screens/menu.js",
 "js/screens/planche-3.js",
 "js/screens/provisoire.js",
 "js/screens/puzzle.js",
 "js/screens/statique.js",
 "screens/carnet.html",
 "screens/etape-1.html",
 "screens/etape-2.html",
 "screens/etape-3.html",
 "screens/etape-4.html",
 "screens/menu.html",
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
  event.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('borne-oubliee-') && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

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
