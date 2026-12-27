const express = require('express');
const db = require('../db');
const { optionalAuth, requireAuth } = require('../middleware/auth');
const access = require('../utils/access');
const asyncHandler = require('../utils/asyncHandler');
const { isWorkbook, workbookParentId } = require('../utils/workbooks');
const { testKind } = require('../utils/testKinds');
const { limitOf } = require('../utils/examSetLock');
const { isGrammar, slugOf, readyFilter } = require('../utils/grammarFolders');
const { courseGuides } = require('../services/examTeach');

const router = express.Router();

/** Thông tin công khai của 1 khoá (không chứa nội dung bài học). */
async function publicCourse(level) {
  const ready = await readyFilter([level]);
  const lessons = await db.findWhere('lessons', (l) => l.levelId === level.id && ready(l));
  return {
    id: level.id, code: level.code, name: level.name, type: level.type,
    category: level.category, group: level.group || '',
    // Nhóm admin chọn cho menu; trống = web tự xếp (frontend/src/constants/menuGroups.js).
    menuGroup: level.menuGroup || '',
    // Thư mục ngữ pháp xem ở /ngu-phap/<slug>, khoá thường thì để trống.
    grammarSlug: isGrammar(level) ? slugOf(level) : '',
    coverUrl: level.coverUrl || null,
    price: level.price ?? null,
    description: level.description || '',
    // SEO: tiêu đề / mô tả hiện trên Google (admin nhập ở trang khoá học; trống thì tự tạo).
    seoTitle: String(level.seoTitle || '').trim().slice(0, 80),
    seoDescription: String(level.seoDescription || '').trim().slice(0, 200),
    updatedAt: level.updatedAt || level.createdAt || null,
    duration: level.duration || '',
    audience: level.audience || '',
    outcomes: Array.isArray(level.outcomes) ? level.outcomes : [],
    lessonCount: lessons.length,
    // Khoá luyện đề: trang khoá chỉ có mục Đề thi mẫu + Đề thi thật (không có Giáo trình/Sách bài tập).
    examOnly: level.examOnly === true,
    // Khoá miễn phí toàn bộ: mọi bài học được ngay, frontend ẩn giá/form đăng ký.
    openAccess: access.isFreeCourse(level),
    // Khoá có bộ đề chỉ mở vài đề đầu (lesson.freeExams): số đề miễn phí mỗi bộ; null = không khoá.
    freeExams: lessons.map(limitOf).find((n) => n !== null) ?? null,
    // Số bài học thử miễn phí thực có (khoá ít bài hơn giới hạn thì ít hơn).
    freeLessons: access.isFreeCourse(level) ? lessons.length : Math.min(lessons.length, access.freeLimit(level))
  };
}

// Khoá được bán = cấp độ đã đặt học phí (và không bị ẩn). Không cần đăng nhập.
const isListed = access.isForSale;

router.get('/', asyncHandler(async (req, res) => {
  const all = await db.all('levels');
  const levels = all.filter((l) => access.isOpenCourse(l) && !isWorkbook(l, all) && !isGrammar(l)).sort((a, b) => (a.order || 0) - (b.order || 0));
  const items = await Promise.all(levels.map(publicCourse));
  res.json(items);
}));

// Danh mục cho trang chủ công khai: mọi cấp độ không bị ẩn (kể cả chưa đặt học phí -
// hiện "Sắp mở", không có link đăng ký) + số liệu tổng. Chỉ thông tin giới thiệu, không lộ nội dung.
router.get('/catalog', asyncHandler(async (req, res) => {
  // Sách bài tập nằm trong khoá chính (mục "Sách bài tập"), không hiện thành khoá riêng.
  const all = await db.all('levels');
  const levels = all.filter((l) => l.listed !== false && !isWorkbook(l, all) && !isGrammar(l))
    .sort((a, b) => (a.order || 0) - (b.order || 0));
  const courses = await Promise.all(levels.map(async (l) => ({ ...(await publicCourse(l)), forSale: access.isOpenCourse(l) })));
  const ready = await readyFilter(all);
  const [lessons, words, sentences] = await Promise.all([db.findWhere('lessons', ready), db.all('words'), db.all('sentences')]);
  const used = new Set(lessons.map((l) => l.levelId));
  res.json({
    courses,
    // Thư mục ngữ pháp đã có bài để học (hiện ở menu).
    grammar: all.filter((l) => isGrammar(l) && access.isOpenCourse(l) && used.has(l.id)).sort((a, b) => (a.order || 0) - (b.order || 0))
      .map((l) => ({ id: l.id, name: l.name, slug: slugOf(l) })),
    stats: { courses: courses.length, lessons: lessons.length, words: words.length, sentences: sentences.length }
  });
}));

// Trang /ngu-phap: các thư mục ngữ pháp và bài trong từng thư mục. Khách và học viên chỉ nhận bài đã có file;
// quản trị / giáo viên nhận đủ mục lục (ready = false là bài đang chờ file). Phải khai báo trước '/:id'.
router.get('/grammar', optionalAuth, asyncHandler(async (req, res) => {
  const staff = access.isStaff(req.user);
  const levels = (await db.all('levels')).filter((l) => isGrammar(l) && (staff || access.isOpenCourse(l)))
    .sort((a, b) => (a.order || 0) - (b.order || 0));
  const ready = await readyFilter(levels);
  const folders = await Promise.all(levels.map(async (lv) => {
    const full = await access.canAccessLevel(req.user, lv.id);
    const limit = access.freeLimit(lv);
    const all = (await db.findWhere('lessons', (l) => l.levelId === lv.id)).sort(access.lessonSort);
    const free = new Set(all.filter(ready).slice(0, limit === null ? all.length : limit).map((l) => l.id));
    return {
      id: lv.id, slug: slugOf(lv), name: lv.name, listed: lv.listed !== false,
      lessons: all.filter((l) => staff || ready(l)).map((l) => ({
        id: l.id, order: l.order, title: l.title, htmlOnly: l.htmlOnly === true,
        grammar: l.grammar || null, ready: ready(l), open: full || free.has(l.id)
      }))
    };
  }));
  res.json({ folders });
}));

// Học viên: các khoá của tôi + trạng thái + tiến độ. Phải khai báo trước '/:id'.
router.get('/mine/list', requireAuth, asyncHandler(async (req, res) => {
  const enrollments = await db.findWhere('enrollments', (e) => e.userId === req.user.id && access.ACTIVE_STATUSES.includes(e.status));
  // Quyền vào sách bài tập (VD HSK3-SBT) hiện thành khoá chính (HSK3) - mỗi khoá chỉ 1 lần.
  const allLevels = await db.all('levels');
  const seen = new Set();
  const items = (await Promise.all(enrollments.map(async (e) => {
    let level = await db.find('levels', e.levelId);
    const parent = level ? workbookParentId(level, allLevels) : null;
    if (parent) level = allLevels.find((l) => l.id === parent) || level;
    if (!level || seen.has(level.id)) return null;
    seen.add(level.id);
    return {
      enrollmentId: e.id, status: e.status, grantedAt: e.grantedAt,
      startedAt: e.startedAt || null, completedAt: e.completedAt || null,
      progressPercent: await access.courseProgressPercent(req.user.id, level.id),
      course: await publicCourse(level)
    };
  }))).filter(Boolean);
  res.json(items);
}));

// Chi tiết + lộ trình: chỉ tiêu đề/mô tả từng bài, không lộ từ vựng, bài tập, file...
// free = bài học thử (vào học được ngay không cần đăng nhập).
router.get('/:id', asyncHandler(async (req, res) => {
  const level = await db.find('levels', req.params.id);
  if (!level || !access.isOpenCourse(level)) return res.status(404).json({ error: 'Không tìm thấy khoá học' });
  const ready = await readyFilter([level]);
  const roadmapOf = async (lv) => {
    const limit = access.freeLimit(lv);
    return (await db.findWhere('lessons', (l) => l.levelId === lv.id && ready(l)))
      .sort(access.lessonSort)
      .map((l, i) => ({ id: l.id, order: l.order, title: l.title, description: l.description || '', coverUrl: l.coverUrl || null, htmlOnly: l.htmlOnly === true, examId: l.examId || null, free: limit === null || i < limit }));
  };
  const lessons = await roadmapOf(level);
  const allLevels = await db.all('levels');
  const workbooks = await Promise.all(allLevels
    .filter((l) => l.listed !== false && workbookParentId(l, allLevels) === level.id)
    .sort((a, b) => (a.order || 0) - (b.order || 0))
    .map(async (l) => ({ id: l.id, code: l.code, name: l.name, lessons: await roadmapOf(l) })));
  const lessonIds = new Set(lessons.map((l) => l.id));
  const [words, grammarPoints, sentences, tests] = await Promise.all([
    db.findWhere('words', (w) => lessonIds.has(w.lessonId)),
    db.findWhere('grammarPoints', (g) => lessonIds.has(g.lessonId)),
    db.findWhere('sentences', (s) => lessonIds.has(s.lessonId)),
    db.findWhere('courseTests', (t) => t.levelId === level.id && t.fileKey && t.published !== false)
  ]);
  res.json({
    ...(await publicCourse(level)),
    roadmap: lessons,
    workbooks,
    examGuides: courseGuides(level.code),
    tests: tests.sort(access.lessonSort).map((t) => ({ id: t.id, title: t.title, kind: testKind(t) })),
    stats: { words: words.length, grammarPoints: grammarPoints.length, sentences: sentences.length }
  });
}));

module.exports = router;
