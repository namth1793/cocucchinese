const express = require('express');
const db = require('../db');
const { requireAuth, optionalAuth, requireRole } = require('../middleware/auth');
const access = require('../utils/access');
const asyncHandler = require('../utils/asyncHandler');
const roadmap = require('../services/roadmap');
const classRoadmap = require('../services/classRoadmap');
const { cleanGoal } = require('../services/roadmapGoals');

const router = express.Router();

const { moduleScore } = access;

// Lộ trình của tôi. ?levelId= chỉ lấy 1 khoá (kể cả khoá chưa bắt đầu học).
router.get('/roadmap', requireAuth, asyncHandler(async (req, res) => {
  const levelId = req.query.levelId ? String(req.query.levelId) : null;
  const { on: selfStudy } = await roadmap.settings();
  if (levelId) {
    const data = await roadmap.forUser(req.user, levelId);
    return res.json(selfStudy ? data : { ...data, courses: data.courses.map((c) => ({ ...c, goal: null })) });
  }
  const classes = await classRoadmap.forStudent(req.user);
  const own = selfStudy ? await roadmap.forUser(req.user) : { courses: [], others: [] };
  return res.json({ ...own, selfStudy, classes });
}));

// Quản trị / giáo viên: bảng theo dõi mọi học viên, và chi tiết từng bài của 1 học viên trong 1 khoá.
const staffOnly = requireRole('admin', 'teacher');
router.get('/roadmap/students', requireAuth, staffOnly, asyncHandler(async (req, res) => {
  res.json(await roadmap.overview());
}));
router.get('/roadmap/students/:userId/:levelId', requireAuth, staffOnly, asyncHandler(async (req, res) => {
  const target = await db.find('users', req.params.userId);
  if (!target || target.role !== 'student') return res.status(404).json({ error: 'Không tìm thấy học viên' });
  const { courses } = await roadmap.forUser(target, req.params.levelId);
  if (!courses.length) return res.status(404).json({ error: 'Không tìm thấy khoá học' });
  res.json(courses[0]);
}));

// Điều kiện hoàn thành lộ trình và mức thưởng của từng khoá: chỉ quản trị chính.
const mainAdmin = requireRole('admin');
router.get('/roadmap/self-study', requireAuth, mainAdmin, asyncHandler(async (req, res) => {
  res.json(await roadmap.settings());
}));
router.put('/roadmap/self-study', requireAuth, mainAdmin, asyncHandler(async (req, res) => {
  const patch = {};
  for (const key of ['on', 'reward']) if (typeof req.body[key] === 'boolean') patch[key] = req.body[key];
  await roadmap.saveSettings(patch);
  res.json(await roadmap.settings());
}));

// Lớp có giáo viên: xem theo quyền trang điểm danh, người có quyền đó điều chỉnh được từng buổi;
// chỉ quản trị chính được nối lớp với khoá học, tài khoản và đặt số buổi của từng bài.
const attendanceOnly = asyncHandler(async (req, res, next) => {
  if (access.canAttendance(await db.find('users', req.user.id))) return next();
  return res.status(403).json({ code: 'NO_ATTENDANCE', error: 'Tài khoản của bạn chưa được cấp quyền xem điểm danh. Nhờ quản trị chính cấp ở mục Điểm danh, phần "Ai được xem điểm danh".' });
});
const sendClasses = async (req, res) => res.json(await classRoadmap.overview(access.isMainAdmin(req.user)));
router.get('/roadmap/classes', requireAuth, attendanceOnly, asyncHandler(sendClasses));
router.put('/roadmap/classes/:classId', requireAuth, mainAdmin, asyncHandler(async (req, res) => {
  const { error, status } = await classRoadmap.saveLink(req.params.classId, req.body);
  if (error) return res.status(status || 400).json({ error });
  return sendClasses(req, res);
}));
router.put('/roadmap/classes/:classId/sessions/:sessionId', requireAuth, attendanceOnly, asyncHandler(async (req, res) => {
  const { error, status } = await classRoadmap.saveMark(req.params.classId, req.params.sessionId, req.body.mark ?? null);
  if (error) return res.status(status || 400).json({ error });
  return sendClasses(req, res);
}));
router.put('/roadmap/courses/:levelId/sessions', requireAuth, mainAdmin, asyncHandler(async (req, res) => {
  const { error, status } = await classRoadmap.saveSessions(req.params.levelId, req.body.sessions);
  if (error) return res.status(status || 400).json({ error });
  return sendClasses(req, res);
}));
router.put('/roadmap/classes/:classId/students/:studentId', requireAuth, mainAdmin, asyncHandler(async (req, res) => {
  const { error, status } = await classRoadmap.saveMember(req.params.classId, req.params.studentId, req.body.userId ?? null);
  if (error) return res.status(status || 400).json({ error });
  return sendClasses(req, res);
}));

router.get('/roadmap/goals', requireAuth, mainAdmin, asyncHandler(async (req, res) => {
  res.json(await roadmap.goalList());
}));
// applyAll: chép điều kiện sang mọi khoá, riêng mức thưởng của các khoá khác giữ nguyên.
router.put('/roadmap/goals/:levelId', requireAuth, mainAdmin, asyncHandler(async (req, res) => {
  const { goal, error, field } = cleanGoal(req.body.goal || {});
  if (error) return res.status(400).json({ error, field });
  const list = await roadmap.goalList();
  if (!list.some((c) => c.courseId === req.params.levelId)) return res.status(404).json({ error: 'Không tìm thấy khoá học' });
  for (const c of list) {
    if (c.courseId === req.params.levelId) await db.update('levels', c.courseId, { roadmapGoal: goal });
    else if (req.body.applyAll === true) await db.update('levels', c.courseId, { roadmapGoal: { ...goal, reward: c.goal.reward } });
  }
  res.json(await roadmap.goalList());
}));
// Đánh dấu đã trao / chưa trao thưởng cho học viên đạt đủ điều kiện.
router.put('/roadmap/awards/:userId/:levelId', requireAuth, mainAdmin, asyncHandler(async (req, res) => {
  const award = (await db.findWhere('roadmapAwards', (a) => a.userId === req.params.userId && a.courseId === req.params.levelId))[0];
  if (!award) return res.status(404).json({ error: 'Học viên chưa đạt đủ điều kiện' });
  const givenAt = req.body.given === true ? new Date().toISOString() : null;
  await db.update('roadmapAwards', award.id, { givenAt });
  res.json({ givenAt });
}));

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
/** File thuộc bài trên địa chỉ, hoặc đã được chuyển sang bài khác lúc học viên đang mở (tab cũ vẫn gửi bài cũ). */
const sameOrMoved = async (req, page) => !!page && (page.lessonId === req.params.lessonId
  || (!!page.lessonId && access.canAccessLesson(req.user, page.lessonId)));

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
  // File bài học không tự chấm điểm: đếm riêng thời gian mở file để tính "đã học xong" (services/roadmap.js).
  const pageId = String((req.body && req.body.timedPageId) || '');
  if (pageId && add) {
    const page = await db.find('htmlPages', pageId);
    if (await sameOrMoved(req, page)) {
      const prog = await db.getOrCreateProgress(req.user.id, page.lessonId);
      const pageSeconds = prog.pageSeconds || {};
      await db.update('progress', prog.id, { pageSeconds: { ...pageSeconds, [pageId]: (pageSeconds[pageId] || 0) + add } });
    }
  }
  res.json({ added: add });
}));

/**
 * Video bài giảng: trang xem gửi các đoạn (1% thời lượng, số 0-99) vừa phát. Cộng dồn qua nhiều lần xem,
 * nên xem nửa hôm nay, nửa ngày mai vẫn đủ; tua qua thì đoạn bị tua không được tính.
 */
router.post('/:lessonId/video', requireAuth, access.requireLessonAccess(), asyncHandler(async (req, res) => {
  const lesson = await db.find('lessons', req.params.lessonId);
  if (!lesson.videoUrl) return res.status(404).json({ error: 'Bài này chưa có video' });
  const parts = (Array.isArray(req.body.parts) ? req.body.parts : []).filter((n) => Number.isInteger(n) && n >= 0 && n < 100);
  const prog = await db.getOrCreateProgress(req.user.id, lesson.id);
  const old = prog.video && prog.video.url === lesson.videoUrl ? prog.video.parts : [];
  const seen = [...new Set([...old, ...parts])].sort((a, b) => a - b);
  await db.update('progress', prog.id, { video: { url: lesson.videoUrl, parts: seen, percent: seen.length, at: new Date().toISOString() } });
  res.json(await roadmap.lessonForUser(req.user.id, lesson.id));
}));

/** Trạng thái lộ trình của 1 bài: xong chưa, còn thiếu phần nào. */
router.get('/:lessonId/state', requireAuth, access.requireLessonAccess(), asyncHandler(async (req, res) => {
  res.json(await roadmap.lessonForUser(req.user.id, req.params.lessonId));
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
  if (!(await sameOrMoved(req, page))) return res.status(404).json({ error: 'Không tìm thấy bài học' });
  const { score, max } = req.body;
  const ok = (n) => typeof n === 'number' && Number.isFinite(n) && n >= 0;
  if (!ok(score) || !ok(max) || max <= 0 || score > max) return res.status(400).json({ error: 'Điểm không hợp lệ' });
  const prog = await db.getOrCreateProgress(req.user.id, page.lessonId);
  const html = (prog.modules && prog.modules.html) || {};
  const percent = Math.round((score / max) * 100);
  const before = (html.pages && html.pages[page.id]) || {};
  // stage 'test' = điểm mục KIỂM TRA (hoặc bài nộp cả file): tính vào lộ trình, giữ điểm cao nhất từng phần.
  // 0 điểm = nộp giấy trắng, chưa tính là đã làm.
  const roadmapPart = {};
  if (req.body.stage === 'test' && score > 0) {
    const key = String(req.body.testKey || 'all').slice(0, 40);
    const total = Number(req.body.testTotal);
    const tests = before.tests || {};
    roadmapPart.tests = { ...tests, [key]: { best: Math.max(percent, tests[key] ? tests[key].best : 0), at: new Date().toISOString() } };
    roadmapPart.testTotal = Number.isInteger(total) && total > 0 && total <= 50 ? total : 1;
  }
  const pages = { ...html.pages, [page.id]: { ...before, score, max, percent, at: new Date().toISOString(), ...roadmapPart } };
  await db.update('progress', prog.id, { modules: { ...prog.modules, html: { pages } } });
  res.json(await roadmap.lessonForUser(req.user.id, page.lessonId));
}));

router.get('/:lessonId', optionalAuth, access.requireLessonAccess(), asyncHandler(async (req, res) => {
  if (!req.user) return res.json(guestProgress(req.params.lessonId));
  res.json(await db.getOrCreateProgress(req.user.id, req.params.lessonId));
}));

module.exports = router;
