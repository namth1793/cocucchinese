const express = require('express');
const db = require('../db');
const { requireAuth, optionalAuth } = require('../middleware/auth');
const access = require('../utils/access');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

const { moduleScore } = access;

function dateKey(d) {
  return d.toISOString().slice(0, 10);
}

// Chuỗi ngày học liên tiếp + các ngày đã học trong tuần này (T2-CN), tính từ
// nhật ký hoạt động thật (đăng nhập, làm bài...) - không phải số giả lập.
router.get('/streak', requireAuth, asyncHandler(async (req, res) => {
  const logs = await db.findWhere('activityLogs', (l) => l.userId === req.user.id);
  const activeDates = new Set(logs.map((l) => dateKey(new Date(l.createdAt))));

  let currentStreak = 0;
  const cursor = new Date();
  while (activeDates.has(dateKey(cursor))) {
    currentStreak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  const now = new Date();
  const mondayOffset = (now.getDay() + 6) % 7; // Thứ 2 = 0 ... Chủ nhật = 6
  const monday = new Date(now);
  monday.setDate(now.getDate() - mondayOffset);
  const activeDays = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    activeDays.push(activeDates.has(dateKey(d)));
  }

  res.json({ currentStreak, activeDays });
}));

router.get('/review/all', requireAuth, asyncHandler(async (req, res) => {
  // Chỉ ôn tập từ/câu thuộc các khoá còn quyền truy cập.
  const own = await db.findWhere('progress', (p) => p.userId === req.user.id);
  const progs = await access.filterAsync(own, (p) => access.canAccessLesson(req.user, p.lessonId));
  const words = [];
  const sentences = [];
  for (const p of progs) {
    for (const w of (p.wrongItems || [])) {
      if (w.itemType === 'word') {
        const word = await db.find('words', w.itemId);
        if (word && !words.find((x) => x.id === word.id)) words.push(word);
      } else if (w.itemType === 'sentence') {
        const sentence = await db.find('sentences', w.itemId);
        if (sentence && !sentences.find((x) => x.id === sentence.id)) sentences.push(sentence);
      }
    }
  }
  res.json({ words, sentences });
}));

router.delete('/review/:itemId', requireAuth, asyncHandler(async (req, res) => {
  const progs = await db.findWhere('progress', (p) => p.userId === req.user.id);
  await Promise.all(progs.map((p) => {
    const wrongItems = (p.wrongItems || []).filter((w) => w.itemId !== req.params.itemId);
    if (wrongItems.length !== (p.wrongItems || []).length) return db.update('progress', p.id, { wrongItems });
    return null;
  }));
  res.json({ success: true });
}));

/** Tiến độ rỗng cho khách học thử bài miễn phí - không tạo bản ghi progress. */
const guestProgress = (lessonId) => ({ lessonId, modules: {}, wrongItems: [], guest: true });

router.get('/:lessonId/summary', optionalAuth, access.requireLessonAccess(), asyncHandler(async (req, res) => {
  const prog = req.user ? await db.getOrCreateProgress(req.user.id, req.params.lessonId) : guestProgress(req.params.lessonId);
  const scores = {};
  Object.keys(prog.modules || {}).forEach((key) => { scores[key] = moduleScore(prog.modules[key]); });
  const numeric = Object.values(scores).filter((v) => typeof v === 'number');
  const overallPercent = numeric.length ? Math.round(numeric.reduce((a, b) => a + b, 0) / numeric.length) : 0;
  res.json({
    lessonId: req.params.lessonId,
    scores,
    overallPercent,
    wrongWordsCount: (prog.wrongItems || []).filter((w) => w.itemType === 'word').length,
    wrongSentencesCount: (prog.wrongItems || []).filter((w) => w.itemType === 'sentence').length,
    guest: !req.user
  });
}));

router.post('/:lessonId/complete-module', optionalAuth, access.requireLessonAccess(), asyncHandler(async (req, res) => {
  const { module: moduleName } = req.body;
  if (!req.user) return res.json(guestProgress(req.params.lessonId));
  const prog = await db.getOrCreateProgress(req.user.id, req.params.lessonId);
  const modules = { ...prog.modules, [moduleName]: { completed: true } };
  res.json(await db.update('progress', prog.id, { modules }));
}));

// Điểm do file bài học HTML tự chấm (script nhận điểm nối vào file lúc xem, xem utils/resultCapture.client.js).
router.post('/:lessonId/html-result', optionalAuth, access.requireLessonAccess(), asyncHandler(async (req, res) => {
  if (!req.user) return res.json(guestProgress(req.params.lessonId));
  const page = await db.find('htmlPages', String(req.body.htmlPageId || ''));
  if (!page || page.lessonId !== req.params.lessonId) return res.status(404).json({ error: 'Không tìm thấy bài học' });
  const { score, max } = req.body;
  const ok = (n) => typeof n === 'number' && Number.isFinite(n) && n >= 0;
  if (!ok(score) || !ok(max) || max <= 0 || score > max) return res.status(400).json({ error: 'Điểm không hợp lệ' });
  const prog = await db.getOrCreateProgress(req.user.id, req.params.lessonId);
  const html = (prog.modules && prog.modules.html) || {};
  const pages = { ...html.pages, [page.id]: { score, max, percent: Math.round((score / max) * 100), at: new Date().toISOString() } };
  res.json(await db.update('progress', prog.id, { modules: { ...prog.modules, html: { pages } } }));
}));

router.get('/:lessonId', optionalAuth, access.requireLessonAccess(), asyncHandler(async (req, res) => {
  if (!req.user) return res.json(guestProgress(req.params.lessonId));
  res.json(await db.getOrCreateProgress(req.user.id, req.params.lessonId));
}));

module.exports = router;
