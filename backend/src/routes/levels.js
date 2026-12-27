const express = require('express');
const db = require('../db');
const { requireAuth, requireRole } = require('../middleware/auth');
const access = require('../utils/access');
const { mediaUpload } = require('../middleware/upload');
const storage = require('../storage');
const { isGrammar, readyFilter } = require('../utils/grammarFolders');
const asyncHandler = require('../utils/asyncHandler');
const { courseGuides } = require('../services/examTeach');

const router = express.Router();

/**
 * Loại cấp độ luôn quyết định danh mục/nhóm con hiển thị ở sidebar - admin
 * chỉ cần chọn "Loại", không cần tự chọn danh mục/nhóm con thủ công (tránh
 * chọn sai khiến cấp độ "lạc" khỏi đúng mục trên sidebar).
 */
const TYPE_PLACEMENT = {
  HSK: { category: 'hsk_hskk', group: 'HSK 3.0' },
  HSKK: { category: 'hsk_hskk', group: 'HSKK' },
  YCT: { category: 'kids', group: '' },
  KIDS: { category: 'kids', group: '' },
  CONVO: { category: 'conversation', group: '' },
  BOYA: { category: 'boya', group: '' },
  GRAMMAR: { category: 'grammar', group: '' },
  VIET: { category: 'vietnamese', group: '' }
};

function withPlacement(body) {
  const placement = TYPE_PLACEMENT[body.type];
  return placement ? { ...body, ...placement } : body;
}

// Học viên chỉ thấy các cấp độ/khoá học đã được cấp quyền (catalog công khai nằm ở /api/courses).
router.get('/', requireAuth, asyncHandler(async (req, res) => {
  let items = await db.all('levels');
  const allowed = await access.allowedLevelIds(req.user);
  if (allowed) {
    // Thư mục ngữ pháp chưa có bài nào có file thì học viên chưa thấy.
    const ready = await readyFilter(items);
    const used = new Set((await db.findWhere('lessons', ready)).map((l) => l.levelId));
    items = items.filter((it) => allowed.has(it.id) && (!isGrammar(it) || used.has(it.id)));
  }
  if (req.query.type !== undefined) items = items.filter((it) => String(it.type) === String(req.query.type));
  res.json(items);
}));

/**
 * Trang "Khoá / Mở khoá" của admin: mọi khoá kèm số bài và trạng thái hiện tại.
 * Mở khoá = mọi bài học miễn phí (freeLessons -1); Khoá = chỉ học thử N bài đầu (freeLessons = N,
 * mặc định access.LOCK_FREE_LESSONS = 2), từ bài N+1 phải được admin mở khoá cho tài khoản.
 */
const LOCK_FREE_LESSONS = access.LOCK_FREE_LESSONS;
// Số bài học thử khi khoá: admin gửi kèm freeLessons (0-50), không gửi = mặc định.
const lockCount = (v) => {
  const n = parseInt(v, 10);
  return Number.isInteger(n) && n >= 0 && n <= 50 ? n : LOCK_FREE_LESSONS;
};
const lockState = (level, lessonCount) => {
  const limit = access.freeLimit(level);
  return {
    id: level.id, code: level.code, name: level.name, type: level.type, category: level.category,
    group: level.group || '', order: level.order ?? 0, listed: level.listed !== false, lessonCount,
    unlocked: limit === null, freeLessons: limit === null ? lessonCount : Math.min(limit, lessonCount)
  };
};

router.get('/locks', requireAuth, requireRole('admin'), asyncHandler(async (req, res) => {
  const [levels, lessons] = await Promise.all([db.all('levels'), db.all('lessons')]);
  const counts = {};
  lessons.forEach((l) => { counts[l.levelId] = (counts[l.levelId] || 0) + 1; });
  res.json({ lockFreeLessons: LOCK_FREE_LESSONS, items: levels.map((lv) => lockState(lv, counts[lv.id] || 0)) });
}));

// Khoá / mở hàng loạt: { unlocked: true|false, category?: 'hsk_hskk'|'kids'|'conversation'|... } - bỏ trống category = mọi khoá.
router.put('/locks/all', requireAuth, requireRole('admin'), asyncHandler(async (req, res) => {
  const unlocked = req.body.unlocked === true;
  const category = req.body.category ? String(req.body.category) : null;
  const levels = (await db.all('levels')).filter((lv) => !category || lv.category === category || (category === 'other' && !lv.category));
  const n = lockCount(req.body.freeLessons);
  for (const lv of levels) await db.update('levels', lv.id, { freeLessons: unlocked ? -1 : n });
  access.invalidateFreeLessons();
  await db.logActivity(req.user.id, unlocked ? 'unlock_all_courses' : 'lock_all_courses', { category, count: levels.length });
  res.json({ changed: levels.length });
}));

router.put('/:id/lock', requireAuth, requireRole('admin'), asyncHandler(async (req, res) => {
  const unlocked = req.body.unlocked === true;
  const item = await db.update('levels', req.params.id, { freeLessons: unlocked ? -1 : lockCount(req.body.freeLessons) });
  access.invalidateFreeLessons();
  if (!item) return res.status(404).json({ error: 'Không tìm thấy khoá học' });
  const lessons = await db.findWhere('lessons', (l) => l.levelId === item.id);
  await db.logActivity(req.user.id, unlocked ? 'unlock_course' : 'lock_course', { levelId: item.id, name: item.name });
  res.json(lockState(item, lessons.length));
}));

router.get('/:id', requireAuth, asyncHandler(async (req, res) => {
  const item = await db.find('levels', req.params.id);
  if (!item) return res.status(404).json({ error: 'Không tìm thấy' });
  if (!(await access.canAccessLevel(req.user, item.id))) return access.deny(res);
  res.json({ ...item, examGuides: courseGuides(item.code) });
}));

router.post('/', requireAuth, requireRole('admin'), asyncHandler(async (req, res) => {
  const item = await db.insert('levels', withPlacement(req.body));
  access.invalidateFreeLessons();
  res.status(201).json(item);
}));

router.put('/:id', requireAuth, requireRole('admin'), asyncHandler(async (req, res) => {
  const item = await db.update('levels', req.params.id, withPlacement(req.body));
  // Đổi học phí/ẩn khoá làm thay đổi bài học thử.
  access.invalidateFreeLessons();
  if (!item) return res.status(404).json({ error: 'Không tìm thấy' });
  res.json(item);
}));

const COVER_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

// Admin tải ảnh bìa (dạng bìa sách) cho cấp độ/khoá học - hiện ở trang chủ, danh sách và chi tiết khoá.
router.post('/:id/cover', requireAuth, requireRole('admin'), mediaUpload.single('file'), asyncHandler(async (req, res) => {
  const level = await db.find('levels', req.params.id);
  if (!level) return res.status(404).json({ error: 'Không tìm thấy' });
  if (!req.file) return res.status(400).json({ error: 'Thiếu file ảnh' });
  if (!COVER_TYPES.includes(req.file.mimetype)) {
    return res.status(400).json({ error: 'Chỉ nhận ảnh JPG, PNG, WEBP hoặc GIF' });
  }
  try {
    const { url } = await storage.saveCover(req.file.buffer, req.file.originalname, req.file.mimetype);
    const updated = await db.update('levels', level.id, { coverUrl: url });
    await db.logActivity(req.user.id, 'level_cover_upload', { levelId: level.id });
    res.json(updated);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Tải ảnh bìa lên thất bại' });
  }
}));

router.delete('/:id/cover', requireAuth, requireRole('admin'), asyncHandler(async (req, res) => {
  const updated = await db.update('levels', req.params.id, { coverUrl: null });
  if (!updated) return res.status(404).json({ error: 'Không tìm thấy' });
  res.json(updated);
}));

router.delete('/:id', requireAuth, requireRole('admin'), asyncHandler(async (req, res) => {
  const ok = await db.remove('levels', req.params.id);
  access.invalidateFreeLessons();
  if (!ok) return res.status(404).json({ error: 'Không tìm thấy' });
  res.json({ success: true });
}));

module.exports = router;
