// 03d85f431c et __FILES__ sont remplacés à la compilation.
const CACHE = 'payface-03d85f431c';
const FILES = ["./app.css","./app.js","./apple-touch-icon.png","./face-api.js","./face_landmark_68_tiny_model-weights_manifest.json","./face_landmark_68_tiny_model.bin","./face_recognition_model-weights_manifest.json","./face_recognition_model.bin","./icon-192.png","./icon-512.png","./icon-maskable-512.png","./index.html","./inter-400.woff","./inter-600.woff","./inter-700.woff","./jsqr.js","./manifest.webmanifest","./qrcode.js","./splash-1284x2778.png","./tiny_face_detector_model-weights_manifest.json","./tiny_face_detector_model.bin","./version.json"];

self.addEventListener('install', (e) => {
  self.skipWaiting(); // la nouvelle version prend la main tout de suite, sans attendre la fermeture de l'application
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.filter((f) => !f.endsWith('version.json')).map((f) => new Request(f, { cache: 'reload' })))));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith('payface-') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('message', (e) => { if (e.data === 'skip-waiting') self.skipWaiting(); });
// Le code de l'application (page, scripts, styles) est toujours demandé au réseau d'abord : une mise à jour est vue dès l'ouverture,
// sans vider aucun cache. Le cache ne sert qu'hors connexion (et pour les polices, icônes et modèles du visage).
const FRESH = /(^|\/)(index\.html|app\.js|app\.css|config\.js|manifest\.webmanifest)$/;
async function networkFirst(req, key) {
  const cache = await caches.open(CACHE);
  try {
    const ctl = new AbortController(); const timer = setTimeout(() => ctl.abort(), 6000);
    const res = await fetch(new Request(req, { cache: 'no-cache' }), { signal: ctl.signal }); clearTimeout(timer);
    if (res.ok) cache.put(key, res.clone());
    return res;
  } catch (err) {
    const hit = await cache.match(key, { ignoreSearch: true }); if (hit) return hit; throw err;
  }
}
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.endsWith('/version.json')) return;
  if (e.request.mode === 'navigate') return void e.respondWith(networkFirst(e.request, './index.html'));
  if (FRESH.test(url.pathname)) return void e.respondWith(networkFirst(e.request, e.request));
  e.respondWith(caches.open(CACHE).then(async (cache) => (await cache.match(e.request, { ignoreSearch: true })) || fetch(e.request)));
});

// Notifications : affichées par l'application ouverte (showNotification) ou reçues du serveur (Web Push) application fermée.
self.addEventListener('push', (e) => {
  const d = (() => { try { return e.data.json(); } catch { return {}; } })();
  e.waitUntil(self.registration.showNotification(d.title || 'PayFace', { body: d.body || '', tag: d.tag, icon: './icon-192.png', badge: './icon-192.png', ...(d.call ? { requireInteraction: true, renotify: true, vibrate: [500, 250, 500, 250, 500] } : {}) }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then((cs) => (cs.length ? cs[0].focus() : self.clients.openWindow('./'))));
});
