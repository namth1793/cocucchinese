/* Service worker chỉ để nhận thông báo "Khách mới" của quản trị (utils/leadPush.js).
 * Không lưu đệm, không can thiệp tải trang. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data.json(); } catch (err) { /* thông báo rỗng */ }
  e.waitUntil(self.registration.showNotification(d.title || 'HSK 360: có khách mới', {
    body: d.body || '', tag: d.tag, icon: '/logo.png', badge: '/logo.png', lang: 'vi',
    requireInteraction: true, vibrate: [300, 120, 300, 120, 500], data: { url: d.url || '/admin' }
  }));
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = new URL(e.notification.data.url, self.location.origin).href;
  e.waitUntil(self.clients.openWindow(url));
});
