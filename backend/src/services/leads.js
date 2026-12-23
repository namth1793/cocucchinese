/**
 * Báo khách mới cho quản trị: chuông trong trang quản trị (hỏi GET /api/leads/new) và thông báo đẩy về
 * điện thoại / máy tính (Web Push, kể cả khi đã đóng web).
 * Khách mới = đăng ký tư vấn, đơn tìm gia sư, đơn mua khoá học (đơn mua chỉ quản trị chính thấy).
 */
const webpush = require('web-push');
const db = require('../db');
const access = require('../utils/access');
const store = require('./attendanceStore');

const KINDS = {
  consultation: { collection: 'consultations', status: 'new', label: 'Đăng ký tư vấn', url: '/admin/consultations', about: (x) => x.interest },
  tutoring: { collection: 'tutorRequests', status: 'new', label: 'Tìm gia sư', url: '/admin/tutoring', about: (x) => x.subject },
  order: { collection: 'orders', status: 'pending', label: 'Đăng ký mua khoá học', url: '/admin/students', about: (x) => x.code, mainOnly: true }
};
const RECENT_MS = 7 * 24 * 60 * 60 * 1000; // khách cũ hơn chỉ xem trong danh sách, không kêu nữa
const canSee = (user, kind) => user.role === 'admin' || (!KINDS[kind].mainOnly && user.perms.includes('consultations'));

const view = (kind, x) => ({
  id: x.id, kind, label: KINDS[kind].label, url: KINDS[kind].url,
  name: x.name, phone: x.phone, about: KINDS[kind].about(x) || '', createdAt: x.createdAt
});

/** user: { role, perms } như req.user. */
async function listNew(user) {
  const since = new Date(Date.now() - RECENT_MS).toISOString();
  const lists = await Promise.all(Object.keys(KINDS).filter((k) => canSee(user, k)).map(async (k) => (
    (await db.findWhere(KINDS[k].collection, (x) => x.status === KINDS[k].status && x.createdAt > since)).map((x) => view(k, x))
  )));
  return lists.flat().sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 50);
}

// ---------- Thông báo đẩy ----------
/** Khoá VAPID tự tạo 1 lần rồi giữ trong DB (đổi khoá thì mọi thiết bị phải bật lại), không cần cài biến môi trường. */
let keysPromise = null;
function vapidKeys() {
  keysPromise = keysPromise || (async () => {
    const doc = await db.find('settings', 'webPush');
    if (doc) return doc.value;
    const value = webpush.generateVAPIDKeys();
    await db.insert('settings', { id: 'webPush', value });
    return value;
  })().catch((e) => { keysPromise = null; throw e; });
  return keysPromise;
}

// Máy chủ sẽ gọi tới địa chỉ này nên chỉ nhận dịch vụ đẩy của các trình duyệt.
const PUSH_HOSTS = /(^|\.)(fcm\.googleapis\.com|push\.apple\.com|push\.services\.mozilla\.com|notify\.windows\.com)$/;
function cleanSubscription(body) {
  const { endpoint, keys } = body || {};
  let url;
  try { url = new URL(endpoint); } catch (e) { return null; }
  if (url.protocol !== 'https:' || url.port || !PUSH_HOSTS.test(url.hostname) || endpoint.length > 1000) return null;
  const ok = (v) => typeof v === 'string' && /^[\w-]{10,200}=*$/.test(v);
  return keys && ok(keys.p256dh) && ok(keys.auth) ? { endpoint, keys: { p256dh: keys.p256dh, auth: keys.auth } } : null;
}

const byEndpoint = (endpoint) => db.findWhere('pushSubscriptions', (s) => s.endpoint === endpoint);

async function subscribe(userId, body) {
  const sub = cleanSubscription(body);
  if (!sub) return false;
  const [old] = await byEndpoint(sub.endpoint);
  if (old) await db.update('pushSubscriptions', old.id, { ...sub, userId });
  else await db.insert('pushSubscriptions', { ...sub, userId });
  return true;
}

async function unsubscribe(endpoint) {
  for (const s of await byEndpoint(endpoint)) await db.remove('pushSubscriptions', s.id);
}

/** Gửi 1 thông báo tới các thiết bị; thiết bị đã gỡ (404/410) thì xoá luôn. Trả về số máy nhận được. */
async function send(subs, payload) {
  const { publicKey, privateKey } = await vapidKeys();
  const results = await Promise.all(subs.map(async (s) => {
    try {
      await webpush.sendNotification({ endpoint: s.endpoint, keys: s.keys }, JSON.stringify(payload), {
        vapidDetails: { subject: 'https://hsk360.com.vn', publicKey, privateKey }, TTL: 24 * 3600, urgency: 'high', timeout: 15000
      });
      return true;
    } catch (e) {
      if (e.statusCode === 404 || e.statusCode === 410) await db.remove('pushSubscriptions', s.id);
      else console.error('[khách mới] gửi thông báo lỗi:', e.statusCode || '', e.message);
      return false;
    }
  }));
  return results.filter(Boolean).length;
}

async function pushLead(kind, item) {
  const subs = await db.all('pushSubscriptions');
  if (!subs.length) return;
  // Người đã bị gỡ quyền hoặc khoá tài khoản thì không nhận nữa.
  const targets = [];
  for (const s of subs) {
    const user = await db.find('users', s.userId);
    if (user && !['locked', 'pending'].includes(user.status) && canSee({ role: access.effectiveRole(user), perms: access.adminPerms(user) }, kind)) targets.push(s);
  }
  const lead = view(kind, item);
  await send(targets, { title: `Khách mới: ${lead.name}`, body: [lead.label, lead.about].filter(Boolean).join(': '), url: lead.url, tag: lead.id });
}

/** Gọi ngay sau khi lưu khách; chạy nền, lỗi không ảnh hưởng tới khách. */
function announce(kind, item) {
  pushLead(kind, item).catch((e) => console.error('[khách mới]', e.message));
  store.absorb().catch((e) => console.error('[điểm danh] thêm khách mới lỗi:', e.message));
}

const test = async (userId, endpoint) => send(
  (await byEndpoint(endpoint)).filter((s) => s.userId === userId),
  { title: 'HSK 360: thông báo đã bật', body: 'Có khách mới, máy này sẽ nhận được thông báo như thế này.', url: '/admin', tag: 'test' }
);

module.exports = { listNew, announce, subscribe, unsubscribe, test, publicKey: async () => (await vapidKeys()).publicKey };
