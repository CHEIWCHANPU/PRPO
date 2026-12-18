/* Service worker ของเว็บแอปจัดซื้อ — ทำให้ติดตั้งเป็นแอปได้ และเปิดหน้าได้แม้เน็ตหลุดชั่วคราว
   หลัก: ดึงจากเน็ตก่อนเสมอ (ได้เวอร์ชันล่าสุดทุกครั้ง) ถ้าเน็ตหลุดค่อยใช้ฉบับที่เก็บไว้
   ไม่แตะการเรียกข้อมูลจาก Google Apps Script (ต่างโดเมน) */
const CACHE = 'ccip-shell-v1';
self.addEventListener('install', e => { self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (/\.apk$/i.test(url.pathname)) return;
  e.respondWith(
    fetch(req).then(res => {
      if (res && res.ok && (req.mode === 'navigate' || /\.(html|webmanifest|png|js)$/i.test(url.pathname))) {
        const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
      }
      return res;
    }).catch(() => caches.match(req).then(r => r || (req.mode === 'navigate' ? caches.match(self.registration.scope) : undefined)).then(r => r || Response.error()))
  );
});
