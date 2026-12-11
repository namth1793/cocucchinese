const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../db');
const { requireAuth, requireRole } = require('../middleware/auth');
const svc = require('../services/enrollmentService');
const access = require('../utils/access');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();
const staff = [requireAuth, requireRole('admin', 'teacher')];

// Phân quyền quản lý tài khoản:
//  - Quản trị (admin): quản lý mọi tài khoản (giáo viên, quản trị, học sinh).
//  - Giáo viên: chỉ quản lý tài khoản học sinh (duyệt đăng ký, khoá/mở, cấp lại MK, sửa thông tin).
function canManage(actor, target) {
  if (!actor || !target) return false;
  if (actor.role === 'admin') return true;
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
    id: u.id, name: u.name, email: u.email, phone: u.phone || '', role: u.role,
    status: u.status, sessions: (u.activeSessions || []).length, createdAt: u.createdAt
  }));
  res.json(users);
}));

router.post('/', ...staff, asyncHandler(async (req, res) => {
  const { name, password } = req.body;
  const email = access.normalizeEmail(req.body.email);
  const phone = access.normalizePhone(req.body.phone);
  // Giáo viên chỉ tạo được tài khoản học sinh.
  const role = req.user.role === 'admin' && ['admin', 'teacher'].includes(req.body.role) ? req.body.role : 'student';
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
  res.json({ id: user.id, name: user.name, email: user.email, role: user.role, status: user.status });
}));

// Cấp lại mật khẩu tạm (học viên quên mật khẩu) - trả về 1 lần để admin gửi cho học viên.
router.post('/:id/reset-password', ...staff, asyncHandler(async (req, res) => {
  const target = await loadManageable(req, res);
  if (!target) return;
  const tempPassword = svc.randomPassword();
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
    if (req.user.role !== 'admin') return res.status(403).json({ error: 'Chỉ quản trị viên được đổi vai trò' });
    if (!['admin', 'teacher', 'student'].includes(req.body.role)) return res.status(400).json({ error: 'Vai trò không hợp lệ' });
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
