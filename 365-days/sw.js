/* سرویس‌ورکر: پوسته‌ی برنامه را ذخیره می‌کند (آفلاین)، اعلان‌های push را نمایش می‌دهد و کلیک روی اعلان را به روز مربوطه می‌برد. مسیرها نسبی‌اند تا روی هر زیرمسیرِ دامنه کار کنند. */
const CACHE = 'nabizada365-v605';
const CORE = ['./', './index.html', './manifest.webmanifest', './assets/app-icon-180.png', './assets/app-icon-1024.png', './assets/app-icon-192.png', './assets/app-icon-512.png', './assets/app-icon-maskable-blue-512.png', './assets/font-vazirmatn-vf.woff2', './assets/font-amiri-regular.woff2', './assets/font-amiri-bold.woff2', './assets/font-amiri-quran-regular.woff2'];
const ICON = './assets/app-icon-180.png';
const DEFAULT_TITLE = '۳۶۵ روز با پیامبر ﷺ';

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
  /* صفحه‌ها (navigate) با هر ?day=N یا پارامتر دیگر، یک نسخهٔ ذخیره‌شده دارند و آفلاین هم باز می‌شوند */
  const nav = req.mode === 'navigate';
  event.respondWith(
    caches.open(CACHE).then((c) =>
      (nav ? c.match(req, { ignoreSearch: true }) : c.match(req)).then((cached) => {
        const net = fetch(req).then((res) => {
          if (res && res.ok) { const u = new URL(req.url); u.search = ''; c.put(nav ? u.href : req, res.clone()); }
          return res;
        }).catch(() => cached || (nav ? c.match('./index.html') : undefined));
        return cached || net;
      })
    )
  );
});

/* پیام push: JSON با فیلدهای title، body، tag و url (مثلاً .../365-days/?day=N). اگر داده خراب باشد، پیام پیش‌فرض نمایش داده می‌شود. */
self.addEventListener('push', (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch (err) {
    data = { body: event.data ? event.data.text() : '' };
  }
  const title = data.title || DEFAULT_TITLE;
  const options = {
    body: data.body || '',
    icon: ICON,
    badge: ICON,
    tag: data.tag || 'nabizada-daily',
    lang: 'fa',
    dir: 'rtl',
    data: { url: data.url || self.registration.scope }
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

/* کلیک روی اعلان: اگر برنامه باز است همان پنجره را فعال و روز را داخل برنامه باز می‌کند؛ وگرنه برنامه را با همان آدرس روز باز می‌کند. */
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const raw = (event.notification.data && event.notification.data.url) || self.registration.scope;
  const target = new URL(raw, self.registration.scope).href;
  event.waitUntil((async () => {
    const list = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const client of list) {
      if (client.url.startsWith(self.registration.scope) && 'focus' in client) {
        await client.focus();
        client.postMessage({ type: 'open-day', url: target });
        return;
      }
    }
    if (self.clients.openWindow) return self.clients.openWindow(target);
  })());
});
