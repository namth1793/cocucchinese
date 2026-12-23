import api from '../api/client';

/**
 * Thông báo đẩy "Khách mới" cho máy của quản trị (service worker public/sw.js, máy chủ services/leads.js).
 * iPhone chỉ cho nhận khi web đã được thêm vào Màn hình chính và mở từ biểu tượng đó.
 */
const isIos = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const isInstalled = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const supported = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;

async function current() {
  if (!supported()) return null;
  const reg = await navigator.serviceWorker.getRegistration('/');
  return reg ? reg.pushManager.getSubscription() : null;
}

/** 'on' | 'off' | 'blocked' (đã chặn thông báo) | 'ios' (cần thêm vào Màn hình chính) | 'none' (không hỗ trợ). */
export async function pushState() {
  if (isIos() && !isInstalled()) return 'ios';
  if (!supported()) return 'none';
  if (Notification.permission === 'denied') return 'blocked';
  return (await current()) ? 'on' : 'off';
}

const keyBytes = (key) => Uint8Array.from(atob(key.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

/** Bật rồi gửi thử 1 thông báo. Trả về trạng thái mới; ném lỗi nếu không bật được. */
export async function enablePush() {
  if ((await Notification.requestPermission()) !== 'granted') return pushState();
  await navigator.serviceWorker.register('/sw.js');
  const reg = await navigator.serviceWorker.ready;
  const { data } = await api.get('/leads/push');
  const sub = (await reg.pushManager.getSubscription())
    || (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(data.publicKey) }));
  try {
    await api.post('/leads/push', sub.toJSON());
  } catch (e) {
    await sub.unsubscribe();
    throw e;
  }
  await api.post('/leads/push/test', { endpoint: sub.endpoint });
  return 'on';
}

/** Tắt trên máy này. Gọi cả lúc đăng xuất để máy dùng chung không nhận tên khách nữa. */
export async function disablePush() {
  const sub = await current();
  if (!sub) return;
  await api.post('/leads/push/off', { endpoint: sub.endpoint }).catch(() => {});
  await sub.unsubscribe();
}
