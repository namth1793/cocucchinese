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
// Admin đăng nhập BẮT BUỘC có mật khẩu (mật khẩu đặt / đổi qua mã gửi về email admin).
// Chỉ khi cần cứu hộ mới tạm bật đăng nhập không mật khẩu: ADMIN_PASSWORDLESS=1 (không nên để lâu).
const ADMIN_PASSWORDLESS = process.env.ADMIN_PASSWORDLESS === '1';

// Học viên tự đăng ký (POST /register) là vào học được ngay các khoá đang mở; khoá admin đã khoá chỉ mở
// khi xác nhận thanh toán (routes/orders.js) hoặc cấp quyền thủ công (routes/enrollments.js, users.js).

// Học viên đăng nhập 1 lần là thiết bị đó được nhớ mãi (10 năm). Phiên chỉ mất khi đăng xuất, đổi / cấp lại mật khẩu,
// bị khoá, hoặc đăng nhập ở thiết bị thứ 3 (activeSessions) - xem thêm phần "Nhớ đăng nhập" bên dưới.
// Quản trị / giáo viên sửa được dữ liệu nên vẫn hết hạn sau 12 giờ.
const STUDENT_SESSION_TTL = '3650d';
const STAFF_SESSION_TTL = '12h';
function signSession(user, jti) {
  const role = access.effectiveRole(user);
  return jwt.sign({ sub: user.id, jti, role }, JWT_SECRET, { expiresIn: role === 'student' ? STUDENT_SESSION_TTL : STAFF_SESSION_TTL });
}

async function issueSession(user, req) {
  const jti = crypto.randomUUID();
  const sessions = [...(user.activeSessions || [])];
  sessions.push({ jti, device: (req.headers['user-agent'] || 'unknown').slice(0, 120), ip: req.ip, createdAt: new Date().toISOString() });
  while (sessions.length > MAX_DEVICES) sessions.shift();
  await db.update('users', user.id, { activeSessions: sessions });
  return signSession(user, jti);
}

router.post('/login', asyncHandler(async (req, res) => {
  // Tên đăng nhập: số điện thoại hoặc email (trường cũ `email` vẫn nhận để không hỏng bản app cũ).
  const { password } = req.body;
  const login = req.body.login ?? req.body.email;
  const user = await svc.findUserByLogin(login);
  const passwordless = ADMIN_PASSWORDLESS && user?.role === 'admin' && access.isAdminEmail(user.email) && String(login).includes('@');
  if (!user || (!passwordless && !bcrypt.compareSync(String(password || ''), user.passwordHash))) {
    return res.status(401).json({ error: 'Sai số điện thoại/email hoặc mật khẩu' });
  }
  if (user.status === 'locked') return res.status(403).json({ error: 'Tài khoản đã bị khóa' });
  if (user.status === 'pending') {
    return res.status(403).json({ error: 'Tài khoản của bạn đang chờ giáo viên duyệt. Bạn sẽ đăng nhập được sau khi được duyệt.', code: 'ACCOUNT_PENDING' });
  }
  if (!(await access.hasAnyAccess(user))) {
    return res.status(403).json({
      error: 'Tài khoản này chưa được cấp quyền truy cập khoá học nào. Vui lòng đăng ký/thanh toán một khoá học hoặc liên hệ quản trị viên.',
      code: 'NO_COURSE_ACCESS'
    });
  }
  const token = await issueSession(user, req);
  await db.logActivity(user.id, 'login', { ip: req.ip, passwordless });
  res.json({ token, user: publicUser(user) });
}));

function publicUser(user) {
  return { id: user.id, name: user.name, email: user.email || '', phone: user.phone || '', role: access.effectiveRole(user), isMainAdmin: access.isMainAdmin(user), isSubAdmin: access.isSubAdmin(user), perms: access.adminPerms(user) };
}

// ---------- Đăng nhập / đăng ký bằng Google ("Tiếp tục với Google") ----------
// Trang đăng nhập dùng Google Identity Services, nhận về 1 ID token (JWT do Google ký) rồi gửi lên đây.
// Server hỏi lại Google (tokeninfo) để chắc token thật, đúng ứng dụng (aud = GOOGLE_CLIENT_ID), email đã xác minh.
// - Email đã có tài khoản học viên -> đăng nhập theo đúng luật cũ (chờ duyệt / bị khoá / chưa có khoá học).
// - Email chưa có tài khoản -> tạo tài khoản học viên dùng được NGAY (không chờ duyệt): vào web, học các
//   bài/khoá miễn phí; tài liệu khoá học chỉ mở khi admin cấp quyền khoá (học viên nhắn Zalo admin).
// - Tài khoản quản trị / giáo viên KHÔNG đăng nhập bằng Google: vẫn bắt buộc mật khẩu.
const GOOGLE_CLIENT_ID = String(process.env.GOOGLE_CLIENT_ID || '').trim();
const googleLimit = rateLimit({ windowMs: 15 * 60 * 1000, max: 30, message: { error: 'Thử quá nhiều lần, vui lòng thử lại sau.' } });

async function verifyGoogleIdToken(idToken) {
  const axios = require('axios');
  let info;
  try {
    ({ data: info } = await axios.get('https://oauth2.googleapis.com/tokeninfo', { params: { id_token: idToken }, timeout: 8000 }));
  } catch (e) {
    if (e.response && e.response.status === 400) return null; // token sai / hết hạn
    throw e;
  }
  const issOk = info.iss === 'accounts.google.com' || info.iss === 'https://accounts.google.com';
  const verified = info.email_verified === true || info.email_verified === 'true';
  if (!issOk || info.aud !== GOOGLE_CLIENT_ID || !verified || !info.email || !info.sub) return null;
  if (Number(info.exp) * 1000 < Date.now()) return null;
  return { sub: String(info.sub), email: access.normalizeEmail(info.email), name: String(info.name || '').trim().slice(0, 100) };
}

router.post('/google', googleLimit, asyncHandler(async (req, res) => {
  if (!GOOGLE_CLIENT_ID) return res.status(503).json({ error: 'Đăng nhập bằng Google chưa được bật. Vui lòng đăng nhập bằng số điện thoại.' });
  const idToken = String(req.body.credential || '');
  if (!idToken || idToken.length > 4096) return res.status(400).json({ error: 'Thiếu thông tin đăng nhập Google' });
  const g = await verifyGoogleIdToken(idToken);
  if (!g) return res.status(401).json({ error: 'Không xác minh được tài khoản Google, vui lòng thử lại.' });

  let user = (await db.findWhere('users', (u) => u.googleId === g.sub))[0] || await svc.findUserByEmail(g.email);
  if (user && user.role !== 'student') {
    return res.status(403).json({ error: 'Tài khoản quản trị/giáo viên vui lòng đăng nhập bằng email và mật khẩu.' });
  }
  if (!user) {
    user = await db.insert('users', {
      name: g.name || g.email.split('@')[0], email: g.email, phone: '',
      // Mật khẩu ngẫu nhiên không ai biết: muốn đăng nhập bằng mật khẩu thì dùng "Quên mật khẩu" (mã gửi về Gmail).
      passwordHash: bcrypt.hashSync(crypto.randomBytes(24).toString('hex'), 10),
      role: 'student', status: 'active', activeSessions: [], registeredAt: new Date().toISOString(),
      approvedAt: new Date().toISOString(), googleId: g.sub, registeredVia: 'google', wantedLevelId: null
    });
    await db.logActivity(user.id, 'register', { email: g.email, via: 'google' });
  } else if (!user.googleId) {
    const patch = { googleId: g.sub };
    // Tài khoản tự đăng ký chưa xác minh email: Google vừa chứng minh ai là chủ thật của email này, nên bỏ mật khẩu
    // và phiên cũ (phòng khi người khác đã đăng ký trước bằng email của họ).
    if (user.emailVerified === false) {
      Object.assign(patch, { emailVerified: true, activeSessions: [], passwordHash: bcrypt.hashSync(crypto.randomBytes(24).toString('hex'), 10) });
    }
    user = await db.update('users', user.id, patch) || { ...user, ...patch };
  }
  if (user.status === 'locked') return res.status(403).json({ error: 'Tài khoản đã bị khóa' });
  if (user.status === 'pending') {
    return res.status(403).json({ error: 'Tài khoản của bạn đang chờ giáo viên duyệt. Bạn sẽ đăng nhập được sau khi được duyệt.', code: 'ACCOUNT_PENDING', email: user.email });
  }
  if (!(await access.hasAnyAccess(user))) {
    return res.status(403).json({
      error: 'Tài khoản này chưa được cấp quyền truy cập khoá học nào. Vui lòng đăng ký/thanh toán một khoá học hoặc liên hệ quản trị viên.',
      code: 'NO_COURSE_ACCESS'
    });
  }
  const token = await issueSession(user, req);
  await db.logActivity(user.id, 'login', { ip: req.ip, via: 'google' });
  res.json({ token, user: publicUser(user) });
}));

// Tự đăng ký tài khoản học viên: bắt buộc email (tên đăng nhập, xem lại điểm), SĐT không bắt buộc.
// Tài khoản dùng được ngay và đăng nhập luôn, không chờ duyệt. Không cấp quyền khoá nào: khoá admin đã khoá vẫn khoá.
const registerLimit = rateLimit({ windowMs: 60 * 60 * 1000, max: 10, message: { error: 'Bạn đăng ký quá nhiều lần, vui lòng thử lại sau.' } });
router.post('/register', registerLimit, asyncHandler(async (req, res) => {
  const name = String(req.body.name || '').trim().slice(0, 100);
  const email = access.normalizeEmail(req.body.email);
  const phone = access.normalizePhone(req.body.phone);
  const password = String(req.body.password || '');
  if (!name) return res.status(400).json({ error: 'Vui lòng nhập họ tên' });
  if (!email) return res.status(400).json({ error: 'Vui lòng nhập email (dùng để đăng nhập và xem lại điểm)' });
  if (!access.isValidEmail(email)) return res.status(400).json({ error: 'Email không hợp lệ' });
  if (phone && !access.isValidPhone(phone)) return res.status(400).json({ error: 'Số điện thoại không hợp lệ (có thể để trống)' });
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
  // Khoá học sinh muốn học (không bắt buộc) - để trung tâm biết khi mở khoá.
  const wanted = req.body.wantedLevelId ? await db.find('levels', String(req.body.wantedLevelId)) : null;
  const user = await db.insert('users', {
    name, email, phone, passwordHash: bcrypt.hashSync(password, 10),
    role: 'student', status: 'active', activeSessions: [], registeredAt: new Date().toISOString(),
    registeredVia: 'email', emailVerified: false,
    wantedLevelId: wanted ? wanted.id : null
  });
  await db.logActivity(user.id, 'register', { email, phone });
  const token = await issueSession(user, req);
  res.status(201).json({ token, user: publicUser(user) });
}));

router.post('/logout', requireAuth, asyncHandler(async (req, res) => {
  const user = await db.find('users', req.user.id);
  const sessions = (user.activeSessions || []).filter((s) => s.jti !== req.jti);
  await db.update('users', user.id, { activeSessions: sessions });
  res.json({ success: true });
}));

// ---------- Nhớ đăng nhập của học viên bằng cookie ----------
// Safari xoá localStorage của trang nếu 7 ngày không ghé, nên phiên còn được giữ thêm trong cookie do server đặt.
// Web gọi các API này qua https://hsk360.com.vn/_session/* (netlify.toml chuyển tiếp về đây) để cookie thuộc đúng
// tên miền của web. Quản trị / giáo viên không được nhớ.
//  - hsk360_remember: token phiên, HttpOnly (JavaScript không đọc được), chỉ gửi tới /_session.
//  - hsk360_has_session: chỉ là dấu "1" để web biết có phiên đã nhớ mà gọi khôi phục, khách lạ thì khỏi gọi.
// Trình duyệt giới hạn cookie tối đa 400 ngày, nên mỗi lần học viên vào web lại đặt lại từ đầu.
const REMEMBER_COOKIE = 'hsk360_remember';
const HINT_COOKIE = 'hsk360_has_session';
const REMEMBER_MS = 400 * 24 * 3600 * 1000;
const rememberOpts = { httpOnly: true, secure: true, sameSite: 'strict', path: '/_session' };
const hintOpts = { secure: true, sameSite: 'strict', path: '/' };
function setRemember(res, token) {
  res.cookie(REMEMBER_COOKIE, token, { ...rememberOpts, maxAge: REMEMBER_MS });
  res.cookie(HINT_COOKIE, '1', { ...hintOpts, maxAge: REMEMBER_MS });
}
function clearRemember(res) {
  res.clearCookie(REMEMBER_COOKIE, rememberOpts);
  res.clearCookie(HINT_COOKIE, hintOpts);
}
const readCookie = (req, name) => {
  const part = String(req.headers.cookie || '').split(';').map((s) => s.trim()).find((s) => s.startsWith(`${name}=`));
  return part ? part.slice(name.length + 1) : '';
};
router.use('/session', (req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });

// Vừa đăng nhập hoặc đang dùng web: ghi nhớ phiên hiện tại, trả token dài hạn (đổi luôn phiên 12 giờ kiểu cũ).
router.post('/session/remember', requireAuth, (req, res) => {
  if (req.user.role !== 'student') { clearRemember(res); return res.json({ token: null }); }
  const token = signSession(req.user, req.jti);
  setRemember(res, token);
  res.json({ token });
});

// Trình duyệt đã mất phiên trong localStorage: lấy lại từ cookie. Phiên phải còn hiệu lực như mọi request khác.
router.post('/session/restore', (req, res, next) => {
  const token = readCookie(req, REMEMBER_COOKIE);
  clearRemember(res); // phiên hỏng thì xoá luôn; hợp lệ thì đặt lại ngay bên dưới
  if (!token) return res.status(401).json({ error: 'Chưa đăng nhập' });
  req.headers.authorization = `Bearer ${token}`;
  return requireAuth(req, res, next);
}, (req, res) => {
  if (req.user.role !== 'student') return res.status(401).json({ error: 'Vui lòng đăng nhập lại' });
  const token = signSession(req.user, req.jti);
  res.removeHeader('Set-Cookie');
  setRemember(res, token);
  const { registeredVia, ...user } = req.user;
  res.json({ token, user });
});

router.post('/session/forget', (req, res) => { clearRemember(res); res.json({ success: true }); });

router.get('/me', requireAuth, (req, res) => res.json(req.user));

// Người dùng tự đổi mật khẩu (mọi vai trò). Giữ phiên hiện tại, đăng xuất các thiết bị khác.
router.post('/change-password', requireAuth, asyncHandler(async (req, res) => {
  const currentPassword = String(req.body.currentPassword || '');
  const newPassword = String(req.body.newPassword || '');
  const user = await db.find('users', req.user.id);
  // Mật khẩu admin chỉ đổi qua mã gửi về email admin (trang đăng nhập > Quên mật khẩu).
  if (req.user.role === 'admin' || req.user.isSubAdmin) return res.status(403).json({ error: 'Mật khẩu quản trị chỉ đổi qua email: đăng xuất, bấm "Quên mật khẩu?" ở trang đăng nhập để nhận mã về email quản trị.' });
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

/** Báo về email quản trị mỗi khi mật khẩu admin vừa được đổi. */
async function notifyAdminPasswordChanged(user, req) {
  if (access.effectiveRole(user) !== 'admin' && !access.isSubAdmin(user)) return;
  const when = new Date().toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });
  const device = String(req.headers['user-agent'] || 'không rõ').slice(0, 160);
  try {
    await mailer.sendMail({
      // Quản trị phụ đổi mật khẩu: báo cả người đó và quản trị chính.
      to: access.isAdminEmail(user.email) ? user.email : [user.email, access.ADMIN_EMAIL].join(','),
      subject: 'HSK 360 - Mật khẩu QUẢN TRỊ vừa được đổi',
      text: `Mật khẩu tài khoản quản trị HSK 360 (${user.email}) vừa được đổi lúc ${when}.\nĐịa chỉ IP: ${req.ip}\nThiết bị: ${device}\n\nNếu không phải bạn đổi, hãy vào trang đăng nhập, bấm "Quên mật khẩu?" để đặt lại ngay.`,
      html: `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#222;max-width:520px">
        <p>Mật khẩu tài khoản <b>quản trị</b> HSK 360 (<b>${escapeHtml(user.email)}</b>) vừa được đổi.</p>
        <p>Thời gian: <b>${escapeHtml(when)}</b><br>Địa chỉ IP: ${escapeHtml(req.ip)}<br>Thiết bị: ${escapeHtml(device)}</p>
        <p style="color:#b91c1c"><b>Nếu không phải bạn đổi</b>, hãy vào trang đăng nhập, bấm "Quên mật khẩu?" để đặt lại ngay.</p></div>`
    });
  } catch (e) {
    console.error('[auth] gửi mail báo đổi mật khẩu admin lỗi:', e?.response?.data || e.message);
  }
}
const RESET_TTL_MS = 30 * 60 * 1000;
const hashToken = (t) => crypto.createHash('sha256').update(String(t)).digest('hex');
// Mã 6 số gửi kèm trong mail: học viên gõ mã ngay trên trang Quên mật khẩu (không cần bấm link).
// DB chỉ lưu SHA-256(id tài khoản + mã); sai quá CODE_MAX_TRIES lần thì mã bị huỷ, phải gửi mã mới.
const CODE_MAX_TRIES = 5;
const hashCode = (userId, code) => hashToken(`${userId}:${code}`);
const newCode = () => String(crypto.randomInt(0, 1000000)).padStart(6, '0');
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
    return res.status(503).json({ error: 'Hệ thống chưa bật gửi email. Vui lòng nhắn Zalo 0971782882 để được cấp lại mật khẩu.' });
  }
  const done = () => res.json({ success: true });
  const user = await svc.findUserByLogin(login);
  if (!user || user.status === 'locked' || !user.email) return done();
  // Chống gửi dồn: mỗi tài khoản tối đa 1 mail/phút.
  const last = user.passwordResetRequestedAt ? Date.parse(user.passwordResetRequestedAt) : 0;
  if (Date.now() - last < 60 * 1000) return done();

  const token = crypto.randomBytes(32).toString('hex');
  const code = newCode();
  const now = new Date();
  await db.update('users', user.id, {
    passwordResetCodeHash: hashCode(user.id, code),
    passwordResetCodeTries: 0,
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
      text: `Xin chào ${user.name || 'bạn'},\n\nBạn (hoặc ai đó) vừa yêu cầu đặt lại mật khẩu tài khoản HSK 360.\n\nMÃ XÁC NHẬN CỦA BẠN: ${code}\n\nNhập mã này trên trang Quên mật khẩu để tạo mật khẩu mới (mã hết hạn sau 30 phút).\nHoặc mở link: ${link}\n\nNếu không phải bạn yêu cầu, hãy bỏ qua email này - mật khẩu hiện tại vẫn giữ nguyên. Không đưa mã này cho người khác.`,
      html: `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#222;max-width:520px">
        <p>Xin chào <b>${name}</b>,</p>
        <p>Bạn (hoặc ai đó) vừa yêu cầu đặt lại mật khẩu tài khoản <b>HSK 360</b>. Mã xác nhận của bạn:</p>
        <p style="margin:20px 0;font-size:34px;font-weight:bold;letter-spacing:10px;color:#b91c1c;font-family:Consolas,monospace">${code}</p>
        <p>Nhập mã này trên trang <b>Quên mật khẩu</b> để tạo mật khẩu mới. Mã hết hạn sau 30 phút.</p>
        <p style="margin:24px 0 8px;font-size:13px;color:#666">Hoặc bấm nút dưới đây để đặt lại mật khẩu:</p>
        <p style="margin:0 0 24px"><a href="${link}" style="background:#e53935;color:#fff;text-decoration:none;padding:10px 20px;border-radius:8px;font-weight:bold;display:inline-block">Đặt lại mật khẩu</a></p>
        <p style="font-size:13px;color:#666">Nếu không phải bạn yêu cầu, hãy bỏ qua email này - mật khẩu hiện tại vẫn giữ nguyên. Không đưa mã này cho bất kỳ ai, kể cả người tự xưng là nhân viên trung tâm.</p>
      </div>`
    });
  } catch (err) {
    console.error('[forgot-password] gửi mail lỗi:', err?.response?.data || err.message);
    await db.update('users', user.id, { passwordResetRequestedAt: null, passwordResetCodeHash: null });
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
    passwordResetHash: null, passwordResetExpires: null, passwordResetRequestedAt: null,
    passwordResetCodeHash: null, passwordResetCodeTries: 0,
    emailVerified: true // mã / link gửi về đúng email này
  });
  await db.logActivity(user.id, 'reset_password_via_email', { ip: req.ip });
  await notifyAdminPasswordChanged(user, req);
  res.json({ success: true, email: user.email || '', phone: user.phone || '' });
}));

// ---------- Email tự động (báo điểm, nhắc học khi nghỉ 3 ngày) ----------
// Link "Tắt tại đây" trong mail -> trang /huy-nhan-email gọi API này (không cần đăng nhập, token trong link).
router.post('/email-prefs', resetLimit, asyncHandler(async (req, res) => {
  const result = await require('../services/notifier').applyUnsubscribe(req.body.token, req.body.on === true);
  if (!result) return res.status(400).json({ error: 'Link không hợp lệ hoặc đã hết hạn.' });
  res.json(result);
}));

// Admin/GV gửi thử mail nhắc học về email của chính mình để xem trước.
// studentLogin (không bắt buộc): lấy số liệu của học viên đó; bỏ trống = số liệu của chính mình. step: lần nhắc 1-5.
router.post('/study-reminder-preview', requireAuth, asyncHandler(async (req, res) => {
  if (!access.isStaff(req.user)) return res.status(403).json({ error: 'Không đủ quyền' });
  if (!req.user.email) return res.status(400).json({ error: 'Tài khoản của bạn chưa có email' });
  const target = req.body.studentLogin ? await svc.findUserByLogin(String(req.body.studentLogin)) : await db.find('users', req.user.id);
  if (!target) return res.status(404).json({ error: 'Không tìm thấy học viên' });
  res.json(await require('../services/notifier').sendReminderPreview(target, req.user.email, req.body.step));
}));

// Đặt lại bằng mã 6 số trong mail: {login (SĐT hoặc email), code, password}.
router.post('/reset-password-code', resetLimit, asyncHandler(async (req, res) => {
  const login = String(req.body.login ?? req.body.email ?? '').trim();
  const code = String(req.body.code || '').replace(/\s+/g, '');
  const password = String(req.body.password || '');
  if (password.length < 6 || password.length > 128) return res.status(400).json({ error: 'Mật khẩu mới phải từ 6 đến 128 ký tự' });
  const invalid = (msg) => res.status(400).json({ error: msg || 'Mã xác nhận không đúng hoặc đã hết hạn.', code: 'RESET_CODE_INVALID' });
  if (!/^\d{6}$/.test(code)) return invalid('Mã xác nhận gồm 6 chữ số.');
  const user = login ? await svc.findUserByLogin(login) : null;
  if (!user || !user.passwordResetCodeHash || !user.passwordResetExpires || Date.parse(user.passwordResetExpires) < Date.now()) {
    return invalid('Mã xác nhận đã hết hạn hoặc chưa được gửi. Vui lòng bấm "Gửi lại mã".');
  }
  const tries = (user.passwordResetCodeTries || 0) + 1;
  const ok = crypto.timingSafeEqual(Buffer.from(hashCode(user.id, code)), Buffer.from(user.passwordResetCodeHash));
  if (!ok) {
    const left = CODE_MAX_TRIES - tries;
    await db.update('users', user.id, left <= 0
      ? { passwordResetCodeHash: null, passwordResetCodeTries: 0, passwordResetRequestedAt: null }
      : { passwordResetCodeTries: tries });
    return invalid(left <= 0 ? 'Nhập sai quá nhiều lần, mã đã bị huỷ. Vui lòng bấm "Gửi lại mã".' : `Mã xác nhận không đúng. Còn ${left} lần thử.`);
  }
  await db.update('users', user.id, {
    passwordHash: bcrypt.hashSync(password, 10),
    activeSessions: [],
    passwordResetHash: null, passwordResetExpires: null, passwordResetRequestedAt: null,
    passwordResetCodeHash: null, passwordResetCodeTries: 0,
    emailVerified: true // mã / link gửi về đúng email này
  });
  await db.logActivity(user.id, 'reset_password_via_code', { ip: req.ip });
  await notifyAdminPasswordChanged(user, req);
  res.json({ success: true, email: user.email || '', phone: user.phone || '' });
}));

module.exports = router;
