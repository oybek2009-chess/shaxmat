// GM CHESS — offline ishlash uchun service worker
// Yengil o'rnatish: faqat ilova qobig'i oldindan saqlanadi.
// Stockfish (1.8 MB), onlayn kutubxona va BEK rasmlari birinchi ishlatilganda keshga tushadi.
// VERSION har joylashda (tools/deploy.ps1) avtomatik yangilanadi.
const VERSION = 'gm-2612060201';
const SHELL = [
  './', 'index.html', 'style.css', 'manifest.webmanifest',
  'js/i18n.js', 'js/pieces.js', 'js/pieces3d.js', 'js/icons.js', 'js/chess.js', 'js/board.js', 'js/coach.js', 'js/store.js',
  'js/app.js', 'js/extra.js', 'js/social.js', 'js/bek.js', 'js/news.js',
  'data/openings.js', 'data/openings2.js', 'data/games.js', 'data/puzzles.js', 'data/puzzles_gen.js', 'data/uz_players.js',
  'icons/icon.svg', 'icons/icon-192.png',
];

self.addEventListener('install', (e) => {
  // brauzer keshini chetlab o'tib, serverdan yangi nusxani olamiz
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.includes('/api/')) return;
  // Avval tarmoq — har doim serverdan tekshirib (brauzerning 10 daqiqalik keshisiz), bo'lmasa offline kesh
  const req = e.request.mode === 'navigate' ? new Request(url.href, { cache: 'no-cache', credentials: 'same-origin' }) : new Request(e.request, { cache: 'no-cache' });
  e.respondWith(
    fetch(req).then((r) => {
      if (r.ok) { const copy = r.clone(); caches.open(VERSION).then((c) => c.put(e.request, copy)); }
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match('index.html')))
  );
});
