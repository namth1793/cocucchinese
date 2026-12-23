const express = require('express');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const db = require('../db');
const { requireAuth, requireRole, JWT_SECRET } = require('../middleware/auth');
const { mediaUpload } = require('../middleware/upload');
const asyncHandler = require('../utils/asyncHandler');
const access = require('../utils/access');
const attendance = require('../services/attendanceQueue');
const store = require('../services/attendanceStore');

const readClient = (name) => fs.readFileSync(path.join(__dirname, '..', 'utils', name), 'utf8');
const GUARD_CLIENT = readClient('attendanceGuard.client.js');
const TUTORING_CLIENT = readClient('attendanceTutoring.client.js');
const MERGE_CLIENT = readClient('attendanceMerge.js');
const SYNC_CLIENT = readClient('attendanceSync.client.js');
const STORE_CLIENT = readClient('attendanceStore.client.js');
/** Nối script vào cuối file HTML lúc phục vụ: admin tải bản HTML mới lên thì phần thêm này vẫn còn. */
const withScripts = (html, ...scripts) => `${html}
${scripts.map((s) => `<script>${s.replace(/<\/script/gi, '<\\/script')}</script>`).join('\n')}
`;

/**
 * Ứng dụng quản lý lớp & điểm danh: 1 file HTML tự chứa, dữ liệu nằm trên Firebase của chính nó.
 * Backend chỉ phục vụ file cho staff, qua token như bài học HTML. Admin tải bản HTML mới lên bao
 * nhiêu lần cũng được; chưa tải bản nào thì dùng bản gốc backend/classroom/index.html.
 *
 * Nội dung lưu trong DB (gzip + base64, collection classroomFiles) thay vì ổ đĩa, để không mất khi
 * server deploy lại. Danh sách phiên bản + bản đang dùng ở settings/classroom, không kèm nội dung.
 */
const router = express.Router();
const APP_FILE = path.join(__dirname, '..', '..', 'classroom', 'index.html');

const MAX_VERSIONS = 10;
const DEFAULT_ID = 'default';
const adminOnly = [requireAuth, requireRole('admin')];

async function getConfig() {
  const doc = await db.find('settings', 'classroom');
  return { activeId: DEFAULT_ID, versions: [], lastNumber: 0, ...(doc && doc.value) };
}

async function saveConfig(value) {
  if (await db.find('settings', 'classroom')) await db.update('settings', 'classroom', { value });
  else await db.insert('settings', { id: 'classroom', value });
}

// Các thao tác đổi phiên bản chạy lần lượt, tránh 2 yêu cầu cùng lúc ghi đè danh sách của nhau.
let queue = Promise.resolve();
function exclusive(fn) {
  const run = queue.then(fn);
  queue = run.catch(() => {});
  return run;
}

/** Nội dung 1 phiên bản; null nếu không có. */
async function readVersion(id) {
  if (id === DEFAULT_ID) return fs.promises.readFile(APP_FILE);
  const doc = await db.find('classroomFiles', id);
  return doc ? zlib.gunzipSync(Buffer.from(doc.data, 'base64')) : null;
}

const readCurrent = async (config) => (await readVersion(config.activeId)) || readVersion(DEFAULT_ID);

/** Dấu hiệu nơi lưu dữ liệu (Firebase + đường dẫn tài liệu + khoá localStorage), để phát hiện bản mới trỏ sang chỗ khác. */
function dataSource(html) {
  const grab = (re) => [...new Set([...html.matchAll(re)].map((m) => m[1].replace(/\s+/g, '')))].sort();
  return JSON.stringify([
    grab(/projectId["']?\s*:\s*["'`]([^"'`]+)/g),
    grab(/cloudAppId\s*=\s*["'`]([^"'`]+)/g),
    grab(/cloudDoc\(\s*window\.cloudDb\s*,([^)]*)\)/g),
    grab(/localStorage\.setItem\(\s*["'`]([^"'`]+)/g)
  ]);
}

const present = (config) => ({
  activeId: config.activeId, versions: [...config.versions].reverse(), maxVersions: MAX_VERSIONS
});

router.get('/versions', adminOnly, asyncHandler(async (req, res) => {
  res.json(present(await getConfig()));
}));

// Tải bản HTML mới và dùng ngay. Nếu bản mới lưu dữ liệu ở nơi khác thì phải gửi kèm force=1.
router.post('/versions', adminOnly, mediaUpload.single('file'), asyncHandler(async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Vui lòng chọn file HTML' });
  // multer đọc tên file theo latin1 - đổi lại UTF-8 để giữ dấu tiếng Việt.
  const name = Buffer.from(req.file.originalname, 'latin1').toString('utf8');
  if (!/\.html?$/i.test(name)) return res.status(400).json({ error: 'Chỉ nhận file .html hoặc .htm' });
  const html = req.file.buffer.toString('utf8');
  if (!/<(!doctype html|html|body)[\s>]/i.test(html)) {
    return res.status(400).json({ error: 'File không phải trang HTML hợp lệ (hoặc chưa lưu dạng UTF-8).' });
  }
  return exclusive(async () => {
    const config = await getConfig();
    if (req.body.force !== '1' && dataSource((await readCurrent(config)).toString('utf8')) !== dataSource(html)) {
      return res.status(409).json({ code: 'DATA_SOURCE', error: 'File mới lưu dữ liệu ở nơi khác với bản đang dùng.' });
    }
    const id = crypto.randomUUID();
    await db.insert('classroomFiles', { id, data: zlib.gzipSync(req.file.buffer).toString('base64') });
    const number = config.lastNumber + 1;
    const all = [...config.versions, {
      id, number, name, size: req.file.size, uploadedAt: new Date().toISOString(), uploadedBy: req.user.name || ''
    }];
    const next = { activeId: id, lastNumber: number, versions: all.slice(-MAX_VERSIONS) };
    await saveConfig(next);
    for (const old of all.slice(0, -MAX_VERSIONS)) await db.remove('classroomFiles', old.id);
    await db.logActivity(req.user.id, 'upload_classroom_html', { versionId: id, name });
    return res.status(201).json(present(next));
  });
}));

// Chọn lại 1 phiên bản cũ (hoặc "default" = bản gốc).
router.put('/active', adminOnly, asyncHandler((req, res) => exclusive(async () => {
  const id = String(req.body.id || '');
  const config = await getConfig();
  if (id !== DEFAULT_ID && !config.versions.some((v) => v.id === id)) return res.status(404).json({ error: 'Không tìm thấy phiên bản' });
  const next = { ...config, activeId: id };
  await saveConfig(next);
  await db.logActivity(req.user.id, 'activate_classroom_html', { versionId: id });
  return res.json(present(next));
})));

router.delete('/versions/:id', adminOnly, asyncHandler((req, res) => exclusive(async () => {
  const config = await getConfig();
  if (!config.versions.some((v) => v.id === req.params.id)) return res.status(404).json({ error: 'Không tìm thấy phiên bản' });
  if (config.activeId === req.params.id) return res.status(400).json({ error: 'Không xoá được phiên bản đang dùng' });
  const next = { ...config, versions: config.versions.filter((v) => v.id !== req.params.id) };
  await saveConfig(next);
  await db.remove('classroomFiles', req.params.id);
  await db.logActivity(req.user.id, 'delete_classroom_html', { versionId: req.params.id });
  return res.json(present(next));
})));

router.get('/versions/:id/file', adminOnly, asyncHandler(async (req, res) => {
  const content = await readVersion(req.params.id);
  if (!content) return res.status(404).json({ error: 'Không tìm thấy phiên bản' });
  res.set({ 'Cache-Control': 'no-store', 'Content-Disposition': 'attachment; filename="diem-danh.html"' });
  return res.type('html').send(content);
}));

const NO_ACCESS = 'Tài khoản của bạn chưa được cấp quyền xem điểm danh. Hãy nhắn quản trị viên.';
router.get('/token', requireAuth, requireRole('admin', 'teacher'), asyncHandler(async (req, res) => {
  if (!access.canAttendance(await db.find('users', req.user.id))) return res.status(403).json({ error: NO_ACCESS, code: 'NO_ATTENDANCE' });
  return res.json({
    token: jwt.sign({ sub: req.user.id, jti: req.jti, classroom: true }, JWT_SECRET, { expiresIn: '5m' }),
    dataToken: dataToken(req.user.id, req.jti)
  });
}));
/** Mã để trang điểm danh gọi máy chủ; vẫn mất hiệu lực ngay khi đăng xuất hoặc khoá tài khoản. */
const dataToken = (sub, jti) => jwt.sign({ sub, jti, classroomSync: true }, JWT_SECRET, { expiresIn: '24h' });

/** Ứng dụng cần script CDN/Firebase của nó: bỏ CSP mặc định, chỉ giới hạn trang được nhúng. */
function setAppHeaders(res) {
  const frontend = (process.env.FRONTEND_URL || '').split(',').map((s) => s.trim()).filter(Boolean);
  res.removeHeader('X-Frame-Options');
  res.set('Content-Security-Policy', `frame-ancestors 'self' ${frontend.length ? frontend.join(' ') : '*'}`);
  res.set('Cache-Control', 'no-store, private');
}

/**
 * Bản công khai cho mục "Điểm danh" ở menu trang chủ: ai cũng mở được, file HTML tự có mật khẩu
 * riêng nên không cần đăng nhập web. Không cho máy tìm kiếm lập chỉ mục.
 */
router.get('/public-info', asyncHandler(async (req, res) => res.json({ needLogin: await store.isServer() })));

router.get('/public', asyncHandler(async (req, res) => {
  setAppHeaders(res);
  res.set('X-Robots-Tag', 'noindex, nofollow');
  // Dữ liệu đã chuyển về máy chủ web: bắt buộc đăng nhập, không phát file HTML cho người ngoài nữa.
  if (await store.isServer()) return res.status(403).send('Trang điểm danh cần đăng nhập tài khoản quản trị hoặc giáo viên.');
  // Mục "Học viên gia sư" có cả ở đây (chỉ là giao diện, dữ liệu vẫn sau mật khẩu của file); phần nhận khách mới thì không.
  return res.type('html').send(withScripts((await readCurrent(await getConfig())).toString('utf8'), GUARD_CLIENT, TUTORING_CLIENT));
}));

router.get('/view', asyncHandler(async (req, res) => {
  let payload;
  try {
    payload = jwt.verify(String(req.query.token || ''), JWT_SECRET);
  } catch (e) {
    return res.status(401).send('Liên kết đã hết hạn, vui lòng tải lại trang.');
  }
  if (!payload.classroom) return res.status(403).send('Liên kết không hợp lệ.');
  const user = await db.find('users', payload.sub);
  if (!user || !(user.activeSessions || []).some((s) => s.jti === payload.jti)) {
    return res.status(401).send('Phiên đăng nhập không còn hiệu lực.');
  }
  if (!access.canAttendance(user)) return res.status(403).send(NO_ACCESS);

  setAppHeaders(res);
  const fill = (code) => code.replace('__BASE__', JSON.stringify(req.baseUrl)).replace('__TOKEN__', JSON.stringify(dataToken(user.id, payload.jti)));
  const html = (await readCurrent(await getConfig())).toString('utf8');
  // Nơi lưu là máy chủ: thay Firebase bằng STORE_CLIENT, khách mới do máy chủ tự thêm. Còn Firebase: script nền thêm hộ.
  const scripts = (await store.isServer())
    ? [TUTORING_CLIENT, MERGE_CLIENT, fill(STORE_CLIENT)]
    : [GUARD_CLIENT, TUTORING_CLIENT, MERGE_CLIENT, fill(SYNC_CLIENT)];
  return res.type('html').send(withScripts(html, ...scripts));
}));

/** Người gọi phải là admin/GV còn phiên đăng nhập; token chỉ có trong trang điểm danh vừa mở. */
async function syncUser(token) {
  try {
    const p = jwt.verify(String(token || ''), JWT_SECRET);
    if (!p.classroomSync) return null;
    const user = await db.find('users', p.sub);
    if (!user || ['locked', 'pending'].includes(user.status) || (user.role !== 'admin' && user.role !== 'teacher')) return null;
    return (user.activeSessions || []).some((s) => s.jti === p.jti) ? user : null;
  } catch (e) {
    return null;
  }
}

/** Thông tin khách tư vấn / gia sư chỉ gửi cho người có quyền "Xem đăng ký tư vấn". */
const canSeeLeads = (user) => access.adminPerms(user).includes('consultations');

router.get('/sync', asyncHandler(async (req, res) => {
  const user = await syncUser(req.query.token);
  if (!user || !access.canAttendance(user)) return res.status(401).json({ error: 'Phiên không hợp lệ' });
  res.set('Cache-Control', 'no-store');
  if (await store.isServer()) return res.status(410).json({ error: 'Dữ liệu đã chuyển về máy chủ web' });
  return res.json({
    orders: (await attendance.pending()).map((q) => ({ id: q.id, orderId: q.orderId, student: q.student })),
    leads: canSeeLeads(user) ? await attendance.pendingLeads() : []
  });
}));

router.post('/sync/ack', asyncHandler(async (req, res) => {
  const user = await syncUser(req.body && req.body.token);
  if (!user || !access.canAttendance(user)) return res.status(401).json({ error: 'Phiên không hợp lệ' });
  const ids = Array.isArray(req.body.ids) ? req.body.ids.map(String).slice(0, 500) : [];
  const leads = Array.isArray(req.body.leads) && canSeeLeads(user) ? req.body.leads.slice(0, 500) : [];
  const count = (await attendance.markSynced(ids)).length + (await attendance.markLeads(leads));
  if (count) await db.logActivity(user.id, 'attendance_sync', { count });
  res.json({ synced: count });
}));

// ---------- Dữ liệu điểm danh trên máy chủ web (services/attendanceStore.js) ----------
const storeRoute = (fn) => asyncHandler(async (req, res) => {
  try { await fn(req, res); } catch (e) {
    if (!(e instanceof store.StoreError)) throw e;
    res.status(e.status).json({ error: e.message });
  }
});
const dataUser = asyncHandler(async (req, res, next) => {
  req.dataUser = await syncUser(req.get('X-Classroom-Token'));
  if (!req.dataUser) return res.status(401).json({ error: 'Phiên không hợp lệ' });
  if (!access.canAttendance(req.dataUser)) return res.status(403).json({ error: NO_ACCESS });
  res.set('Cache-Control', 'no-store');
  return next();
});

router.get('/data', dataUser, storeRoute(async (req, res) => {
  const doc = await store.read(Number(req.query.since) || 0);
  if (!doc) return res.status(204).end();
  return res.json(doc);
}));
router.put('/data', dataUser, storeRoute(async (req, res) => {
  const result = await store.save(Number(req.body?.base), req.body?.app);
  res.status(result.conflict ? 409 : 200).json(result);
}));

// ---------- Ai được mở trang điểm danh (chỉ quản trị chính cấp) ----------
const staffRow = (u) => ({ id: u.id, name: u.name, email: u.email || '', phone: u.phone || '', isSubAdmin: access.isSubAdmin(u), allowed: access.canAttendance(u) });
const isGrantable = (u) => !!u && ['admin', 'teacher'].includes(u.role) && !access.isMainAdmin(u) && u.status !== 'locked';
router.get('/access', adminOnly, asyncHandler(async (req, res) => {
  const staff = await db.findWhere('users', isGrantable);
  res.json(staff.map(staffRow).sort((a, b) => Number(b.allowed) - Number(a.allowed) || String(a.name).localeCompare(String(b.name), 'vi')));
}));
router.put('/access/:userId', adminOnly, asyncHandler(async (req, res) => {
  const user = await db.find('users', req.params.userId);
  if (!isGrantable(user)) return res.status(404).json({ error: 'Không tìm thấy tài khoản giáo viên hoặc nhân viên' });
  const allowed = req.body?.allowed === true;
  if (allowed && !user.email) return res.status(400).json({ error: 'Tài khoản này chưa có email. Hãy thêm email ở mục Tài khoản rồi cấp quyền.' });
  const updated = await db.update('users', user.id, { attendanceAccess: allowed });
  await db.logActivity(req.user.id, 'attendance_access', { userId: user.id, allowed });
  return res.json(staffRow(updated));
}));

const currentHtml = async () => (await readCurrent(await getConfig())).toString('utf8');
const sendStatus = async (res) => res.json(await store.status(await currentHtml()));
router.get('/store', adminOnly, storeRoute(async (req, res) => sendStatus(res)));
router.post('/store/import', adminOnly, storeRoute(async (req, res) => {
  await store.importFirebase(await currentHtml());
  await db.logActivity(req.user.id, 'attendance_store', { mode: 'server' });
  await sendStatus(res);
}));
router.post('/store/back', adminOnly, storeRoute(async (req, res) => {
  await store.backToFirebase();
  await db.logActivity(req.user.id, 'attendance_store', { mode: 'firebase' });
  await sendStatus(res);
}));
router.get('/store/backups/:id/file', adminOnly, storeRoute(async (req, res) => {
  const data = await store.backupData(req.params.id);
  await db.logActivity(req.user.id, 'attendance_backup_download', { id: req.params.id });
  res.set('Cache-Control', 'no-store').json(data);
}));
router.post('/store/backups/:id/restore', adminOnly, storeRoute(async (req, res) => {
  await store.restore(req.params.id);
  await db.logActivity(req.user.id, 'attendance_restore', { id: req.params.id });
  await sendStatus(res);
}));

module.exports = router;
