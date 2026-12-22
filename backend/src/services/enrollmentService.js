const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const db = require('../db');
const access = require('../utils/access');

const { ENROLLMENT_STATUS } = access;

async function findUserByEmail(email) {
  const wanted = access.normalizeEmail(email);
  if (!wanted) return null;
  return (await db.findWhere('users', (u) => access.normalizeEmail(u.email) === wanted))[0] || null;
}

async function findUserByPhone(phone) {
  const wanted = access.normalizePhone(phone);
  if (!wanted) return null;
  return (await db.findWhere('users', (u) => u.phone && access.normalizePhone(u.phone) === wanted))[0] || null;
}

/** Tên đăng nhập: có "@" là email, còn lại là số điện thoại. */
async function findUserByLogin(login) {
  const raw = String(login || '').trim();
  if (!raw) return null;
  return raw.includes('@') ? findUserByEmail(raw) : findUserByPhone(raw);
}

/**
 * Tìm tài khoản theo SĐT và/hoặc email. Trả về { user } hoặc { conflict } khi SĐT và
 * email thuộc 2 tài khoản khác nhau (không tự gộp, để admin xử lý).
 */
async function findUserByContact({ phone, email }) {
  const [byPhone, byEmail] = await Promise.all([findUserByPhone(phone), findUserByEmail(email)]);
  if (byPhone && byEmail && byPhone.id !== byEmail.id) return { user: null, conflict: true };
  return { user: byPhone || byEmail || null, conflict: false };
}

function randomPassword() {
  // 10 ký tự dễ đọc (không có 0/O/1/l/I) để admin gửi cho học viên.
  const alphabet = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 10; i++) out += alphabet[crypto.randomInt(alphabet.length)];
  return out;
}

/**
 * Trả về tài khoản học viên theo SĐT/email, tạo mới nếu chưa có. SĐT là tên đăng nhập
 * chính; có email thì đăng nhập bằng email cũng được.
 * - Có passwordHash (học viên đã tự đặt mật khẩu lúc đăng ký mua): dùng luôn.
 * - Không có: sinh mật khẩu tạm và trả về `tempPassword` (chỉ lộ đúng 1 lần cho admin).
 * Tài khoản đã có thì giữ nguyên mật khẩu, chỉ bổ sung SĐT/email còn thiếu.
 */
async function ensureStudent({ name, email, phone, passwordHash }) {
  const cleanEmail = access.normalizeEmail(email);
  const cleanPhone = access.normalizePhone(phone);
  const { user: existing, conflict } = await findUserByContact({ phone: cleanPhone, email: cleanEmail });
  if (conflict) {
    const err = new Error('Số điện thoại và email đang thuộc 2 tài khoản khác nhau');
    err.status = 409;
    throw err;
  }
  if (existing) {
    const patch = {};
    // Tài khoản tự đăng ký đang chờ duyệt: admin cấp quyền khoá học cũng là duyệt luôn.
    if (existing.status === 'pending') Object.assign(patch, { status: 'active', approvedAt: new Date().toISOString() });
    if (cleanPhone && !existing.phone) patch.phone = cleanPhone;
    if (cleanEmail && !existing.email) patch.email = cleanEmail;
    const user = Object.keys(patch).length ? await db.update('users', existing.id, patch) : existing;
    return { user, created: false, tempPassword: null };
  }
  let tempPassword = null;
  let hash = passwordHash;
  if (!hash) {
    tempPassword = randomPassword();
    hash = bcrypt.hashSync(tempPassword, 10);
  }
  const user = await db.insert('users', {
    name: name || (cleanEmail ? cleanEmail.split('@')[0] : cleanPhone),
    email: cleanEmail,
    phone: cleanPhone,
    passwordHash: hash,
    role: 'student', status: 'active', activeSessions: []
  });
  return { user, created: true, tempPassword };
}

/** Cấp (hoặc cấp lại) quyền truy cập 1 khoá cho 1 học viên. */
async function grantEnrollment({ user, levelId, orderId = null, grantedBy = null, note = '' }) {
  const existing = (await db.findWhere('enrollments', (e) => e.userId === user.id && e.levelId === levelId))[0];
  const now = new Date().toISOString();
  if (existing) {
    if (access.ACTIVE_STATUSES.includes(existing.status)) {
      // Quyền tự cấp cho tài khoản cũ (migrate.js) nay được mua / cấp thật: ghi lại người cấp + đơn.
      if (existing.grantedBy || existing.orderId || !(grantedBy || orderId)) return existing;
      return db.update('enrollments', existing.id, { grantedAt: now, grantedBy, orderId, note: note || existing.note });
    }
    return db.update('enrollments', existing.id, {
      status: ENROLLMENT_STATUS.PURCHASED, grantedAt: now, grantedBy,
      orderId: orderId || existing.orderId, revokedAt: null, note: note || existing.note
    });
  }
  return db.insert('enrollments', {
    userId: user.id, email: access.normalizeEmail(user.email), levelId,
    status: ENROLLMENT_STATUS.PURCHASED, orderId, grantedBy, grantedAt: now, note
  });
}

module.exports = { findUserByEmail, findUserByPhone, findUserByLogin, findUserByContact, ensureStudent, grantEnrollment, randomPassword };
