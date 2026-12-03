// GM CHESS — offline ishlash uchun service worker
// Yengil o'rnatish: faqat ilova qobig'i oldindan saqlanadi.
// Stockfish (1.8 MB), onlayn kutubxona va BEK rasmlari birinchi ishlatilganda keshga tushadi.
const VERSION = 'gm-v4';
const SHELL = [
  './', 'index.html', 'style.css', 'manifest.webmanifest',
  'js/pieces.js', 'js/pieces3d.js', 'js/icons.js', 'js/chess.js', 'js/board.js', 'js/coach.js', 'js/store.js',
  'js/app.js', 'js/extra.js', 'js/social.js', 'js/bek.js', 'js/news.js',
  'data/openings.js', 'data/openings2.js', 'data/games.js', 'data/puzzles.js', 'data/puzzles_gen.js', 'data/uz_players.js',
  'icons/icon.svg', 'icons/icon-192.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.includes('/api/')) return;
  // Avval tarmoq (yangilanishlar uchun), bo'lmasa kesh
  e.respondWith(
    fetch(e.request).then((r) => {
      if (r.ok) { const copy = r.clone(); caches.open(VERSION).then((c) => c.put(e.request, copy)); }
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match('index.html')))
  );
});
