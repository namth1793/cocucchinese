const db = require('../db');
const asyncHandler = require('./asyncHandler');
const { workbookParentId } = require('./workbooks');
const { readyFilter } = require('./grammarFolders');

/**
 * Quyền truy cập khoá học (mỗi "khoá học" = 1 cấp độ / level).
 *
 * Học viên chỉ xem được nội dung của các level mà email của họ đã được cấp
 * quyền (enrollment ở trạng thái đã mua / đang học / hoàn thành). Admin và giáo
 * viên luôn xem được tất cả. Riêng FREE_LESSON_COUNT bài đầu tiên của mỗi khoá
 * đang mở bán là bài học thử: ai cũng xem được, kể cả khách chưa đăng nhập
 * (user = null). Mọi route trả nội dung bài học đều phải đi qua các hàm ở đây -
 * không tin vào việc frontend ẩn menu.
 */
const ENROLLMENT_STATUS = {
  PURCHASED: 'purchased',
  LEARNING: 'learning',
  COMPLETED: 'completed',
  REVOKED: 'revoked'
};
const ACTIVE_STATUSES = [ENROLLMENT_STATUS.PURCHASED, ENROLLMENT_STATUS.LEARNING, ENROLLMENT_STATUS.COMPLETED];

/** Số bài đầu mỗi khoá được học thử miễn phí; khoá trả phí bắt đầu từ bài kế tiếp. */
const FREE_LESSON_COUNT = 2;

/**
 * Mở toàn bộ: mọi bài của mọi khoá (không bị ẩn) học được miễn phí, kể cả khách chưa đăng
 * nhập, không cần mua/cấp quyền. Mặc định bật; đặt env OPEN_ACCESS=0 để quay lại mô hình
 * bán khoá học (học thử 6 bài đầu khoá HSK, 5 bài đầu khoá khác + cấp quyền theo email).
 */
const OPEN_ACCESS = process.env.OPEN_ACCESS !== '0';

/**
 * Khi OPEN_ACCESS (mặc định): khoá chưa bị admin khoá (freeLessons để trống hoặc -1) = MIỄN PHÍ TOÀN BỘ.
 * Admin bấm "Khoá" ở trang Khoá / Mở khoá -> level.freeLessons = số bài học thử (mặc định LOCK_FREE_LESSONS = 2),
 * từ bài tiếp theo phải đăng ký tài khoản, được admin duyệt và mở đúng khoá đã mua.
 * HSK_FREE_LESSONS / OTHER_FREE_LESSONS chỉ dùng khi tắt OPEN_ACCESS (mô hình bán khoá cũ).
 */
const LOCK_FREE_LESSONS = FREE_LESSON_COUNT;
const HSK_FREE_LESSONS = 6;
const OTHER_FREE_LESSONS = 5;
const isHskCourse = (level) => !!level && (level.type === 'HSK' || /(^|\s)HSK\s*\d/i.test(level.name || ''));

const isStaff = (user) => !!user && (user.role === 'admin' || user.role === 'teacher');
/**
 * Quản trị CHÍNH: email ADMIN_EMAIL (mặc định cuc@tiengtrungonline.com) - luôn là quản trị.
 * Quản trị PHỤ: chỉ quản trị chính cấp / bỏ được (user.extraAdmin = true, nút ở trang Tài khoản) - xem isSubAdmin.
 * Tài khoản khác dù trong DB ghi role 'admin' cũng chỉ được quyền giáo viên (xem effectiveRole).
 */
const ADMIN_EMAIL = String(process.env.ADMIN_EMAIL || 'cuc@tiengtrungonline.com').trim().toLowerCase();
const isAdminEmail = (email) => String(email || '').trim().toLowerCase() === ADMIN_EMAIL;
const isMainAdmin = (user) => !!user && user.role === 'admin' && isAdminEmail(user.email);
/**
 * Quản trị PHỤ (admin 1, 2, 3...): quản trị chính tạo, tích từng quyền (ADMIN_PERMS). Ngoài các quyền được tích,
 * quản trị phụ làm được mọi việc của giáo viên (xem toàn bộ bài, soạn bài, tải tài liệu, quản lý học sinh...).
 * Thanh toán, học phí, cài đặt web, thêm / bỏ quản trị viên: CHỈ quản trị chính.
 * Vì vậy vai trò hiệu lực của quản trị phụ là 'teacher' + danh sách quyền (adminPerms).
 */
const ADMIN_PERMS = ['teachers', 'schedule', 'consultations'];
const isSubAdmin = (user) => !!user && user.role === 'admin' && !isAdminEmail(user.email) && user.extraAdmin === true;
/** Quyền thêm của 1 tài khoản. Quản trị phụ cũ (trước khi có ô tích) chưa có adminPerms -> được đủ các quyền thêm. */
function adminPerms(user) {
  if (isMainAdmin(user)) return [...ADMIN_PERMS];
  if (!isSubAdmin(user)) return [];
  if (!Array.isArray(user.adminPerms)) return [...ADMIN_PERMS];
  return ADMIN_PERMS.filter((p) => user.adminPerms.includes(p));
}
/** Trang điểm danh: quản trị chính, và giáo viên / nhân viên / quản trị phụ được quản trị chính cấp quyền từng người. */
const canAttendance = (user) => isMainAdmin(user) || (!!user && ['admin', 'teacher'].includes(user.role) && user.attendanceAccess === true);
const cleanPerms = (list) => ADMIN_PERMS.filter((p) => (Array.isArray(list) ? list : []).includes(p));
const effectiveRole = (user) => (user && user.role === 'admin' && !isAdminEmail(user.email) ? 'teacher' : user && user.role);
const normalizeEmail = (email) => String(email || '').trim().toLowerCase();
/**
 * SĐT dạng chuẩn để so khớp/đăng nhập: bỏ khoảng trắng, dấu chấm, gạch, ngoặc;
 * số Việt Nam +84xxx / 84xxxxxxxxx đổi về 0xxx (gõ kiểu nào cũng ra cùng 1 tài khoản).
 */
function normalizePhone(phone) {
  let p = String(phone || '').replace(/[\s.\-()]/g, '').trim();
  if (p.startsWith('+84')) p = '0' + p.slice(3);
  else if (/^84\d{9}$/.test(p)) p = '0' + p.slice(2);
  return p;
}
const PHONE_RE = /^\+?\d{9,15}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const isValidPhone = (p) => PHONE_RE.test(normalizePhone(p));
const isValidEmail = (e) => EMAIL_RE.test(normalizeEmail(e));

/** Khoá đang mở bán = cấp độ đã đặt học phí và không bị ẩn (cùng điều kiện với trang /courses). */
const isForSale = (level) => !!level && typeof level.price === 'number' && level.price >= 0 && level.listed !== false;

/** Khoá xem/học được công khai: đang mở bán, hoặc mọi khoá không bị ẩn khi OPEN_ACCESS. */
const isOpenCourse = (level) => (OPEN_ACCESS ? !!level && level.listed !== false : isForSale(level));

/** Số bài học thử miễn phí của khoá; null = miễn phí toàn bộ. */
function freeLimit(level) {
  if (!level) return 0;
  const n = level.freeLessons;
  if (n === -1) return null;
  if (Number.isInteger(n) && n >= 0) return n;
  if (OPEN_ACCESS) return null; // chưa khoá -> học miễn phí mọi bài
  // Bán khoá: khách vẫn học thử không cần đăng ký - 6 bài đầu khoá HSK, 5 bài đầu các khoá khác.
  return isForSale(level) ? (isHskCourse(level) ? HSK_FREE_LESSONS : OTHER_FREE_LESSONS) : 0;
}

/** Khoá miễn phí toàn bộ: ai cũng học được mọi bài, kể cả khách chưa đăng nhập. */
const isFreeCourse = (level) => !!level && freeLimit(level) === null;

/** Thứ tự bài trong khoá - dùng chung cho lộ trình công khai và việc xác định bài học thử. */
const lessonSort = (a, b) => (a.order ?? 0) - (b.order ?? 0) || String(a.createdAt).localeCompare(String(b.createdAt));

// Tập id bài học thử của mọi khoá, tính 1 lần rồi dùng lại trong vài giây: được hỏi
// cho từng bản ghi khi lọc danh sách nên không thể đọc lại toàn bộ levels/lessons mỗi lần.
// Ghi lessons/levels gọi invalidateFreeLessons(); TTL ngắn lo phần còn lại (nhiều instance).
const FREE_CACHE_MS = 15 * 1000;
let freeCache = null;

async function freeLessonIds() {
  if (freeCache && freeCache.expires > Date.now()) return freeCache.ids;
  const [levels, allLessons] = await Promise.all([db.all('levels'), db.all('lessons')]);
  // Bài ngữ pháp chưa có file thì không tính là bài học thử.
  const lessons = allLessons.filter(await readyFilter(levels));
  const ids = new Set();
  levels.forEach((level) => {
    const limit = freeLimit(level);
    if (limit === null || limit === 0) return; // khoá miễn phí toàn bộ được xét riêng (isFreeCourse)
    lessons.filter((l) => l.levelId === level.id).sort(lessonSort)
      .slice(0, limit).forEach((l) => ids.add(l.id));
  });
  freeCache = { ids, expires: Date.now() + FREE_CACHE_MS };
  return ids;
}

function invalidateFreeLessons() {
  freeCache = null;
}

async function isFreeLesson(lessonId) {
  return (await freeLessonIds()).has(lessonId);
}

async function activeEnrollments(userId) {
  return db.findWhere('enrollments', (e) => e.userId === userId && ACTIVE_STATUSES.includes(e.status));
}

async function hasAnyAccess(user) {
  // Tài khoản tự đăng ký (email hoặc Google) được vào web ngay (chỉ học bài/khoá miễn phí); nội dung từng khoá
  // vẫn kiểm tra riêng bằng canAccessLevel/canAccessLesson nên chưa được cấp quyền thì vẫn bị khoá.
  if (user && user.role === 'student' && (user.googleId || user.registeredVia)) return true;
  return OPEN_ACCESS || isStaff(user) || (await activeEnrollments(user.id)).length > 0;
}

/**
 * Các cấp độ học viên được học nhờ đã mua/được cấp quyền. Một khoá gồm giáo trình (khoá chính)
 * + sách bài tập (cấp độ riêng, mã <MÃ>-SBT hoặc workbookOf) + bài kiểm tra: được cấp quyền vào
 * BẤT KỲ phần nào (khoá chính hay sách bài tập) là mở trọn cả khoá.
 */
async function enrolledLevelIds(user) {
  if (!user) return new Set();
  const enrolled = new Set((await activeEnrollments(user.id)).map((e) => e.levelId));
  if (!enrolled.size) return enrolled;
  const levels = await db.all('levels');
  const byId = new Map(levels.map((l) => [l.id, l]));
  // Quy mọi quyền về khoá chính.
  const mains = new Set();
  enrolled.forEach((id) => {
    const level = byId.get(id);
    const parent = level ? workbookParentId(level, levels) : null;
    mains.add(parent || id);
  });
  const ids = new Set([...enrolled, ...mains]);
  levels.forEach((l) => {
    const parent = workbookParentId(l, levels);
    if (parent && mains.has(parent)) ids.add(l.id);
  });
  return ids;
}

/** Học viên đã mua/được cấp quyền khoá này (không tính khoá miễn phí, không tính học thử). */
async function isEnrolledIn(user, levelId) {
  if (!user) return false;
  return (await enrolledLevelIds(user)).has(levelId);
}

/** null = không giới hạn (staff); ngược lại là Set các levelId được phép xem (khách: rỗng). */
async function allowedLevelIds(user) {
  if (isStaff(user)) return null;
  const ids = await enrolledLevelIds(user);
  (await db.all('levels')).filter(isFreeCourse).forEach((l) => ids.add(l.id));
  return ids;
}

async function canAccessLevel(user, levelId) {
  if (isStaff(user)) return true;
  if (isFreeCourse(await db.find('levels', levelId))) return true;
  if (!user) return false;
  return (await enrolledLevelIds(user)).has(levelId);
}

async function canAccessLesson(user, lessonId) {
  if (isStaff(user)) return true;
  if (await isFreeLesson(lessonId)) return true;
  const lesson = await db.find('lessons', lessonId);
  return !!lesson && canAccessLevel(user, lesson.levelId);
}

/** null = staff (mọi bài); Set lessonId cho học viên (chỉ khoá đã được cấp quyền, không tính bài học thử). */
async function allowedLessonIds(user) {
  const levels = await allowedLevelIds(user);
  if (levels === null) return null;
  const lessons = await db.findWhere('lessons', (l) => levels.has(l.levelId));
  return new Set(lessons.map((l) => l.id));
}

/** Bản ghi nội dung thuộc level nào (qua lessonId hoặc levelId); undefined nếu không gắn với khoá học. */
async function itemLevelId(item) {
  if (item.lessonId) {
    const lesson = await db.find('lessons', item.lessonId);
    return lesson ? lesson.levelId : null;
  }
  if (item.levelId) return item.levelId;
  return undefined;
}

/**
 * Vào phòng học online: staff luôn được; học viên đã đăng nhập được vào phòng đang hiện,
 * nếu phòng giới hạn khoá học thì phải có quyền ở 1 trong các khoá đó. Tài khoản tự đăng ký (không qua
 * duyệt) chưa được mở khoá nào thì chưa vào phòng được, để người lạ không vào lớp đang học.
 */
async function canEnterRoom(user, room) {
  if (!user || !room) return false;
  if (isStaff(user)) return true;
  if (room.active === false) return false;
  const limit = room.levelIds || [];
  const mine = await enrolledLevelIds(user);
  if (!limit.length) return !user.registeredVia || mine.size > 0;
  return limit.some((id) => mine.has(id));
}

async function canAccessItem(user, item) {
  if (item.roomId) return canEnterRoom(user, await db.find('onlineRooms', item.roomId));
  if (item.lessonId) return canAccessLesson(user, item.lessonId);
  if (item.levelId) return canAccessLevel(user, item.levelId);
  return true;
}

/** Lần đầu học viên mở nội dung khoá học: "đã mua" -> "đang học". */
async function markLearning(user, levelId) {
  if (!user || isStaff(user)) return;
  let enr = (await db.findWhere('enrollments', (e) => e.userId === user.id && e.levelId === levelId))[0];
  if (!enr) {
    // Học sách bài tập cũng tính là bắt đầu học khoá chính.
    const levels = await db.all('levels');
    const level = levels.find((l) => l.id === levelId);
    const parent = level ? workbookParentId(level, levels) : null;
    if (parent) enr = (await db.findWhere('enrollments', (e) => e.userId === user.id && e.levelId === parent))[0];
  }
  if (enr && enr.status === ENROLLMENT_STATUS.PURCHASED) {
    await db.update('enrollments', enr.id, { status: ENROLLMENT_STATUS.LEARNING, startedAt: new Date().toISOString() });
  }
}

async function markLessonLearning(user, lessonId) {
  if (!user || isStaff(user)) return;
  const lesson = await db.find('lessons', lessonId);
  if (lesson) await markLearning(user, lesson.levelId);
}

/** Array.prototype.filter cho predicate bất đồng bộ (vd. canAccessItem/canAccessLesson) -
 * .filter() thường sẽ luôn giữ lại mọi phần tử vì 1 async function trả về Promise (luôn truthy). */
async function filterAsync(items, predicate) {
  const flags = await Promise.all(items.map(predicate));
  return items.filter((_, i) => flags[i]);
}

/** extra.courseId: khoá chứa nội dung bị chặn - frontend dẫn khách tới trang đăng ký đúng khoá. */
const deny = (res, extra = {}) => res.status(403).json({
  error: 'Bạn chưa được cấp quyền truy cập khoá học này.',
  code: 'NO_COURSE_ACCESS',
  ...extra
});

/** Middleware: chặn nếu không có quyền với bài học ở tham số URL (mặc định :lessonId). Chạy sau requireAuth/optionalAuth. */
function requireLessonAccess(param = 'lessonId') {
  return asyncHandler(async (req, res, next) => {
    const lesson = await db.find('lessons', req.params[param]);
    if (!lesson) return res.status(404).json({ error: 'Không tìm thấy bài học' });
    if (!(await canAccessLesson(req.user, lesson.id))) return deny(res, { courseId: lesson.levelId });
    await markLearning(req.user, lesson.levelId);
    next();
  });
}

function requireLevelAccess(param = 'levelId') {
  return asyncHandler(async (req, res, next) => {
    if (!(await canAccessLevel(req.user, req.params[param]))) return deny(res);
    await markLearning(req.user, req.params[param]);
    next();
  });
}

/** % của 1 phần trong bài; null = chưa có dữ liệu. */
function moduleScore(m) {
  if (!m) return null;
  // Bài học HTML: điểm lần làm gần nhất của từng trang, lấy trung bình các trang đã làm.
  if (m.pages) {
    const list = Object.values(m.pages).map((p) => p.percent).filter((v) => typeof v === 'number');
    return list.length ? Math.round(list.reduce((a, b) => a + b, 0) / list.length) : null;
  }
  if (m.completed !== undefined) return m.completed ? 100 : 0;
  if (!m.attempts) return null;
  return Math.round((m.correct / m.attempts) * 100);
}

/** Phần trăm tiến độ trung bình của các bài trong 1 khoá (theo % hoàn thành từng module đã làm). */
async function courseProgressPercent(userId, levelId) {
  const lessons = await db.findWhere('lessons', (l) => l.levelId === levelId);
  if (lessons.length === 0) return 0;
  let total = 0;
  for (const l of lessons) {
    const prog = (await db.findWhere('progress', (p) => p.userId === userId && p.lessonId === l.id))[0];
    const scores = Object.values((prog && prog.modules) || {}).map(moduleScore).filter((v) => typeof v === 'number');
    if (scores.length) total += scores.reduce((a, b) => a + b, 0) / scores.length;
  }
  return Math.round(total / lessons.length);
}

module.exports = {
  ADMIN_EMAIL, isAdminEmail, isMainAdmin, effectiveRole, ADMIN_PERMS, isSubAdmin, canAttendance, adminPerms, cleanPerms,
  ENROLLMENT_STATUS, ACTIVE_STATUSES, FREE_LESSON_COUNT, LOCK_FREE_LESSONS, HSK_FREE_LESSONS, OTHER_FREE_LESSONS, OPEN_ACCESS, isHskCourse, freeLimit, isFreeCourse, isStaff, normalizeEmail, normalizePhone, isValidPhone, isValidEmail, isForSale, isOpenCourse, lessonSort,
  freeLessonIds, isFreeLesson, invalidateFreeLessons,
  activeEnrollments, hasAnyAccess, enrolledLevelIds, isEnrolledIn, allowedLevelIds, allowedLessonIds,
  canAccessLevel, canAccessLesson, canAccessItem, canEnterRoom, itemLevelId,
  markLearning, markLessonLearning, deny, requireLessonAccess, requireLevelAccess, courseProgressPercent, moduleScore,
  filterAsync
};
