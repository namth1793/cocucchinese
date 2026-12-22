const express = require('express');
const crypto = require('crypto');
const db = require('../db');
const storage = require('../storage');
const access = require('../utils/access');
const asyncHandler = require('../utils/asyncHandler');
const { requireAuth, optionalAuth, requireRole } = require('../middleware/auth');
const { mediaUpload } = require('../middleware/upload');
const board = require('../services/boardHub');
const bcrypt = require('bcryptjs');
const mailer = require('../services/mailer');

/**
 * Lớp học online: mỗi phòng (thường là 1 giáo viên) có link Google Meet cố định để học qua video,
 * kèm bảng trắng dùng chung trên web HSK 360 (cô viết - học viên thấy ngay, học viên viết được khi
 * cô cho phép). Video chạy trên máy chủ Google nên web không bị nặng.
 *
 * Quyền:
 *  - Admin: tạo/xoá phòng, gán giáo viên, sửa mọi thứ.
 *  - Giáo viên được gán vào phòng: sửa link Meet, lịch, mô tả, ảnh; điều khiển bảng; xem điểm danh.
 *  - Học viên của trung tâm: vào phòng (nếu phòng giới hạn khoá học thì phải có quyền ở 1 khoá đó).
 *    Người tự đăng ký tài khoản phải được mở ít nhất 1 khoá mới vào được phòng.
 *  - Khách chưa đăng nhập: chỉ xem danh sách phòng.
 */
const router = express.Router();
const staff = [requireAuth, requireRole('admin', 'teacher')];
const adminOnly = [requireAuth, requireRole('admin')];

// Chỉ nhận link phòng họp của Google Meet / Zoom / Microsoft Teams - tránh gắn nhầm link lạ cho học viên bấm.
const MEET_HOSTS = /^(meet\.google\.com|([\w-]+\.)?zoom\.us|teams\.microsoft\.com|teams\.live\.com)$/i;
function cleanMeetUrl(v) {
  const s = String(v || '').trim();
  if (!s) return '';
  try {
    const u = new URL(/^https?:\/\//i.test(s) ? s : `https://${s}`);
    if (u.protocol !== 'https:' || !MEET_HOSTS.test(u.hostname)) return null;
    return u.toString().slice(0, 500);
  } catch (e) { return null; }
}
const clean = (v, max) => String(v || '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max);
const today = () => new Date(Date.now() + 7 * 3600 * 1000).toISOString().slice(0, 10); // ngày theo giờ Việt Nam

const isRoomTeacher = (user, room) => !!user && (user.role === 'admin' || (room.teacherIds || []).includes(user.id));

const canEnter = (user, room) => access.canEnterRoom(user, room);

async function teacherNames(ids) {
  const out = [];
  for (const id of ids || []) {
    const u = await db.find('users', id);
    if (u) out.push(u.name || u.email);
  }
  return out;
}

async function publicRoom(room, user) {
  return {
    id: room.id, name: room.name, description: room.description || '', schedule: room.schedule || '',
    imageUrl: room.imageUrl || '', order: room.order ?? 0, teachers: await teacherNames(room.teacherIds),
    hasMeet: !!room.meetUrl, levelIds: room.levelIds || [], online: board.onlineCount(room.id),
    canEnter: await canEnter(user, room), isTeacher: isRoomTeacher(user, room)
  };
}

async function loadRoom(req, res) {
  const room = await db.find('onlineRooms', req.params.id);
  if (!room) { res.status(404).json({ error: 'Không tìm thấy phòng học' }); return null; }
  return room;
}

async function enterGuard(req, res) {
  const room = await loadRoom(req, res);
  if (!room) return null;
  if (!(await canEnter(req.user, room))) {
    res.status(403).json({ error: 'Phòng này dành cho học viên của khoá học. Bạn liên hệ trung tâm để được thêm vào lớp nhé.' });
    return null;
  }
  return room;
}

// ---------- Danh sách phòng (công khai) ----------
router.get('/', optionalAuth, asyncHandler(async (req, res) => {
  const all = await db.all('onlineRooms');
  const visible = all.filter((r) => r.active !== false || access.isStaff(req.user || {}));
  visible.sort((a, b) => (a.order ?? 0) - (b.order ?? 0) || String(a.name).localeCompare(String(b.name), 'vi'));
  res.json(await Promise.all(visible.map((r) => publicRoom(r, req.user))));
}));

// ---------- Quản trị ----------
router.get('/admin/staff', ...adminOnly, asyncHandler(async (req, res) => {
  const users = await db.all('users');
  res.json(users.filter((u) => ['admin', 'teacher'].includes(access.effectiveRole(u)) && u.status !== 'locked')
    .map((u) => ({ id: u.id, name: u.name || u.email, email: u.email, role: access.effectiveRole(u) })));
}));

/**
 * Thêm giáo viên mới ngay khi tạo phòng (chỉ admin): tạo tài khoản giáo viên theo email, mật khẩu ngẫu nhiên
 * không ai biết - cô tự đặt mật khẩu bằng "Quên mật khẩu?" ở trang đăng nhập (mã gửi về chính email đó).
 * Email đã là giáo viên/quản trị -> dùng luôn tài khoản đó. Email đang là học viên -> báo, không tự nâng quyền.
 */
router.post('/admin/teacher', ...adminOnly, asyncHandler(async (req, res) => {
  const email = access.normalizeEmail(req.body.email);
  const name = clean(req.body.name, 80);
  if (!name) return res.status(400).json({ error: 'Nhập tên cô giáo (VD: Cô Cúc)' });
  if (!email || !access.isValidEmail(email)) return res.status(400).json({ error: 'Nhập email của cô để cô nhận mã đặt mật khẩu' });
  const existing = (await db.findWhere('users', (u) => String(u.email || '').trim().toLowerCase() === email))[0];
  if (existing) {
    const role = access.effectiveRole(existing);
    if (role === 'student') return res.status(409).json({ error: 'Email này đang là tài khoản học viên. Vào "Tài khoản" đổi thành giáo viên trước, hoặc dùng email khác.' });
    return res.json({ id: existing.id, name: existing.name || existing.email, email: existing.email, role, created: false });
  }
  const user = await db.insert('users', {
    name, email, phone: '', role: 'teacher', status: 'active', activeSessions: [],
    passwordHash: bcrypt.hashSync(crypto.randomBytes(24).toString('hex'), 10)
  });
  await db.logActivity(req.user.id, 'user_create', { targetUser: user.id, email, role: 'teacher', from: 'online_rooms' });
  const site = (process.env.FRONTEND_URL || 'https://hsk360.com.vn').split(',')[0].trim().replace(/\/$/, '');
  const text = `Chào ${name},\n\nTrung tâm HSK 360 đã tạo tài khoản giáo viên cho cô với email ${email} để dạy lớp học online.\n\nCách đăng nhập lần đầu:\n1. Mở ${site}/login\n2. Bấm "Quên mật khẩu?", nhập email ${email}\n3. Nhập mã 6 số gửi về email này rồi đặt mật khẩu của cô.\n\nSau đó vào mục "Lớp học online" để mở phòng dạy, tải bài học và dùng bảng trắng.`;
  let mailed = false;
  try {
    await mailer.sendMail({ to: email, subject: 'HSK 360 - Tài khoản giáo viên lớp học online', text, html: `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6">${text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\n/g, '<br>')}</div>` });
    mailed = true;
  } catch (e) {
    console.error('[rooms] gửi mail giáo viên mới lỗi:', e?.response?.data || e.message);
  }
  res.status(201).json({ id: user.id, name, email, role: 'teacher', created: true, mailed });
}));

router.get('/admin/list', ...staff, asyncHandler(async (req, res) => {
  const all = await db.all('onlineRooms');
  const mine = req.user.role === 'admin' ? all : all.filter((r) => isRoomTeacher(req.user, r));
  mine.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  const day = today();
  res.json(await Promise.all(mine.map(async (r) => ({
    ...r, teachers: await teacherNames(r.teacherIds), online: board.onlineCount(r.id),
    lessonCount: (await db.findWhere('htmlPages', (p) => p.roomId === r.id)).length,
    todayCount: (await db.findWhere('roomAttendance', (a) => a.roomId === r.id && a.date === day)).length
  }))));
}));

function roomFields(body, user) {
  const f = {};
  if ('name' in body) f.name = clean(body.name, 80);
  if ('description' in body) f.description = clean(body.description, 500);
  if ('schedule' in body) f.schedule = clean(body.schedule, 200);
  if ('imageUrl' in body) f.imageUrl = /^(https?:\/\/|\/)[^\s"'<>]*$/i.test(String(body.imageUrl || '')) ? String(body.imageUrl).slice(0, 500) : '';
  if ('meetUrl' in body) f.meetUrl = cleanMeetUrl(body.meetUrl);
  if (user.role === 'admin') {
    if ('teacherIds' in body) f.teacherIds = (Array.isArray(body.teacherIds) ? body.teacherIds : []).map(String).slice(0, 20);
    if ('levelIds' in body) f.levelIds = (Array.isArray(body.levelIds) ? body.levelIds : []).map(String).slice(0, 50);
    if ('active' in body) f.active = body.active !== false;
    if ('order' in body) f.order = Number.isFinite(Number(body.order)) ? Number(body.order) : 0;
  }
  return f;
}

router.post('/', ...adminOnly, asyncHandler(async (req, res) => {
  const f = roomFields(req.body || {}, req.user);
  if (!f.name) return res.status(400).json({ error: 'Phòng học cần có tên (VD: GV Cúc)' });
  if (f.meetUrl === null) return res.status(400).json({ error: 'Link phòng họp chưa đúng. Dán link dạng https://meet.google.com/abc-defg-hij' });
  const room = await db.insert('onlineRooms', { teacherIds: [], levelIds: [], active: true, order: Date.now(), ...f });
  await db.logActivity(req.user.id, 'room_create', { roomId: room.id });
  res.status(201).json(room);
}));

router.put('/:id', ...staff, asyncHandler(async (req, res) => {
  const room = await loadRoom(req, res);
  if (!room) return;
  if (!isRoomTeacher(req.user, room)) return res.status(403).json({ error: 'Bạn chỉ sửa được phòng mình phụ trách' });
  const f = roomFields(req.body || {}, req.user);
  if ('name' in f && !f.name) return res.status(400).json({ error: 'Phòng học cần có tên' });
  if (f.meetUrl === null) return res.status(400).json({ error: 'Link phòng họp chưa đúng. Dán link dạng https://meet.google.com/abc-defg-hij' });
  const updated = await db.update('onlineRooms', room.id, f);
  await db.logActivity(req.user.id, 'room_update', { roomId: room.id });
  res.json(updated);
}));

router.delete('/:id', ...adminOnly, asyncHandler(async (req, res) => {
  const room = await loadRoom(req, res);
  if (!room) return;
  await db.remove('onlineRooms', room.id);
  await board.drop(room.id);
  for (const page of await db.findWhere('htmlPages', (p) => p.roomId === room.id)) {
    await storage.deleteHtmlPage(page.id).catch(() => {});
    await db.remove('htmlPages', page.id);
  }
  await db.logActivity(req.user.id, 'room_delete', { roomId: room.id });
  res.json({ ok: true });
}));

router.post('/image', ...staff, mediaUpload.single('file'), asyncHandler(async (req, res) => {
  if (!req.file || !['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(req.file.mimetype)) return res.status(400).json({ error: 'Chỉ nhận ảnh JPG, PNG, WEBP hoặc GIF' });
  const { url } = await storage.saveCover(req.file.buffer, req.file.originalname, req.file.mimetype);
  res.status(201).json({ url });
}));

// ---------- Điểm danh ----------
router.get('/:id/attendance', ...staff, asyncHandler(async (req, res) => {
  const room = await loadRoom(req, res);
  if (!room) return;
  if (!isRoomTeacher(req.user, room)) return res.status(403).json({ error: 'Bạn chỉ xem được điểm danh phòng mình phụ trách' });
  const date = /^\d{4}-\d{2}-\d{2}$/.test(req.query.date || '') ? req.query.date : today();
  const rows = await db.findWhere('roomAttendance', (a) => a.roomId === room.id && a.date === date);
  rows.sort((a, b) => String(a.firstAt).localeCompare(String(b.firstAt)));
  const days = [...new Set((await db.findWhere('roomAttendance', (a) => a.roomId === room.id)).map((a) => a.date))].sort().reverse().slice(0, 60);
  res.json({ date, days, rows: rows.map((a) => ({ name: a.name, email: a.email, firstAt: a.firstAt, lastAt: a.lastAt, times: a.times })) });
}));

// ---------- Vào phòng ----------
router.get('/:id', requireAuth, asyncHandler(async (req, res) => {
  const room = await enterGuard(req, res);
  if (!room) return;
  res.json({ ...(await publicRoom(room, req.user)), meetUrl: room.meetUrl || '', me: { id: req.user.id, name: req.user.name } });
}));

/** Bấm "Vào Google Meet": ghi điểm danh (mỗi người 1 dòng/ngày, đếm số lần vào) rồi trả link. */
router.post('/:id/join', requireAuth, asyncHandler(async (req, res) => {
  const room = await enterGuard(req, res);
  if (!room) return;
  if (!room.meetUrl) return res.status(409).json({ error: 'Giáo viên chưa gắn link Google Meet cho phòng này' });
  if (req.user.role === 'student') {
    const date = today();
    const now = new Date().toISOString();
    const row = (await db.findWhere('roomAttendance', (a) => a.roomId === room.id && a.userId === req.user.id && a.date === date))[0];
    if (row) await db.update('roomAttendance', row.id, { lastAt: now, times: (row.times || 1) + 1 });
    else await db.insert('roomAttendance', { roomId: room.id, userId: req.user.id, name: req.user.name, email: req.user.email, date, firstAt: now, lastAt: now, times: 1 });
  }
  res.json({ meetUrl: room.meetUrl });
}));

// ---------- Bảng trắng ----------
router.get('/:id/board', requireAuth, asyncHandler(async (req, res) => {
  const room = await enterGuard(req, res);
  if (!room) return;
  res.json(await board.snapshot(room.id));
}));

// EventSource không gửi được header Authorization -> đổi token lấy "vé" dùng 1 lần, sống 60 giây,
// để token đăng nhập không nằm trên URL (và không lọt vào log máy chủ).
const tickets = new Map();
setInterval(() => { const now = Date.now(); tickets.forEach((t, k) => { if (t.exp < now) tickets.delete(k); }); }, 60000).unref();

router.post('/:id/board/ticket', requireAuth, asyncHandler(async (req, res) => {
  const room = await enterGuard(req, res);
  if (!room) return;
  const ticket = crypto.randomBytes(24).toString('hex');
  tickets.set(ticket, { roomId: room.id, userId: req.user.id, name: req.user.name, teacher: isRoomTeacher(req.user, room), exp: Date.now() + 60000 });
  res.json({ ticket });
}));

router.get('/:id/board/stream', asyncHandler(async (req, res) => {
  const t = tickets.get(String(req.query.ticket || ''));
  tickets.delete(String(req.query.ticket || ''));
  if (!t || t.exp < Date.now() || t.roomId !== req.params.id) return res.status(401).json({ error: 'Vé vào bảng đã hết hạn' });
  const leave = await board.join(t.roomId, res, { userId: t.userId, name: t.name, teacher: t.teacher, cid: String(req.query.cid || '').slice(0, 40) });
  req.on('close', leave);
}));

router.post('/:id/board', requireAuth, asyncHandler(async (req, res) => {
  const room = await enterGuard(req, res);
  if (!room) return;
  const result = await board.applyOps(room.id, req.body && req.body.ops, {
    userId: req.user.id, name: req.user.name, cid: String((req.body && req.body.cid) || '').slice(0, 40), teacher: isRoomTeacher(req.user, room)
  });
  if (!result.ok) return res.status(403).json({ error: result.error });
  res.json(result);
}));

module.exports = router;
