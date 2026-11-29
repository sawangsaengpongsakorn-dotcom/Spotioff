const CACHE_NAME = 'spotioff-v3';
const ASSETS = ['./', './index.html', './manifest.json', './icon.jpg'];

self.addEventListener('install', (e) => {
  // เก็บทีละไฟล์ ถ้าไฟล์ไหนไม่มี (เช่น icon.jpg) ก็ไม่ทำให้การติดตั้งล้มทั้งหมด
  e.waitUntil(
    caches.open(CACHE_NAME).then((c) =>
      Promise.all(ASSETS.map((a) => c.add(a).catch(() => {})))
    )
  );
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  // ไม่แตะคำขอแบบ Range (เสียง/วิดีโอ) ให้เบราว์เซอร์จัดการเอง
  if (req.headers.has('range')) return;

  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok && new URL(req.url).origin === self.location.origin) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req))
  );
});
