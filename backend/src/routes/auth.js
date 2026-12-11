const express = require('express');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const db = require('../db');
const { requireAuth, JWT_SECRET } = require('../middleware/auth');
const access = require('../utils/access');
const asyncHandler = require('../utils/asyncHandler');
const svc = require('../services/enrollmentService');

const router = express.Router();
const MAX_DEVICES = 2;
// TẠM THỜI: tài khoản admin đăng nhập chỉ bằng email, không cần mật khẩu (theo yêu cầu chủ site).
// Bật lại kiểm tra mật khẩu: đặt biến môi trường ADMIN_PASSWORDLESS=0 rồi khởi động lại backend.
const ADMIN_PASSWORDLESS = process.env.ADMIN_PASSWORDLESS !== '0';

// Không có đăng ký tự do: tài khoản học viên chỉ được tạo khi admin xác nhận thanh toán
// (routes/orders.js) hoặc cấp quyền thủ công (routes/enrollments.js).

async function issueSession(user, req) {
  const jti = crypto.randomUUID();
  const sessions = [...(user.activeSessions || [])];
  sessions.push({ jti, device: (req.headers['user-agent'] || 'unknown').slice(0, 120), ip: req.ip, createdAt: new Date().toISOString() });
  while (sessions.length > MAX_DEVICES) sessions.shift();
  await db.update('users', user.id, { activeSessions: sessions });
  return jwt.sign({ sub: user.id, jti, role: user.role }, JWT_SECRET, { expiresIn: '12h' });
}

router.post('/login', asyncHandler(async (req, res) => {
  // Tên đăng nhập: số điện thoại hoặc email (trường cũ `email` vẫn nhận để không hỏng bản app cũ).
  const { password } = req.body;
  const login = req.body.login ?? req.body.email;
  const user = await svc.findUserByLogin(login);
  const passwordless = ADMIN_PASSWORDLESS && user?.role === 'admin' && String(login).includes('@');
  if (!user || (!passwordless && !bcrypt.compareSync(String(password || ''), user.passwordHash))) {
    return res.status(401).json({ error: 'Sai số điện thoại/email hoặc mật khẩu' });
  }
  if (user.status === 'locked') return res.status(403).json({ error: 'Tài khoản đã bị khóa' });
  if (user.status === 'pending') {
    return res.status(403).json({ error: 'Tài khoản của bạn đang chờ quản trị viên duyệt. Bạn sẽ đăng nhập được sau khi được duyệt.', code: 'ACCOUNT_PENDING' });
  }
  if (!(await access.hasAnyAccess(user))) {
    return res.status(403).json({
      error: 'Tài khoản này chưa được cấp quyền truy cập khoá học nào. Vui lòng đăng ký/thanh toán một khoá học hoặc liên hệ quản trị viên.',
      code: 'NO_COURSE_ACCESS'
    });
  }
  const token = await issueSession(user, req);
  await db.logActivity(user.id, 'login', { ip: req.ip, passwordless });
  res.json({ token, user: { id: user.id, name: user.name, email: user.email || '', phone: user.phone || '', role: user.role } });
}));

// Tự đăng ký tài khoản học viên: tạo ở trạng thái "pending", chỉ đăng nhập được sau khi admin duyệt
// (trang Quản lý người dùng). Không tự đăng nhập, không cấp quyền khoá học.
const registerLimit = rateLimit({ windowMs: 60 * 60 * 1000, max: 10, message: { error: 'Bạn đăng ký quá nhiều lần, vui lòng thử lại sau.' } });
router.post('/register', registerLimit, asyncHandler(async (req, res) => {
  const name = String(req.body.name || '').trim().slice(0, 100);
  const email = access.normalizeEmail(req.body.email);
  const phone = access.normalizePhone(req.body.phone);
  const password = String(req.body.password || '');
  if (!name) return res.status(400).json({ error: 'Vui lòng nhập họ tên' });
  if (!access.isValidPhone(phone)) return res.status(400).json({ error: 'Vui lòng nhập số điện thoại hợp lệ (dùng để đăng nhập)' });
  if (email && !access.isValidEmail(email)) return res.status(400).json({ error: 'Email không hợp lệ (có thể để trống)' });
  if (password.length < 6) return res.status(400).json({ error: 'Mật khẩu tối thiểu 6 ký tự' });
  const [byPhone, byEmail] = await Promise.all([svc.findUserByPhone(phone), svc.findUserByEmail(email)]);
  const existing = byPhone || byEmail;
  if (existing) {
    const what = byPhone ? 'Số điện thoại' : 'Email';
    return res.status(409).json({
      error: existing.status === 'pending'
        ? `${what} này đã đăng ký và đang chờ quản trị viên duyệt.`
        : `${what} này đã có tài khoản. Vui lòng đăng nhập.`
    });
  }
  const user = await db.insert('users', {
    name, email, phone, passwordHash: bcrypt.hashSync(password, 10),
    role: 'student', status: 'pending', activeSessions: [], registeredAt: new Date().toISOString()
  });
  await db.logActivity(user.id, 'register', { email, phone });
  res.status(201).json({ pending: true, email, phone });
}));

router.post('/logout', requireAuth, asyncHandler(async (req, res) => {
  const user = await db.find('users', req.user.id);
  const sessions = (user.activeSessions || []).filter((s) => s.jti !== req.jti);
  await db.update('users', user.id, { activeSessions: sessions });
  res.json({ success: true });
}));

router.get('/me', requireAuth, (req, res) => res.json(req.user));

// Người dùng tự đổi mật khẩu (mọi vai trò). Giữ phiên hiện tại, đăng xuất các thiết bị khác.
router.post('/change-password', requireAuth, asyncHandler(async (req, res) => {
  const currentPassword = String(req.body.currentPassword || '');
  const newPassword = String(req.body.newPassword || '');
  const user = await db.find('users', req.user.id);
  if (!user || !bcrypt.compareSync(currentPassword, user.passwordHash)) {
    return res.status(400).json({ error: 'Mật khẩu hiện tại không đúng' });
  }
  if (newPassword.length < 6 || newPassword.length > 128) {
    return res.status(400).json({ error: 'Mật khẩu mới phải từ 6 đến 128 ký tự' });
  }
  if (newPassword === currentPassword) {
    return res.status(400).json({ error: 'Mật khẩu mới phải khác mật khẩu hiện tại' });
  }
  const sessions = (user.activeSessions || []).filter((s) => s.jti === req.jti);
  await db.update('users', user.id, { passwordHash: bcrypt.hashSync(newPassword, 10), activeSessions: sessions });
  await db.logActivity(user.id, 'change_password', { ip: req.ip });
  res.json({ success: true });
}));

// ---------- Quên mật khẩu: tự lấy lại qua email ----------
// 1) POST /forgot-password {email}: nếu email có tài khoản -> gửi mail kèm link đặt lại
//    (token ngẫu nhiên, DB chỉ lưu SHA-256 của token, hết hạn sau 30 phút, dùng 1 lần).
//    Luôn trả cùng 1 câu trả lời để không lộ email nào có tài khoản.
// 2) POST /reset-password {token, password}: đổi mật khẩu, đăng xuất mọi thiết bị.
const mailer = require('../services/mailer');
const RESET_TTL_MS = 30 * 60 * 1000;
const hashToken = (t) => crypto.createHash('sha256').update(String(t)).digest('hex');
const forgotLimit = rateLimit({ windowMs: 15 * 60 * 1000, max: 5, message: { error: 'Bạn yêu cầu quá nhiều lần, vui lòng thử lại sau 15 phút.' } });
const resetLimit = rateLimit({ windowMs: 15 * 60 * 1000, max: 20, message: { error: 'Thử quá nhiều lần, vui lòng thử lại sau.' } });

// Link trong mail trỏ về đúng trang web người dùng đang mở (nếu nằm trong FRONTEND_URL).
function frontendBase(req) {
  const allowed = (process.env.FRONTEND_URL || '').split(',').map((s) => s.trim().replace(/\/$/, '')).filter(Boolean);
  const origin = String(req.headers.origin || '').replace(/\/$/, '');
  if (origin && allowed.includes(origin)) return origin;
  return allowed[0] || origin || 'http://localhost:5173';
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

router.post('/forgot-password', forgotLimit, asyncHandler(async (req, res) => {
  // Nhận SĐT hoặc email; link luôn gửi về email của tài khoản.
  const login = String(req.body.login ?? req.body.email ?? '').trim();
  const byEmail = login.includes('@');
  if (byEmail ? !access.isValidEmail(login) : !access.isValidPhone(login)) return res.status(400).json({ error: 'Vui lòng nhập số điện thoại hoặc email hợp lệ' });
  if (!mailer.isConfigured() && process.env.MAIL_DEV_LOG !== '1') {
    return res.status(503).json({ error: 'Hệ thống chưa bật gửi email. Vui lòng liên hệ quản trị viên để được cấp lại mật khẩu.' });
  }
  const done = () => res.json({ success: true });
  const user = await svc.findUserByLogin(login);
  if (!user || user.status === 'locked' || !user.email) return done();
  // Chống gửi dồn: mỗi tài khoản tối đa 1 mail/phút.
  const last = user.passwordResetRequestedAt ? Date.parse(user.passwordResetRequestedAt) : 0;
  if (Date.now() - last < 60 * 1000) return done();

  const token = crypto.randomBytes(32).toString('hex');
  const now = new Date();
  await db.update('users', user.id, {
    passwordResetHash: hashToken(token),
    passwordResetExpires: new Date(now.getTime() + RESET_TTL_MS).toISOString(),
    passwordResetRequestedAt: now.toISOString()
  });
  const link = `${frontendBase(req)}/dat-lai-mat-khau?token=${token}`;
  const name = escapeHtml(user.name || 'bạn');
  try {
    await mailer.sendMail({
      to: user.email,
      subject: 'HSK 360 - Đặt lại mật khẩu',
      text: `Xin chào ${user.name || 'bạn'},\n\nBạn (hoặc ai đó) vừa yêu cầu đặt lại mật khẩu tài khoản HSK 360.\nMở link sau để tạo mật khẩu mới (hết hạn sau 30 phút):\n${link}\n\nNếu không phải bạn yêu cầu, hãy bỏ qua email này - mật khẩu hiện tại vẫn giữ nguyên.`,
      html: `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#222;max-width:520px">
        <p>Xin chào <b>${name}</b>,</p>
        <p>Bạn (hoặc ai đó) vừa yêu cầu đặt lại mật khẩu tài khoản <b>HSK 360</b>.</p>
        <p style="margin:24px 0"><a href="${link}" style="background:#e53935;color:#fff;text-decoration:none;padding:12px 22px;border-radius:8px;font-weight:bold;display:inline-block">Đặt lại mật khẩu</a></p>
        <p style="font-size:13px;color:#666">Link hết hạn sau 30 phút và chỉ dùng được 1 lần. Nếu nút không bấm được, chép link này vào trình duyệt:<br><span style="word-break:break-all">${link}</span></p>
        <p style="font-size:13px;color:#666">Nếu không phải bạn yêu cầu, hãy bỏ qua email này - mật khẩu hiện tại vẫn giữ nguyên.</p>
      </div>`
    });
  } catch (err) {
    console.error('[forgot-password] gửi mail lỗi:', err?.response?.data || err.message);
    await db.update('users', user.id, { passwordResetRequestedAt: null });
    return res.status(502).json({ error: 'Không gửi được email lúc này, vui lòng thử lại sau ít phút.' });
  }
  await db.logActivity(user.id, 'forgot_password_request', { ip: req.ip });
  done();
}));

router.post('/reset-password', resetLimit, asyncHandler(async (req, res) => {
  const token = String(req.body.token || '');
  const password = String(req.body.password || '');
  if (password.length < 6 || password.length > 128) return res.status(400).json({ error: 'Mật khẩu mới phải từ 6 đến 128 ký tự' });
  const invalid = () => res.status(400).json({ error: 'Link đặt lại mật khẩu không hợp lệ hoặc đã hết hạn. Vui lòng yêu cầu gửi lại email.', code: 'RESET_TOKEN_INVALID' });
  if (!/^[a-f0-9]{64}$/.test(token)) return invalid();
  const h = hashToken(token);
  const user = (await db.findWhere('users', (u) => u.passwordResetHash === h))[0];
  if (!user || !user.passwordResetExpires || Date.parse(user.passwordResetExpires) < Date.now()) return invalid();
  await db.update('users', user.id, {
    passwordHash: bcrypt.hashSync(password, 10),
    activeSessions: [],
    passwordResetHash: null, passwordResetExpires: null, passwordResetRequestedAt: null
  });
  await db.logActivity(user.id, 'reset_password_via_email', { ip: req.ip });
  res.json({ success: true, email: user.email || '', phone: user.phone || '' });
}));

module.exports = router;
