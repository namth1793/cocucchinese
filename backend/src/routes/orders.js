const express = require('express');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const rateLimit = require('express-rate-limit');
const db = require('../db');
const { requireAuth, requireRole } = require('../middleware/auth');
const access = require('../utils/access');
const svc = require('../services/enrollmentService');
const attendance = require('../services/attendanceQueue');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// SĐT Việt Nam/quốc tế: 9-15 chữ số sau khi bỏ khoảng trắng, dấu chấm, gạch, ngoặc, dấu +.
const normalizePhone = (p) => String(p || '').replace(/[\s.\-()]/g, '').trim();
const PHONE_RE = /^\+?\d{9,15}$/;

function paymentInfo(order) {
  return {
    bankName: process.env.BANK_NAME || '',
    accountNumber: process.env.BANK_ACCOUNT || '',
    accountName: process.env.BANK_ACCOUNT_NAME || '',
    transferContent: order.code,
    note: process.env.PAYMENT_NOTE || ''
  };
}

/** Bản trả về cho người mua (không có password hash / dữ liệu nội bộ). */
async function publicOrder(order) {
  const level = await db.find('levels', order.levelId);
  return {
    code: order.code, status: order.status, amount: order.amount,
    courseName: level ? level.name : '', name: order.name, email: order.email || '', phone: order.phone || '',
    createdAt: order.createdAt,
    payment: paymentInfo(order)
  };
}

async function newOrderCode() {
  for (;;) {
    const code = 'HSK' + crypto.randomBytes(3).toString('hex').toUpperCase();
    if (!(await db.findWhere('orders', (o) => o.code === code))[0]) return code;
  }
}

// --- Công khai: học viên đăng ký mua khoá ---------------------------------
const createLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, max: 20,
  message: { error: 'Bạn thao tác quá nhiều lần, vui lòng thử lại sau.' }
});

router.post('/', createLimiter, asyncHandler(async (req, res) => {
  const { levelId, name, note, password } = req.body || {};
  // SĐT bắt buộc, email không bắt buộc (có email thì mới tạo được tài khoản học online).
  const email = access.normalizeEmail(req.body && req.body.email);
  const phone = normalizePhone(req.body && req.body.phone);
  if (!name || !String(name).trim()) return res.status(400).json({ error: 'Vui lòng nhập họ tên' });
  if (!PHONE_RE.test(phone)) return res.status(400).json({ error: 'Vui lòng nhập số điện thoại hợp lệ' });
  if (email && !EMAIL_RE.test(email)) return res.status(400).json({ error: 'Email không hợp lệ (có thể để trống)' });
  const level = await db.find('levels', levelId);
  if (!level || typeof level.price !== 'number' || level.listed === false) {
    return res.status(404).json({ error: 'Khoá học không tồn tại hoặc chưa mở đăng ký' });
  }
  const existingUser = email ? await svc.findUserByEmail(email) : null;
  if (email && !existingUser && (!password || String(password).length < 6)) {
    return res.status(400).json({ error: 'Vui lòng đặt mật khẩu tối thiểu 6 ký tự để đăng nhập sau khi thanh toán' });
  }
  if (existingUser) {
    const has = (await db.findWhere('enrollments', (e) => e.userId === existingUser.id && e.levelId === level.id && access.ACTIVE_STATUSES.includes(e.status)))[0];
    if (has) return res.status(409).json({ error: 'Email này đã có quyền truy cập khoá học này. Hãy đăng nhập để học.' });
  }

  // Cùng email + cùng khoá đang chờ thanh toán -> dùng lại đơn cũ, tránh tạo trùng.
  // Không có email thì nhận diện theo SĐT.
  const pending = (await db.findWhere('orders', (o) => o.levelId === level.id && o.status === 'pending'
    && (email ? o.email === email : !o.email && normalizePhone(o.phone) === phone)))[0];
  if (pending) {
    // Gửi lại form: cập nhật thông tin mới nhất cho danh sách điểm danh.
    const profile = attendance.cleanProfile(req.body);
    const changed = Object.keys(profile).length ? await db.update('orders', pending.id, { profile: { ...pending.profile, ...profile } }) : pending;
    return res.status(200).json(await publicOrder(changed));
  }

  const order = await db.insert('orders', {
    code: await newOrderCode(),
    levelId: level.id, amount: level.price,
    name: String(name).trim(), email, phone, note: String(note || '').slice(0, 500),
    profile: attendance.cleanProfile(req.body), // ngày sinh, phụ huynh... để đưa vào danh sách điểm danh
    // Mật khẩu chỉ dùng khi email chưa có tài khoản; chỉ lưu dạng băm.
    passwordHash: email && !existingUser && password ? bcrypt.hashSync(String(password), 10) : null,
    status: 'pending'
  });
  res.status(201).json(await publicOrder(order));
}));

// Tra cứu trạng thái đơn bằng mã đơn (mã ngẫu nhiên, đồng thời là nội dung chuyển khoản).
router.get('/lookup/:code', asyncHandler(async (req, res) => {
  const order = (await db.findWhere('orders', (o) => o.code === String(req.params.code).toUpperCase()))[0];
  if (!order) return res.status(404).json({ error: 'Không tìm thấy đơn đăng ký' });
  res.json(await publicOrder(order));
}));

// --- Admin: xác nhận thanh toán / từ chối ---------------------------------
async function adminView(order) {
  const level = await db.find('levels', order.levelId);
  const { passwordHash, ...rest } = order;
  return { ...rest, courseName: level ? level.name : '(đã xoá)', hasChosenPassword: !!passwordHash };
}

router.get('/', requireAuth, requireRole('admin'), asyncHandler(async (req, res) => {
  let items = await db.all('orders');
  if (req.query.status) items = items.filter((o) => o.status === req.query.status);
  res.json(await Promise.all([...items].reverse().map(adminView)));
}));

router.post('/:id/confirm', requireAuth, requireRole('admin'), asyncHandler(async (req, res) => {
  const order = await db.find('orders', req.params.id);
  if (!order) return res.status(404).json({ error: 'Không tìm thấy đơn' });
  if (order.status === 'paid') return res.status(409).json({ error: 'Đơn này đã được xác nhận trước đó' });
  const level = await db.find('levels', order.levelId);
  if (!level) return res.status(400).json({ error: 'Khoá học của đơn này không còn tồn tại' });

  // Đơn không có email: admin có thể nhập email lúc xác nhận để tạo tài khoản học online;
  // bỏ trống -> chỉ ghi nhận đã thanh toán + đưa vào danh sách điểm danh (học trực tiếp).
  const extraEmail = access.normalizeEmail(req.body && req.body.email);
  if (!order.email && extraEmail && !EMAIL_RE.test(extraEmail)) return res.status(400).json({ error: 'Email không hợp lệ' });
  const email = order.email || extraEmail || '';
  let user = null, created = false, tempPassword = null, enrollment = null;
  if (email) {
    const existing = await svc.findUserByEmail(email);
    if (existing && existing.role !== 'student') {
      return res.status(400).json({ error: 'Email này thuộc tài khoản giáo viên/quản trị, không thể cấp quyền học viên' });
    }
    ({ user, created, tempPassword } = await svc.ensureStudent({ name: order.name, email, passwordHash: order.passwordHash }));
    enrollment = await svc.grantEnrollment({ user, levelId: order.levelId, orderId: order.id, grantedBy: req.user.id });
  }
  const updated = await db.update('orders', order.id, {
    status: 'paid', paidAt: new Date().toISOString(), confirmedBy: req.user.id, userId: user ? user.id : null,
    email,
    passwordHash: null // đã chuyển sang tài khoản, không giữ lại
  });
  // Lỗi hàng chờ điểm danh không được làm hỏng việc cấp quyền học đã xong ở trên.
  await attendance.enqueueOrder(updated, level).catch((e) => console.error('Hàng chờ điểm danh:', e.message));
  await db.logActivity(req.user.id, 'order_confirm', { orderId: order.id, email, phone: order.phone, levelId: order.levelId });
  res.json({ order: await adminView(updated), enrollment, accountCreated: created, tempPassword, noAccount: !user });
}));

router.post('/:id/reject', requireAuth, requireRole('admin'), asyncHandler(async (req, res) => {
  const order = await db.find('orders', req.params.id);
  if (!order) return res.status(404).json({ error: 'Không tìm thấy đơn' });
  if (order.status === 'paid') return res.status(409).json({ error: 'Đơn đã thanh toán, hãy thu hồi quyền ở mục Học viên' });
  const updated = await db.update('orders', order.id, { status: 'rejected', passwordHash: null, adminNote: String((req.body && req.body.note) || '') });
  res.json(await adminView(updated));
}));

module.exports = router;
