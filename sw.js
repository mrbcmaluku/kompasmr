/* KOMPAS MR — service worker: aset statis cache-dulu + segarkan di latar.
   Permintaan ke Google Apps Script (data) TIDAK PERNAH di-cache. VERSI dinaikkan otomatis oleh tools/build.js. */
const VERSI = 'kompasmr-2.1.0-375f6ebe';
const ASET = ['./', './index.html', './verifikasi.html', './css/style.css', './js/config.js', './js/shared.js', './js/ai-setup.js', './js/app.js',
  './manifest.json', './img/icon-192.png', './img/icon-512.png', './img/favicon.png', './img/logo-bc.png', './img/logo-kemenkeu.png', './img/kira.webp', './img/kira-avatar.webp'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSI).then(c => c.addAll(ASET.map(u => new Request(u, { cache: 'reload' })))).catch(() => { }));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSI).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET') return;                                        // POST ke GAS lewat langsung
  if (/script\.google(usercontent)?\.com$/.test(url.hostname)) return;     // data selalu dari server
  if (url.origin !== location.origin) return;                              // font Google: biarkan peramban
  if (req.mode === 'navigate') {                                           // halaman: jaringan dulu, cadangan cache saat offline
    e.respondWith(fetch(req).then(r => { const c = r.clone(); caches.open(VERSI).then(x => x.put(req, c)); return r; })
      .catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('./index.html'))));
    return;
  }
  // Aset ber-?v= cocok persis (rilis baru = URL baru = langsung segar); saat offline, versi apa pun yang ada dipakai.
  e.respondWith(caches.match(req).then(hit => {
    const jaringan = fetch(req).then(r => { if (r.ok) { const c = r.clone(); caches.open(VERSI).then(x => x.put(req, c)); } return r; })
      .catch(() => hit || caches.match(req, { ignoreSearch: true }));
    return hit || jaringan;
  }));
});
