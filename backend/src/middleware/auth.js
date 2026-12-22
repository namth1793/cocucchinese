const jwt = require('jsonwebtoken');
const db = require('../db');
const access = require('../utils/access');

const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret_change_me';

async function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Chưa đăng nhập' });
  return authenticate(token, req, res, next);
}

/**
 * Cho cả khách chưa đăng nhập đi qua (req.user = null) - dùng cho route đọc nội dung bài
 * học thử miễn phí. Có gửi token thì xác thực y như requireAuth (token hỏng vẫn trả 401).
 */
async function optionalAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) {
    req.user = null;
    return next();
  }
  return authenticate(token, req, res, next);
}

async function authenticate(token, req, res, next) {
  let payload;
  try {
    payload = jwt.verify(token, JWT_SECRET);
  } catch (e) {
    return res.status(401).json({ error: 'Token không hợp lệ' });
  }

  try {
    const user = await db.find('users', payload.sub);
    if (!user || user.status === 'locked' || user.status === 'pending') return res.status(401).json({ error: 'Tài khoản không hợp lệ' });
    // Học viên chỉ được dùng hệ thống khi email còn quyền truy cập ít nhất 1 khoá học
    // (quyền bị thu hồi thì phiên đang mở cũng mất hiệu lực ngay).
    if (!(await access.hasAnyAccess(user))) return res.status(401).json({ error: 'Email của bạn chưa được cấp quyền truy cập khoá học nào' });
    const session = (user.activeSessions || []).find((s) => s.jti === payload.jti);
    if (!session) return res.status(401).json({ error: 'Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại' });
    req.user = { id: user.id, name: user.name, email: user.email || '', phone: user.phone || '', role: access.effectiveRole(user), isMainAdmin: access.isMainAdmin(user), isSubAdmin: access.isSubAdmin(user), perms: access.adminPerms(user), registeredVia: user.registeredVia || null };
    req.jti = payload.jti;
    next();
  } catch (e) {
    // Lỗi hạ tầng (mất kết nối DB...) - chuyển cho middleware lỗi chung (trả 500),
    // không gộp chung với "token không hợp lệ" (401) như lỗi xác thực thật sự.
    next(e);
  }
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Không đủ quyền truy cập' });
    }
    next();
  };
}

/**
 * Quản trị chính, hoặc quản trị phụ được tích quyền `perm` (xem access.ADMIN_PERMS).
 * Dùng thay requireRole('admin') cho các việc quản trị chính giao được cho quản trị phụ.
 */
function requirePerm(perm) {
  return (req, res, next) => {
    if (req.user && (req.user.role === 'admin' || (req.user.perms || []).includes(perm))) return next();
    return res.status(403).json({ error: 'Không đủ quyền truy cập' });
  };
}

module.exports = { requireAuth, optionalAuth, requireRole, requirePerm, authenticate, JWT_SECRET };
