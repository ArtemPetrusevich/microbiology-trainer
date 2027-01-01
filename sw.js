// AuStudy: офлайн-кэш платформы.
// HTML-страницы всегда берём из сети: кэш остаётся только офлайн-страховкой,
// чтобы браузер никогда не показывал устаревшую или обрезанную копию страницы.
// Прочие ресурсы (иконки, манифест) — cache-first.
const CACHE = 'austudy-v79';
const ASSETS = [
  './index.html',
  './microbiology.html',
  './micro_app.js',
  './obgyn.html',
  './immunology.html',
  './obgyn_app.js',
  './immunology_app.js',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
  './assets/obgyn/fig_1_1.jpg',
  './assets/obgyn/fig_1_2.jpg',
  './assets/obgyn/fig_1_3.jpg',
  './assets/obgyn/fig_1_5.jpg',
  './assets/obgyn/fig_1_7.jpg',
  './assets/obgyn/fig_1_10.jpg',
  './assets/obgyn/fig_2_1.jpg',
  './assets/obgyn/fig_2_3.jpg',
  './assets/obgyn/fig_2_4.jpg',
  './assets/obgyn/fig_2_7.jpg',
  './assets/obgyn/fig_2_8.jpg',
  './assets/obgyn/fig_3_3.jpg',
  './assets/obgyn/fig_3_4.jpg',
  './assets/obgyn/fig_4_6.jpg',
  './assets/obgyn/fig_4_8.jpg',
  './assets/obgyn/fig_4_15.jpg',
  './assets/obgyn/fig_4_17.jpg',
  './assets/obgyn/fig_5_1.jpg',
  './assets/obgyn/fig_5_2.jpg',
  './assets/obgyn/fig_30_1.jpg',
  './assets/micro/wall_gram.jpg',
  './assets/micro/pg_layer.jpg',
  './assets/micro/wall_gp.jpg',
  './assets/micro/wall_gn.jpg',
  './assets/micro/acid_wall.jpg',
  './assets/micro/abx_target.jpg',
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  const isPage = e.request.mode === 'navigate' || /\.html?$/.test(url.pathname);
  if (isPage) {
    e.respondWith(
      fetch(e.request).then(resp => {
        if (resp && resp.ok) {
          const copy = resp.clone();
          caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {});
        }
        return resp;
      }).catch(() => caches.match(e.request).then(hit => hit || caches.match('./index.html')))
    );
    return;
  }
  e.respondWith(
    caches.match(e.request).then(hit => hit || fetch(e.request).then(resp => {
      const copy = resp.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {});
      return resp;
    }).catch(() => caches.match('./index.html')))
  );
});
