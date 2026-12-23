const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../db');
const { requireAuth, requireRole } = require('../middleware/auth');
const svc = require('../services/enrollmentService');
const access = require('../utils/access');
const asyncHandler = require('../utils/asyncHandler');
const mailer = require('../services/mailer');
const { workbookParentId } = require('../utils/workbooks');

const router = express.Router();
const staff = [requireAuth, requireRole('admin', 'teacher')];

// Mở / đóng khoá học cho học sinh: quản trị chính + quản trị phụ. Giáo viên KHÔNG mở khoá được (chủ web quyết định 21/12).
const canGrantCourses = (actor) => !!actor && (actor.role === 'admin' || !!actor.isSubAdmin);
const canManageTeachers = (actor) => !!actor && (actor.role === 'admin' || (actor.perms || []).includes('teachers'));

// Phân quyền quản lý tài khoản:
//  - Quản trị chính: quản lý mọi tài khoản (giáo viên, quản trị phụ, học sinh).
//  - Quản trị phụ được tích "Quản lý giáo viên": tài khoản giáo viên + học sinh.
//  - Giáo viên (và quản trị phụ): tài khoản học sinh (duyệt đăng ký, khoá/mở, cấp lại MK, sửa thông tin).
function canManage(actor, target) {
  if (!actor || !target) return false;
  // Tài khoản quản trị (email ADMIN_EMAIL) không ai sửa/khoá/cấp lại MK được - kể cả chính nó qua trang này
  // (mật khẩu admin chỉ đổi qua mã gửi về email).
  if (access.isAdminEmail(target.email) && target.role === 'admin') return false;
  // Quản trị phụ: chỉ quản trị chính quản lý được (khoá, bỏ quyền...).
  if (access.isSubAdmin(target) || target.role === 'admin') return !!actor.isMainAdmin;
  if (actor.role === 'admin') return true;
  if (target.role === 'teacher') return canManageTeachers(actor);
  return actor.role === 'teacher' && target.role === 'student';
}

// Tìm tài khoản mục tiêu + kiểm tra quyền; trả về null nếu đã gửi lỗi.
async function loadManageable(req, res) {
  const target = await db.find('users', req.params.id);
  if (!target) { res.status(404).json({ error: 'Không tìm thấy' }); return null; }
  if (!canManage(req.user, target)) { res.status(403).json({ error: 'Bạn không có quyền quản lý tài khoản này' }); return null; }
  return target;
}

router.get('/', ...staff, asyncHandler(async (req, res) => {
  const users = (await db.all('users')).filter((u) => canManage(req.user, u)).map((u) => ({
    id: u.id, name: u.name, email: u.email, phone: u.phone || '', role: access.isSubAdmin(u) ? 'admin' : access.effectiveRole(u),
    perms: access.isSubAdmin(u) ? access.adminPerms(u) : undefined,
    status: u.status, sessions: (u.activeSessions || []).length, createdAt: u.createdAt,
    wantedLevelId: u.wantedLevelId || null
  }));
  res.json(users);
}));

router.post('/', ...staff, asyncHandler(async (req, res) => {
  const { name, password } = req.body;
  const email = access.normalizeEmail(req.body.email);
  const phone = access.normalizePhone(req.body.phone);
  // Giáo viên chỉ tạo được tài khoản học sinh; quản trị (và quản trị phụ có quyền "Quản lý giáo viên")
  // tạo được giáo viên. Quản trị phụ chỉ tạo ở tab "Quản trị viên".
  const role = canManageTeachers(req.user) && req.body.role === 'teacher' ? 'teacher' : 'student';
  if (!name || (!email && !phone)) return res.status(400).json({ error: 'Nhập họ tên và số điện thoại (hoặc email)' });
  if (phone && !access.isValidPhone(phone)) return res.status(400).json({ error: 'Số điện thoại không hợp lệ' });
  if (email && !access.isValidEmail(email)) return res.status(400).json({ error: 'Email không hợp lệ' });
  if (phone && await svc.findUserByPhone(phone)) return res.status(409).json({ error: 'Số điện thoại đã có tài khoản' });
  if (email && await svc.findUserByEmail(email)) return res.status(409).json({ error: 'Email đã tồn tại' });
  const user = await db.insert('users', {
    name, email, phone,
    passwordHash: bcrypt.hashSync(password || '123456', 10),
    role, status: 'active', activeSessions: []
  });
  await db.logActivity(req.user.id, 'user_create', { targetUser: user.id, email: user.email, role });
  res.status(201).json({ id: user.id, name: user.name, email: user.email, phone: user.phone, role: user.role });
}));

// Từ chối tài khoản tự đăng ký: xoá hẳn (chỉ áp dụng tài khoản đang chờ duyệt).
router.delete('/:id/pending', ...staff, asyncHandler(async (req, res) => {
  const user = await db.find('users', req.params.id);
  if (!user || user.status !== 'pending') return res.status(404).json({ error: 'Không tìm thấy tài khoản chờ duyệt' });
  if (!canManage(req.user, user)) return res.status(403).json({ error: 'Bạn không có quyền quản lý tài khoản này' });
  await db.remove('users', user.id);
  await db.logActivity(req.user.id, 'user_reject_registration', { email: user.email });
  res.json({ success: true });
}));

/** Khoá chính học sinh được mở (sách bài tập đi kèm khoá chính, không chọn riêng). */
async function mainCourses() {
  const levels = await db.all('levels');
  return levels.filter((l) => !workbookParentId(l, levels));
}

/** Mở khoá học cho học sinh (quản trị chính hoặc quản trị phụ). Trả về danh sách khoá vừa mở. */
async function grantCourses(actor, student, levelIds) {
  const valid = new Set((await mainCourses()).map((l) => l.id));
  const ids = [...new Set((Array.isArray(levelIds) ? levelIds : []).map(String))].filter((id) => valid.has(id));
  for (const levelId of ids) {
    await svc.grantEnrollment({ user: student, levelId, grantedBy: actor.id, note: `Mở khoá bởi ${actor.role === 'admin' ? 'quản trị' : 'giáo viên'} ${actor.name || ''}`.trim() });
  }
  if (ids.length) await db.logActivity(actor.id, 'enrollment_grant', { targetUser: student.id, levelIds: ids });
  return ids;
}

// ---------- Quản trị viên phụ (chỉ quản trị chính cấp / bỏ) ----------
const mainOnly = (req, res, next) => (req.user && req.user.isMainAdmin
  ? next()
  : res.status(403).json({ error: 'Chỉ tài khoản quản trị chính mới cấp / bỏ quyền quản trị.' }));

const PERM_LABEL = { teachers: 'quản lý tài khoản giáo viên', schedule: 'sửa lịch khai giảng', consultations: 'xem đăng ký tư vấn' };
const permText = (u) => ['xem toàn bộ bài, soạn bài, tải tài liệu, quản lý học sinh', ...access.adminPerms(u).map((p) => PERM_LABEL[p])].join(', ');

async function notifyAdminChange(actor, target, on, req) {
  const when = new Date().toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });
  const who = `${target.name || ''} <${target.email}>`.trim();
  const text = on
    ? `Tài khoản ${who} vừa được CẤP quyền quản trị phụ HSK 360 lúc ${when} (bởi ${actor.email}). Quyền: ${permText(target)}.\nNgười này đăng nhập bằng email của mình và mật khẩu do quản trị chính gửi riêng.\nNếu không phải bạn làm, hãy vào trang Tài khoản > Quản trị viên để bỏ quyền ngay.`
    : `Tài khoản ${who} vừa bị BỎ quyền quản trị HSK 360 lúc ${when} (bởi ${actor.email}). Tài khoản này giờ là giáo viên.`;
  try {
    await mailer.sendMail({ to: [access.ADMIN_EMAIL, target.email], subject: `HSK 360 - ${on ? 'Thêm' : 'Bỏ'} quản trị viên: ${target.email}`, text, html: `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6">${text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\n/g, '<br>')}</div>` });
  } catch (e) {
    console.error('[users] gửi mail báo thay đổi quản trị viên lỗi:', e?.response?.data || e.message);
  }
}

async function setAdmin(req, target, on, perms) {
  await db.update('users', target.id, on
    ? { role: 'admin', extraAdmin: true, adminPerms: access.cleanPerms(perms), status: 'active', activeSessions: [], adminGrantedAt: new Date().toISOString(), adminGrantedBy: req.user.id }
    : { role: 'teacher', extraAdmin: false, adminPerms: [], activeSessions: [] });
  await db.logActivity(req.user.id, on ? 'admin_grant' : 'admin_revoke', { targetUser: target.id, email: target.email });
  await notifyAdminChange(req.user, (await db.find('users', target.id)) || target, on, req);
}

// Mật khẩu quản trị chính tự gõ cho người khác: 8–128 ký tự. '' = không nhập.
function typedPassword(body) {
  const p = String((body && body.password) || '');
  if (!p) return { value: '' };
  if (p.length < 8 || p.length > 128) return { error: 'Mật khẩu cần từ 8 đến 128 ký tự' };
  return { value: p };
}

// Thêm quản trị viên theo email: có tài khoản rồi thì nâng quyền, chưa có thì tạo mới.
// Tài khoản mới phải có mật khẩu (web chưa chắc gửi được mail "Quên mật khẩu?").
// Tài khoản có sẵn: không nhập mật khẩu thì giữ mật khẩu cũ, nhập thì thay bằng mật khẩu mới.
router.post('/admins', ...staff, mainOnly, asyncHandler(async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const name = String(req.body.name || '').trim();
  if (!access.isValidEmail(email)) return res.status(400).json({ error: 'Email không hợp lệ' });
  if (access.isAdminEmail(email)) return res.status(400).json({ error: 'Đây là tài khoản quản trị chính.' });
  const pw = typedPassword(req.body);
  if (pw.error) return res.status(400).json({ error: pw.error });
  let target = (await db.findWhere('users', (u) => String(u.email || '').trim().toLowerCase() === email))[0];
  if (target && access.isSubAdmin(target)) return res.status(400).json({ error: 'Tài khoản này đã là quản trị viên.' });
  let created = false;
  if (!target) {
    if (!pw.value) return res.status(400).json({ error: 'Email này chưa có tài khoản: nhập mật khẩu để tạo tài khoản mới.' });
    target = await db.insert('users', {
      name: name || email.split('@')[0], email, phone: '', role: 'teacher', status: 'active', activeSessions: [],
      passwordHash: bcrypt.hashSync(pw.value, 10)
    });
    created = true;
  } else if (pw.value) {
    await db.update('users', target.id, { passwordHash: bcrypt.hashSync(pw.value, 10) });
    await db.logActivity(req.user.id, 'user_reset_password', { targetUser: target.id, from: 'admins' });
  }
  await setAdmin(req, target, true, req.body.perms);
  res.json({ success: true, created, email, passwordChanged: !created && !!pw.value });
}));

// Cấp / bỏ quyền quản trị cho 1 tài khoản có sẵn: { on: true|false }.
router.put('/:id/admin', ...staff, mainOnly, asyncHandler(async (req, res) => {
  const target = await db.find('users', req.params.id);
  if (!target) return res.status(404).json({ error: 'Không tìm thấy tài khoản' });
  if (access.isAdminEmail(target.email)) return res.status(400).json({ error: 'Không đổi được quyền của tài khoản quản trị chính.' });
  const on = req.body.on === true;
  if (on && !access.isValidEmail(target.email || '')) return res.status(400).json({ error: 'Tài khoản cần có email (để nhận mã đặt mật khẩu và thông báo) mới cấp quyền quản trị được.' });
  if (on === access.isSubAdmin(target)) return res.json({ success: true });
  await setAdmin(req, target, on, req.body.perms);
  res.json({ success: true });
}));

// Đổi ô tích quyền của 1 quản trị phụ: { perms: ['teachers', 'schedule', ...] }. Người đó đăng nhập lại để nhận quyền mới.
router.put('/:id/admin-perms', ...staff, mainOnly, asyncHandler(async (req, res) => {
  const target = await db.find('users', req.params.id);
  if (!target || !access.isSubAdmin(target)) return res.status(404).json({ error: 'Không tìm thấy quản trị viên phụ' });
  const perms = access.cleanPerms(req.body.perms);
  await db.update('users', target.id, { adminPerms: perms, activeSessions: [] });
  await db.logActivity(req.user.id, 'admin_perms', { targetUser: target.id, perms });
  res.json({ success: true, perms });
}));

// Khoá học của 1 học sinh: khoá đang mở + danh sách khoá có thể mở (cho hộp chọn khoá).
router.get('/:id/courses', ...staff, asyncHandler(async (req, res) => {
  const target = await loadManageable(req, res);
  if (!target) return;
  const active = new Set((await access.activeEnrollments(target.id)).map((e) => e.levelId));
  const courses = (await mainCourses()).sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0))
    .map((l) => ({ id: l.id, code: l.code, name: l.name, category: l.category || '', open: active.has(l.id) }));
  res.json({ courses, wantedLevelId: target.wantedLevelId || null });
}));

// Mở / đóng khoá cho học sinh: { open: [levelId...], close: [levelId...] }.
router.put('/:id/courses', ...staff, asyncHandler(async (req, res) => {
  const target = await loadManageable(req, res);
  if (!target) return;
  if (target.role !== 'student') return res.status(400).json({ error: 'Chỉ mở khoá cho tài khoản học sinh' });
  if (!canGrantCourses(req.user)) return res.status(403).json({ error: 'Giáo viên không mở / đóng khoá học được. Nhờ quản trị viên mở khoá cho học sinh.' });
  const opened = await grantCourses(req.user, target, req.body.open);
  const close = new Set((Array.isArray(req.body.close) ? req.body.close : []).map(String));
  for (const e of await access.activeEnrollments(target.id)) {
    if (close.has(e.levelId)) await db.update('enrollments', e.id, { status: access.ENROLLMENT_STATUS.REVOKED, revokedAt: new Date().toISOString() });
  }
  if (close.size) await db.logActivity(req.user.id, 'enrollment_revoke', { targetUser: target.id, levelIds: [...close] });
  res.json({ opened: opened.length, closed: close.size });
}));

router.put('/:id/status', ...staff, asyncHandler(async (req, res) => {
  const { status } = req.body;
  // pending -> active = duyệt tài khoản tự đăng ký.
  if (!['active', 'locked'].includes(status)) return res.status(400).json({ error: 'Trạng thái không hợp lệ' });
  if (req.params.id === req.user.id) return res.status(400).json({ error: 'Không thể tự khoá tài khoản của mình' });
  if (!(await loadManageable(req, res))) return;
  const patch = { status };
  if (status === 'locked') patch.activeSessions = [];
  const user = await db.update('users', req.params.id, patch);
  if (!user) return res.status(404).json({ error: 'Không tìm thấy' });
  await db.logActivity(req.user.id, 'user_status_change', { targetUser: req.params.id, status });
  if (status === 'active') await db.update('users', user.id, { approvedAt: user.approvedAt || new Date().toISOString() });
  // Duyệt kèm mở khoá học sinh đã mua (levelIds), chỉ mở đúng các khoá được chọn.
  if (status === 'active' && user.role === 'student' && Array.isArray(req.body.levelIds) && canGrantCourses(req.user)) await grantCourses(req.user, user, req.body.levelIds);
  res.json({ id: user.id, name: user.name, email: user.email, role: user.role, status: user.status });
}));

// Cấp lại mật khẩu tạm (học viên quên mật khẩu) - trả về 1 lần để admin gửi cho học viên.
// Gửi kèm { password } thì đặt đúng mật khẩu đó (VD quản trị chính đặt mật khẩu cho quản trị phụ).
router.post('/:id/reset-password', ...staff, asyncHandler(async (req, res) => {
  const target = await loadManageable(req, res);
  if (!target) return;
  const pw = typedPassword(req.body);
  if (pw.error) return res.status(400).json({ error: pw.error });
  const tempPassword = pw.value || svc.randomPassword();
  await db.update('users', target.id, { passwordHash: bcrypt.hashSync(tempPassword, 10), activeSessions: [] });
  await db.logActivity(req.user.id, 'user_reset_password', { targetUser: target.id });
  res.json({ email: target.email, tempPassword });
}));

// Sửa thông tin tài khoản (tên, email, điện thoại). Chỉ quản trị được đổi vai trò.
router.put('/:id', ...staff, asyncHandler(async (req, res) => {
  const target = await loadManageable(req, res);
  if (!target) return;
  const patch = {};
  if (req.body.name !== undefined) {
    const name = String(req.body.name).trim().slice(0, 100);
    if (!name) return res.status(400).json({ error: 'Vui lòng nhập họ tên' });
    patch.name = name;
  }
  // SĐT là tên đăng nhập: chuẩn hoá + không trùng tài khoản khác. Email không bắt buộc nhưng phải có SĐT hoặc email.
  if (req.body.phone !== undefined) {
    const phone = access.normalizePhone(req.body.phone);
    if (phone && !access.isValidPhone(phone)) return res.status(400).json({ error: 'Số điện thoại không hợp lệ' });
    const dup = phone ? await svc.findUserByPhone(phone) : null;
    if (dup && dup.id !== target.id) return res.status(409).json({ error: 'Số điện thoại đã được tài khoản khác sử dụng' });
    patch.phone = phone;
  }
  if (req.body.email !== undefined) {
    const email = access.normalizeEmail(req.body.email);
    if (email && !access.isValidEmail(email)) return res.status(400).json({ error: 'Email không hợp lệ' });
    const dup = email ? await svc.findUserByEmail(email) : null;
    if (dup && dup.id !== target.id) return res.status(409).json({ error: 'Email đã được tài khoản khác sử dụng' });
    patch.email = email;
  }
  const nextPhone = patch.phone !== undefined ? patch.phone : target.phone;
  const nextEmail = patch.email !== undefined ? patch.email : target.email;
  if (!nextPhone && !nextEmail) return res.status(400).json({ error: 'Tài khoản cần có số điện thoại hoặc email để đăng nhập' });
  if (req.body.role !== undefined && req.body.role !== target.role) {
    if (!canManageTeachers(req.user)) return res.status(403).json({ error: 'Chỉ quản trị viên được đổi vai trò' });
    if (!['teacher', 'student'].includes(req.body.role)) return res.status(400).json({ error: 'Chỉ đổi được thành giáo viên hoặc học sinh. Quyền quản trị chỉ dành cho email quản trị.' });
    if (target.id === req.user.id) return res.status(400).json({ error: 'Không thể tự đổi vai trò của mình' });
    patch.role = req.body.role;
    patch.activeSessions = []; // đăng xuất để nhận quyền mới
  }
  const user = await db.update('users', target.id, patch);
  await db.logActivity(req.user.id, 'user_update', { targetUser: target.id, fields: Object.keys(patch) });
  res.json({ id: user.id, name: user.name, email: user.email, phone: user.phone || '', role: user.role, status: user.status });
}));

router.get('/logs/all', requireAuth, requireRole('admin'), asyncHandler(async (req, res) => {
  res.json((await db.all('activityLogs')).slice(-300).reverse());
}));

module.exports = router;
