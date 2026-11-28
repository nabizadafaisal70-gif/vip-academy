/* سرویس‌ورکر سبک: پوسته‌ی برنامه را ذخیره می‌کند تا آفلاین هم باز شود. مسیرها نسبی‌اند تا روی هر زیرمسیرِ دامنه کار کنند. */
const CACHE = 'nabizada365-v601';
const CORE = ['./', './index.html', './manifest.webmanifest', './assets/app-icon-180.png', './assets/app-icon-1024.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((c) =>
      Promise.all(CORE.map((u) => fetch(u, { cache: 'reload' }).then((r) => { if (r.ok) return c.put(u, r); }).catch(() => {})))
    ).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  event.respondWith(
    caches.open(CACHE).then((c) =>
      c.match(req).then((cached) => {
        const net = fetch(req).then((res) => { if (res && res.ok) c.put(req, res.clone()); return res; }).catch(() => cached);
        return cached || net;
      })
    )
  );
});
