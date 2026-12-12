// 9c3ad630f6 et __FILES__ sont remplacés à la compilation.
const CACHE = 'payface-9c3ad630f6';
const FILES = ["./app.css","./app.js","./apple-touch-icon.png","./face-api.js","./face_landmark_68_tiny_model-weights_manifest.json","./face_landmark_68_tiny_model.bin","./face_recognition_model-weights_manifest.json","./face_recognition_model.bin","./icon-192.png","./icon-512.png","./icon-maskable-512.png","./index.html","./inter-400.woff","./inter-600.woff","./inter-700.woff","./jsqr.js","./manifest.webmanifest","./qrcode.js","./splash-1284x2778.png","./tiny_face_detector_model-weights_manifest.json","./tiny_face_detector_model.bin"];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith('payface-') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('message', (e) => { if (e.data === 'skip-waiting') self.skipWaiting(); });
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async (cache) => {
    const hit = await cache.match(e.request.mode === 'navigate' ? './index.html' : e.request, { ignoreSearch: true });
    return hit || fetch(e.request);
  }));
});

// Notifications : affichées par l'application ouverte (showNotification) ou reçues du serveur (Web Push) application fermée.
self.addEventListener('push', (e) => {
  const d = (() => { try { return e.data.json(); } catch { return {}; } })();
  e.waitUntil(self.registration.showNotification(d.title || 'PayFace', { body: d.body || '', tag: d.tag, icon: './icon-192.png', badge: './icon-192.png' }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then((cs) => (cs.length ? cs[0].focus() : self.clients.openWindow('./'))));
});
