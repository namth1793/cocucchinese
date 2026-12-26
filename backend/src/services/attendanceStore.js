/**
 * Dữ liệu trang điểm danh trên máy chủ web, thay cho Firebase nằm trong file HTML.
 * settings/attendanceStore.value.mode: 'firebase' (mặc định, như cũ) | 'server'.
 * Toàn bộ dữ liệu là 1 đối tượng appData của ứng dụng, lưu nén ở attendanceData/main kèm số phiên bản. Máy gửi bản dựa
 * trên phiên bản cũ thì bị từ chối và tự gộp lại (utils/attendanceMerge.js), không ghi đè việc của máy khác.
 * Tự sao lưu: mỗi ngày 1 bản, và trước mọi lần lưu làm mất nhiều học viên.
 */
const axios = require('axios');
const zlib = require('zlib');
const db = require('../db');
const queue = require('./attendanceQueue');
const L = require('../utils/attendanceMerge');

const DATA_ID = 'main';
const KEEP_AUTO = 40;
const DAY = 24 * 3600e3;
const pack = (v) => zlib.gzipSync(JSON.stringify(v)).toString('base64');
const unpack = (s) => JSON.parse(zlib.gunzipSync(Buffer.from(s, 'base64')).toString('utf8'));

class StoreError extends Error {
  constructor(message, status = 400) { super(message); this.status = status; }
}

// Mọi lần ghi chạy lần lượt.
let chain = Promise.resolve();
function exclusive(fn) {
  const run = chain.then(fn);
  chain = run.catch(() => {});
  return run;
}

async function config() {
  const doc = await db.find('settings', 'attendanceStore');
  return { mode: 'firebase', ...((doc && doc.value) || {}) };
}
async function saveConfig(value) {
  if (await db.find('settings', 'attendanceStore')) await db.update('settings', 'attendanceStore', { value });
  else await db.insert('settings', { id: 'attendanceStore', value });
}
const isServer = async () => (await config()).mode === 'server';

/** Số liệu để đối chiếu, không chứa thông tin học viên. */
function summary(app) {
  const classes = Object.values(app.classes || {}).filter(Boolean);
  const len = (v) => (Array.isArray(v) ? v.length : 0);
  return {
    students: len(app.globalStudents), consulting: len(app.consultingStudents), tutoring: len(app.tutoringStudents),
    classes: classes.length, inClasses: classes.reduce((n, c) => n + len(c.students), 0),
    attendanceDays: classes.reduce((n, c) => n + Object.keys(c.attendanceRecords || {}).length, 0),
    accounts: len(app.auth && app.auth.accounts)
  };
}
const isAppData = (v) => !!v && typeof v === 'object' && !Array.isArray(v) && !!v.classes && typeof v.classes === 'object';

let cache = null; // { version, app } - trang điểm danh hỏi 4 giây/lần
async function current() {
  if (!cache) {
    const doc = await db.find('attendanceData', DATA_ID);
    if (!doc) throw new StoreError('Chưa có dữ liệu điểm danh trên máy chủ', 404);
    cache = { version: doc.version, app: unpack(doc.data) };
  }
  return cache;
}

async function backup(app, kind) {
  await db.insert('attendanceBackups', { kind, summary: summary(app), data: pack(app) });
  const auto = (await db.all('attendanceBackups')).filter((b) => b.kind === 'auto').sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  for (const b of auto.slice(KEEP_AUTO)) await db.remove('attendanceBackups', b.id);
}

/** Ghi bản mới (đã ở trong exclusive). */
async function write(app) {
  const doc = await db.find('attendanceData', DATA_ID);
  const version = ((doc && doc.version) || 0) + 1;
  const row = { version, data: pack(app) };
  if (doc) await db.update('attendanceData', DATA_ID, row);
  else await db.insert('attendanceData', { id: DATA_ID, ...row });
  cache = { version, app };
  return cache;
}

async function backupIfNeeded(next) {
  const { app } = await current();
  const last = (await db.all('attendanceBackups')).map((b) => b.createdAt).sort().pop() || '';
  const [a, b] = [summary(app), summary(next)];
  const total = (s) => s.students + s.inClasses + s.consulting + s.tutoring + s.attendanceDays;
  const shrink = total(a) - total(b) >= 5 || b.classes < a.classes || b.accounts < a.accounts;
  if (shrink || !last || Date.now() - Date.parse(last) > DAY) await backup(app, 'auto');
}

/** Đưa khách mới và học viên vừa thanh toán vào dữ liệu, không cần ai mở trang điểm danh. */
const absorb = () => exclusive(async () => {
  if (!(await isServer())) return;
  const [orders, leads] = await Promise.all([queue.pending(), queue.pendingLeads()]);
  if (!orders.length && !leads.length) return;
  const app = JSON.parse(JSON.stringify((await current()).app));
  const add = (field, items, fn) => {
    if (!items.length) return;
    if (!Array.isArray(app[field])) app[field] = [];
    items.forEach((it) => fn(app[field], it));
  };
  add('globalStudents', orders, L.addOrder);
  add('consultingStudents', leads.filter((x) => x.kind === 'consultation'), L.addConsultation);
  add('tutoringStudents', leads.filter((x) => x.kind === 'tutoring'), L.addTutoring);
  await write(L.ensureIds(app));
  await queue.markSynced(orders.map((x) => x.id));
  await queue.markLeads(leads);
});

/** Dữ liệu đang có để phần khác của web ĐỌC (không được sửa đối tượng trả về); null khi còn ở Firebase. */
const peek = async () => ((await isServer()) ? (await current()).app : null);

let absorbedAt = 0;
/** Bản mới nhất; null nếu máy hỏi đang có đúng phiên bản đó. */
async function read(since) {
  if (!(await isServer())) throw new StoreError('Trang điểm danh không còn dùng kho này, hãy tải lại trang', 409);
  if (Date.now() - absorbedAt > 15000) {
    absorbedAt = Date.now();
    await absorb().catch((e) => console.error('[điểm danh] thêm khách mới lỗi:', e.message));
  }
  const now = await current();
  return since === now.version ? null : now;
}

/** Trả về { version } khi đã lưu, hoặc { conflict } kèm bản mới nhất nếu máy gửi dựa trên bản cũ. */
const save = (baseVersion, app) => exclusive(async () => {
  if (!(await isServer())) throw new StoreError('Trang điểm danh không còn dùng kho này, hãy tải lại trang', 409);
  if (!isAppData(app)) throw new StoreError('Dữ liệu không hợp lệ');
  const now = await current();
  if (baseVersion !== now.version) return { conflict: now };
  await backupIfNeeded(app);
  return { version: (await write(app)).version };
});

// ---------- Chuyển từ Firebase ----------
function decode(v) {
  if ('stringValue' in v) return v.stringValue;
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return Number(v.doubleValue);
  if ('booleanValue' in v) return v.booleanValue;
  if ('nullValue' in v) return null;
  if ('timestampValue' in v) return v.timestampValue;
  if ('mapValue' in v) return Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, decode(x)]));
  if ('arrayValue' in v) return (v.arrayValue.values || []).map(decode);
  throw new StoreError('Kho cũ có kiểu dữ liệu lạ, chưa chuyển được');
}

/** Đọc kho Firebase ghi trong file HTML, theo đúng cách file đó đọc (đăng nhập ẩn danh). Chỉ đọc, không ghi. */
async function readFirebase(html, metaOnly = false) {
  const grab = (re) => (html.match(re) || [])[1];
  const key = grab(/apiKey["']?\s*:\s*["'`]([\w-]+)["'`]/);
  const project = grab(/projectId["']?\s*:\s*["'`]([a-z0-9-]+)["'`]/);
  const appId = grab(/cloudAppId\s*=\s*["'`]([\w-]+)["'`]/);
  if (!key || !project || !appId) throw new StoreError('Không thấy kho Firebase trong file HTML đang dùng');
  try {
    const auth = await axios.post(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${key}`, { returnSecureToken: true }, { timeout: 20000 });
    const { data } = await axios.get(
      `https://firestore.googleapis.com/v1/projects/${project}/databases/(default)/documents/artifacts/${appId}/users/du_lieu_dung_chung/classData/main_multi`,
      { timeout: 30000, headers: { Authorization: `Bearer ${auth.data.idToken}` }, params: metaOnly ? { 'mask.fieldPaths': 'khong_co' } : {} }
    );
    return { updateTime: data.updateTime, app: metaOnly ? null : decode((data.fields || {}).appData || { nullValue: null }) };
  } catch (e) {
    if (e instanceof StoreError) throw e;
    console.error('[điểm danh] đọc Firebase lỗi:', e.response?.status || '', e.message);
    throw new StoreError('Chưa đọc được kho cũ, vui lòng thử lại sau ít phút', 502);
  }
}

/** Sao lưu kho cũ rồi chuyển. Đọc lại bản vừa ghi để đối chiếu, lệch thì không đổi nơi lưu. */
const importFirebase = (html) => exclusive(async () => {
  if (await isServer()) throw new StoreError('Dữ liệu đã nằm trên máy chủ web', 409);
  const { app, updateTime } = await readFirebase(html);
  if (!isAppData(app)) throw new StoreError('Kho cũ không có dữ liệu điểm danh');
  await backup(app, 'import'); // nguyên bản như ở kho cũ
  L.ensureIds(app);
  const old = await db.find('attendanceData', DATA_ID);
  if (old) await backup(unpack(old.data), 'auto'); // từng chuyển rồi quay lại kho cũ
  await write(app);
  const stored = unpack((await db.find('attendanceData', DATA_ID)).data);
  if (JSON.stringify(stored) !== JSON.stringify(app)) throw new StoreError('Đối chiếu không khớp, chưa chuyển. Dữ liệu cũ vẫn nguyên.', 500);
  await saveConfig({ mode: 'server', importedAt: new Date().toISOString(), oldUpdateTime: updateTime, summary: summary(app) });
});

/** Quay lại Firebase: dữ liệu trên máy chủ được sao lưu, không chép ngược về kho cũ. */
const backToFirebase = () => exclusive(async () => {
  if (!(await isServer())) return;
  await backup((await current()).app, 'manual');
  await saveConfig({ ...(await config()), mode: 'firebase' });
});

async function status(html) {
  const cfg = await config();
  const backups = (await db.all('attendanceBackups')).map(({ id, kind, createdAt, summary: s }) => ({ id, kind, createdAt, summary: s }))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const out = { ...cfg, backups };
  if (cfg.mode === 'server') {
    out.now = summary((await current()).app);
    // Máy nào còn mở trang cũ từ trước lúc chuyển thì vẫn ghi vào Firebase: báo để kiểm tra.
    out.oldChanged = await readFirebase(html, true).then((x) => x.updateTime !== cfg.oldUpdateTime).catch(() => null);
  }
  return out;
}

async function backupData(id) {
  const b = await db.find('attendanceBackups', id);
  if (!b) throw new StoreError('Không tìm thấy bản sao lưu', 404);
  return unpack(b.data);
}
const restore = (id) => exclusive(async () => {
  if (!(await isServer())) throw new StoreError('Chỉ khôi phục được khi dữ liệu nằm trên máy chủ web', 409);
  const app = await backupData(id);
  await backup((await current()).app, 'manual');
  await write(L.ensureIds(app));
});

module.exports = { StoreError, isServer, peek, read, save, absorb, importFirebase, backToFirebase, status, backupData, restore };
