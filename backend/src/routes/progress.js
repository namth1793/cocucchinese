const express = require('express');
const db = require('../db');
const { requireAuth, optionalAuth } = require('../middleware/auth');
const access = require('../utils/access');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

const { moduleScore } = access;

// Ngày theo giờ Việt Nam (UTC+7) để "hôm nay" khớp với học viên, không lệch sau 17h giờ VN.
const VN_OFFSET = 7 * 3600 * 1000;
function dateKey(d) {
  return new Date(d.getTime() + VN_OFFSET).toISOString().slice(0, 10);
}
const shiftDay = (key, n) => {
  const d = new Date(`${key}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

// Các hoạt động được tính là "có học" trong ngày (không tính thao tác quản trị hay chỉ đăng nhập).
const STUDY_LOGS = new Set(['view_html_page', 'view_course_test', 'view_slide', 'view_exam_paper']);
const MIN_STUDY_SECONDS = 60;

/** Các ngày (giờ VN) học viên thật sự học: học ≥ 1 phút, mở bài học/bài kiểm tra, hoặc nộp bài. */
async function studyDates(userId) {
  const [times, logs, results] = await Promise.all([
    db.findWhere('studyTime', (t) => t.userId === userId),
    db.findWhere('activityLogs', (l) => l.userId === userId && STUDY_LOGS.has(l.type)),
    db.findWhere('testResults', (r) => r.userId === userId)
  ]);
  const dates = new Set(times.filter((t) => (t.seconds || 0) >= MIN_STUDY_SECONDS).map((t) => t.date));
  logs.forEach((l) => dates.add(dateKey(new Date(l.createdAt))));
  results.forEach((r) => dates.add(dateKey(new Date(r.createdAt))));
  return { dates, times, results };
}

/** Chuỗi hiện tại (hôm nay chưa học thì tính tới hôm qua, để chuỗi không "mất" từ sáng sớm), chuỗi dài nhất, 7 ngày trong tuần này. */
function streakOf(dates) {
  const today = dateKey(new Date());
  let cursor = dates.has(today) ? today : shiftDay(today, -1);
  let current = 0;
  while (dates.has(cursor)) { current += 1; cursor = shiftDay(cursor, -1); }

  let best = 0;
  let run = 0;
  let prev = null;
  [...dates].sort().forEach((d) => {
    run = prev && shiftDay(prev, 1) === d ? run + 1 : 1;
    best = Math.max(best, run);
    prev = d;
  });

  const weekday = (new Date(`${today}T00:00:00Z`).getUTCDay() + 6) % 7; // Thứ 2 = 0 ... Chủ nhật = 6
  const monday = shiftDay(today, -weekday);
  const activeDays = Array.from({ length: 7 }, (_, i) => dates.has(shiftDay(monday, i)));
  return { currentStreak: current, bestStreak: best, activeDays, studiedToday: dates.has(today) };
}

// Chuỗi ngày học liên tiếp + các ngày đã học trong tuần này (T2-CN), tính từ hoạt động học thật - không phải số giả lập.
router.get('/streak', requireAuth, asyncHandler(async (req, res) => {
  const { dates } = await studyDates(req.user.id);
  res.json(streakOf(dates));
}));

/**
 * Ghi thời gian học: trang bài học gửi mỗi ~30 giây khi học viên đang mở bài (tab đang hiển thị).
 * Máy chủ chỉ cộng tối đa bằng khoảng thời gian thật kể từ lần gửi trước (và ≤ 90 giây/lần),
 * nên mở nhiều tab hay gửi dồn cũng không thổi phồng được số giờ.
 */
const MAX_PING_SECONDS = 90;
router.post('/:lessonId/ping', requireAuth, access.requireLessonAccess(), asyncHandler(async (req, res) => {
  const now = Date.now();
  const date = dateKey(new Date(now));
  const asked = Math.max(0, Math.min(MAX_PING_SECONDS, Math.round(Number(req.body.seconds) || 0)));
  const doc = (await db.findWhere('studyTime', (t) => t.userId === req.user.id && t.date === date))[0];
  const since = doc && doc.lastPingAt ? Math.floor((now - Date.parse(doc.lastPingAt)) / 1000) : MAX_PING_SECONDS;
  const add = Math.max(0, Math.min(asked, since));
  const lessonId = req.params.lessonId;
  if (!doc) {
    await db.insert('studyTime', { userId: req.user.id, date, seconds: add, lessons: [lessonId], lastLessonId: lessonId, lastPingAt: new Date(now).toISOString() });
  } else {
    const lessons = (doc.lessons || []).includes(lessonId) ? doc.lessons : [...(doc.lessons || []), lessonId];
    await db.update('studyTime', doc.id, { seconds: (doc.seconds || 0) + add, lessons, lastLessonId: lessonId, lastPingAt: new Date(now).toISOString() });
  }
  res.json({ added: add });
}));

/** Hồ sơ học tập của chính học viên: chỉ số thật lấy từ thời gian học, bài đã học, bài kiểm tra đã nộp. */
router.get('/profile', requireAuth, asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { dates, times, results } = await studyDates(userId);
  const progs = await db.findWhere('progress', (p) => p.userId === userId && Object.keys(p.modules || {}).length > 0);

  const today = dateKey(new Date());
  const weekStart = shiftDay(today, -6);
  const totalSeconds = times.reduce((s, t) => s + (t.seconds || 0), 0);
  const todaySeconds = times.filter((t) => t.date === today).reduce((s, t) => s + (t.seconds || 0), 0);
  const weekSeconds = times.filter((t) => t.date >= weekStart).reduce((s, t) => s + (t.seconds || 0), 0);

  const lessonIds = new Set(progs.map((p) => p.lessonId));
  times.forEach((t) => (t.lessons || []).forEach((id) => lessonIds.add(id)));

  const scored = results.filter((r) => typeof r.score === 'number' && typeof r.max === 'number' && r.max > 0);
  const avgPercent = scored.length ? Math.round(scored.reduce((s, r) => s + (r.score / r.max) * 100, 0) / scored.length) : null;

  // "Bạn đang học": khoá của bài học gần nhất.
  const latest = [...times].sort((a, b) => String(b.lastPingAt || b.date).localeCompare(String(a.lastPingAt || a.date)))[0];
  const lesson = latest && latest.lastLessonId ? await db.find('lessons', latest.lastLessonId) : null;
  const level = lesson ? await db.find('levels', lesson.levelId) : null;

  res.json({
    ...streakOf(dates),
    totalMinutes: Math.round(totalSeconds / 60),
    todayMinutes: Math.round(todaySeconds / 60),
    weekMinutes: Math.round(weekSeconds / 60),
    studyDays: dates.size,
    lessonsStudied: lessonIds.size,
    testsDone: results.length,
    avgPercent,
    current: lesson ? { lessonId: lesson.id, lessonTitle: lesson.title, levelId: level ? level.id : lesson.levelId, levelName: level ? level.name : '' } : null
  });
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
