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
const { vietQrPayload } = require('../utils/vietqr');

const router = express.Router();

const { normalizePhone } = access;

// Tài khoản nhận học phí. Biến môi trường BANK_* (Railway) ghi đè nếu có.
const DEFAULT_BANK = { name: 'Vietcombank', account: '0611001980457', accountName: 'HOANG DUC LONG', bin: '970436' };
// Mã BIN (NAPAS) của vài ngân hàng hay dùng - để tự tạo mã VietQR khi chỉ khai báo BANK_NAME.
const BANK_BINS = {
  vietcombank: '970436', vcb: '970436', vietinbank: '970415', bidv: '970418', agribank: '970405',
  techcombank: '970407', mbbank: '970422', mb: '970422', acb: '970416', vpbank: '970432', tpbank: '970423',
  sacombank: '970403', vib: '970441', shb: '970443', hdbank: '970437', ocb: '970448', msb: '970426'
};

function bankConfig() {
  const envAccount = (process.env.BANK_ACCOUNT || '').trim();
  if (!envAccount) return DEFAULT_BANK;
  const name = (process.env.BANK_NAME || '').trim();
  const key = name.toLowerCase().replace(/[^a-z]/g, '');
  return {
    name, account: envAccount, accountName: (process.env.BANK_ACCOUNT_NAME || '').trim(),
    bin: (process.env.BANK_BIN || '').trim() || BANK_BINS[key] || ''
  };
}

function paymentInfo(order) {
  const bank = bankConfig();
  return {
    bankName: bank.name,
    accountNumber: bank.account,
    accountName: bank.accountName,
    transferContent: order.code,
    note: process.env.PAYMENT_NOTE || '',
    // Mã VietQR có sẵn số tiền + nội dung CK = mã đơn: quét bằng app ngân hàng là chuyển đúng.
    qr: vietQrPayload({ bin: bank.bin, account: bank.account, amount: order.amount, info: order.code })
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
  // SĐT bắt buộc và là tên đăng nhập của tài khoản; email không bắt buộc (có thì đăng nhập bằng email cũng được).
  const email = access.normalizeEmail(req.body && req.body.email);
  const phone = normalizePhone(req.body && req.body.phone);
  if (!name || !String(name).trim()) return res.status(400).json({ error: 'Vui lòng nhập họ tên' });
  if (!access.isValidPhone(phone)) return res.status(400).json({ error: 'Vui lòng nhập số điện thoại hợp lệ' });
  if (email && !access.isValidEmail(email)) return res.status(400).json({ error: 'Email không hợp lệ (có thể để trống)' });
  const level = await db.find('levels', levelId);
  if (!level || typeof level.price !== 'number' || level.listed === false) {
    return res.status(404).json({ error: 'Khoá học không tồn tại hoặc chưa mở đăng ký' });
  }
  const { user: existingUser, conflict } = await svc.findUserByContact({ phone, email });
  if (conflict) {
    return res.status(409).json({ error: 'Số điện thoại và email này đang thuộc 2 tài khoản khác nhau. Hãy dùng đúng SĐT/email của tài khoản bạn đã có, hoặc liên hệ trung tâm.' });
  }
  if (existingUser && existingUser.role !== 'student') {
    return res.status(409).json({ error: 'Số điện thoại/email này thuộc tài khoản giáo viên hoặc quản trị.' });
  }
  if (!existingUser && (!password || String(password).length < 6)) {
    return res.status(400).json({ error: 'Vui lòng đặt mật khẩu tối thiểu 6 ký tự để đăng nhập bằng số điện thoại sau khi thanh toán' });
  }
  if (existingUser) {
    const has = (await db.findWhere('enrollments', (e) => e.userId === existingUser.id && e.levelId === level.id && access.ACTIVE_STATUSES.includes(e.status)))[0];
    if (has) return res.status(409).json({ error: 'Tài khoản của bạn đã có quyền học khoá này. Hãy đăng nhập bằng số điện thoại để học.' });
  }

  // Cùng SĐT + cùng khoá đang chờ thanh toán -> dùng lại đơn cũ, tránh tạo trùng.
  const newHash = !existingUser && password ? bcrypt.hashSync(String(password), 10) : null;
  const pending = (await db.findWhere('orders', (o) => o.levelId === level.id && o.status === 'pending'
    && normalizePhone(o.phone) === phone))[0];
  if (pending) {
    // Gửi lại form: cập nhật thông tin + mật khẩu mới nhất (đơn chưa xác nhận nên chưa có tài khoản).
    const profile = attendance.cleanProfile(req.body);
    const patch = { name: String(name).trim(), email: email || pending.email || '' };
    if (Object.keys(profile).length) patch.profile = { ...pending.profile, ...profile };
    if (newHash) patch.passwordHash = newHash;
    return res.status(200).json(await publicOrder(await db.update('orders', pending.id, patch)));
  }

  const order = await db.insert('orders', {
    code: await newOrderCode(),
    levelId: level.id, amount: level.price,
    name: String(name).trim(), email, phone, note: String(note || '').slice(0, 500),
    profile: attendance.cleanProfile(req.body), // ngày sinh, phụ huynh... để đưa vào danh sách điểm danh
    // Mật khẩu chỉ dùng khi SĐT/email chưa có tài khoản; chỉ lưu dạng băm.
    passwordHash: newHash,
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

  // Luôn tạo/gắn tài khoản theo SĐT của đơn (SĐT = tên đăng nhập). Đơn chưa có email thì admin
  // có thể nhập thêm email lúc xác nhận để học viên đăng nhập bằng email cũng được.
  const extraEmail = access.normalizeEmail(req.body && req.body.email);
  if (!order.email && extraEmail && !access.isValidEmail(extraEmail)) return res.status(400).json({ error: 'Email không hợp lệ' });
  const email = order.email || extraEmail || '';
  const phone = normalizePhone(order.phone);
  if (!phone && !email) return res.status(400).json({ error: 'Đơn này không có SĐT/email để tạo tài khoản' });
  const { user: existing, conflict } = await svc.findUserByContact({ phone, email });
  if (conflict) return res.status(409).json({ error: 'SĐT và email của đơn đang thuộc 2 tài khoản khác nhau. Hãy sửa lại một trong hai tài khoản ở mục Tài khoản rồi xác nhận lại.' });
  if (existing && existing.role !== 'student') {
    return res.status(400).json({ error: 'SĐT/email này thuộc tài khoản giáo viên/quản trị, không thể cấp quyền học viên' });
  }
  const { user, created, tempPassword } = await svc.ensureStudent({ name: order.name, email, phone, passwordHash: order.passwordHash });
  const enrollment = await svc.grantEnrollment({ user, levelId: order.levelId, orderId: order.id, grantedBy: req.user.id });
  const updated = await db.update('orders', order.id, {
    status: 'paid', paidAt: new Date().toISOString(), confirmedBy: req.user.id, userId: user.id,
    email,
    passwordHash: null // đã chuyển sang tài khoản, không giữ lại
  });
  // Lỗi hàng chờ điểm danh không được làm hỏng việc cấp quyền học đã xong ở trên.
  await attendance.enqueueOrder(updated, level).catch((e) => console.error('Hàng chờ điểm danh:', e.message));
  await db.logActivity(req.user.id, 'order_confirm', { orderId: order.id, email, phone: order.phone, levelId: order.levelId });
  res.json({ order: await adminView(updated), enrollment, accountCreated: created, tempPassword, loginPhone: user.phone || '', loginEmail: user.email || '' });
}));

router.post('/:id/reject', requireAuth, requireRole('admin'), asyncHandler(async (req, res) => {
  const order = await db.find('orders', req.params.id);
  if (!order) return res.status(404).json({ error: 'Không tìm thấy đơn' });
  if (order.status === 'paid') return res.status(409).json({ error: 'Đơn đã thanh toán, hãy thu hồi quyền ở mục Học viên' });
  const updated = await db.update('orders', order.id, { status: 'rejected', passwordHash: null, adminNote: String((req.body && req.body.note) || '') });
  res.json(await adminView(updated));
}));

module.exports = router;
