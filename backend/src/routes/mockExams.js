const express = require('express');
const crypto = require('crypto');
const db = require('../db');
const { requireAuth, optionalAuth, requireRole } = require('../middleware/auth');
const access = require('../utils/access');
const asyncHandler = require('../utils/asyncHandler');
const notifier = require('../services/notifier');

/**
 * Phòng thi ảo (giống phòng thi thật trên máy): đề gồm nhiều phần (Nghe / Đọc / Viết), mỗi phần
 * nhiều câu. Học viên làm bài có đồng hồ đếm ngược, danh sách câu bên trái, nộp bài thì server chấm
 * (đáp án không bao giờ gửi xuống máy học viên trước khi nộp) và lưu điểm theo tài khoản.
 *
 * Quyền làm đề: staff luôn được; đề "miễn phí" (hoặc không gắn khoá) ai đăng nhập cũng làm được;
 * đề gắn khoá chỉ mở cho học viên đã được cấp quyền khoá đó (giống mở khoá khoá học).
 *
 * mockExams: { title, description, levelId, hskLabel, durationMinutes, passPercent, free, published,
 *              order, sections: [{ id, title, skill, instruction, audioUrl, sharedOptions, questions }] }
 * question:  { id, type: 'choice'|'judge'|'text', prompt, imageUrl, audioUrl, options: [{ key, text, imageUrl }],
 *              answer, explanation, points }
 */
const router = express.Router();
const staffOnly = requireRole('admin', 'teacher');

const SKILLS = ['nghe', 'doc', 'viet', 'noi'];
const TYPES = ['choice', 'judge', 'text'];
const GRACE_MS = 2 * 60 * 1000;
const str = (v, max = 2000) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const url = (v) => {
  const s = str(v, 1000);
  return /^(https?:\/\/|\/uploads\/)/i.test(s) ? s : '';
};
const newId = () => crypto.randomUUID().slice(0, 8);
const byOrder = (a, b) => (a.order ?? 0) - (b.order ?? 0) || String(a.createdAt).localeCompare(String(b.createdAt));

function cleanOptions(list) {
  return (Array.isArray(list) ? list : []).slice(0, 12).map((o, i) => ({
    key: str(o && o.key, 4) || String.fromCharCode(65 + i),
    text: str(o && o.text, 500),
    imageUrl: url(o && o.imageUrl)
  }));
}

function cleanQuestion(q) {
  const type = TYPES.includes(q && q.type) ? q.type : 'choice';
  const points = Number(q && q.points);
  return {
    id: str(q && q.id, 40) || newId(),
    type,
    prompt: str(q && q.prompt, 4000),
    imageUrl: url(q && q.imageUrl),
    audioUrl: url(q && q.audioUrl),
    options: type === 'choice' ? cleanOptions(q && q.options) : [],
    answer: str(q && q.answer, 500),
    explanation: str(q && q.explanation, 4000),
    points: Number.isFinite(points) && points > 0 ? Math.min(points, 100) : 1
  };
}

function cleanSections(list) {
  return (Array.isArray(list) ? list : []).slice(0, 20).map((s, i) => ({
    id: str(s && s.id, 40) || newId(),
    title: str(s && s.title, 200) || `Phần ${i + 1}`,
    skill: SKILLS.includes(s && s.skill) ? s.skill : 'nghe',
    instruction: str(s && s.instruction, 2000),
    audioUrl: url(s && s.audioUrl),
    sharedOptions: cleanOptions(s && s.sharedOptions),
    questions: (Array.isArray(s && s.questions) ? s.questions : []).slice(0, 200).map(cleanQuestion)
  }));
}

function cleanExam(body, partial = false) {
  const out = {};
  const has = (k) => !partial || Object.prototype.hasOwnProperty.call(body, k);
  if (has('title')) out.title = str(body.title, 200) || 'Đề thi thử';
  if (has('description')) out.description = str(body.description, 2000);
  if (has('hskLabel')) out.hskLabel = str(body.hskLabel, 60);
  if (has('levelId')) out.levelId = str(body.levelId, 60) || null;
  if (has('durationMinutes')) {
    const n = Number(body.durationMinutes);
    out.durationMinutes = Number.isFinite(n) && n > 0 ? Math.min(Math.round(n), 600) : 40;
  }
  if (has('passPercent')) {
    const n = Number(body.passPercent);
    out.passPercent = Number.isFinite(n) && n >= 0 && n <= 100 ? n : 60;
  }
  if (has('free')) out.free = body.free === true;
  if (has('published')) out.published = body.published === true;
  if (has('order') && body.order !== undefined && body.order !== '') out.order = Number(body.order) || 0;
  if (has('sections')) out.sections = cleanSections(body.sections);
  return out;
}

const questionCount = (exam) => (exam.sections || []).reduce((n, s) => n + (s.questions || []).length, 0);

/** Thông tin đề cho danh sách (không có câu hỏi). */
function summary(exam, extra = {}) {
  return {
    id: exam.id, title: exam.title, description: exam.description || '', hskLabel: exam.hskLabel || '',
    levelId: exam.levelId || null, durationMinutes: exam.durationMinutes || 40, passPercent: exam.passPercent ?? 60,
    free: exam.free === true, published: exam.published === true, order: exam.order ?? 0,
    questionCount: questionCount(exam),
    sections: (exam.sections || []).map((s) => ({ id: s.id, title: s.title, skill: s.skill, count: (s.questions || []).length })),
    updatedAt: exam.updatedAt || exam.createdAt,
    ...extra
  };
}

/** Đề cho học viên đang làm: bỏ đáp án và lời giải. */
function forStudent(exam) {
  return {
    ...summary(exam),
    sections: (exam.sections || []).map((s) => ({
      id: s.id, title: s.title, skill: s.skill, instruction: s.instruction, audioUrl: s.audioUrl,
      sharedOptions: s.sharedOptions || [],
      questions: (s.questions || []).map(({ answer, explanation, ...q }) => q)
    }))
  };
}

async function canTake(user, exam) {
  // Khách chưa đăng nhập: làm thử được đề miễn phí (điểm không lưu).
  if (!user) return exam.published === true && exam.free === true;
  if (access.isStaff(user)) return true;
  if (exam.published !== true) return false;
  if (exam.free === true || !exam.levelId) return true;
  return access.isEnrolledIn(user, exam.levelId);
}

const normText = (s) => String(s || '').toLowerCase().replace(/[\s。，、,.!?！？;；:："'“”‘’()（）]/g, '');

/** Chấm 1 lượt thi. Câu tự luận không có đáp án mẫu: chờ giáo viên chấm, không tính vào tổng. */
function grade(exam, answers) {
  const results = {};
  const sections = (exam.sections || []).map((s) => {
    let raw = 0; let rawMax = 0; let correct = 0; let total = 0; let pending = 0;
    (s.questions || []).forEach((q) => {
      const given = typeof answers[q.id] === 'string' ? answers[q.id].slice(0, 2000) : '';
      if (q.type === 'text' && !q.answer) {
        pending += 1;
        results[q.id] = { given, correct: null };
        return;
      }
      total += 1;
      rawMax += q.points || 1;
      const ok = q.type === 'text'
        ? !!given && q.answer.split('|').map(normText).filter(Boolean).includes(normText(given))
        : !!given && given === q.answer;
      if (ok) { raw += q.points || 1; correct += 1; }
      results[q.id] = { given, correct: ok };
    });
    return { id: s.id, title: s.title, skill: s.skill, correct, total, pending, raw, rawMax, scaled: rawMax ? Math.round((raw / rawMax) * 100) : 0 };
  });
  const graded = sections.filter((s) => s.rawMax > 0);
  const score = graded.reduce((n, s) => n + s.scaled, 0);
  const max = graded.length * 100;
  const passed = max > 0 && (score / max) * 100 >= (exam.passPercent ?? 60);
  return { results, sections, score, max, passed };
}

function presentAttempt(a, exam) {
  return {
    id: a.id, examId: a.examId, examTitle: exam ? exam.title : (a.examTitle || ''), status: a.status,
    startedAt: a.startedAt, endsAt: a.endsAt, submittedAt: a.submittedAt || null,
    score: a.score ?? null, max: a.max ?? null, passed: !!a.passed, sections: a.sections || [],
    timeSpent: a.timeSpent || 0
  };
}

// ---------- Học viên ----------

// Danh sách đề đang mở (khách cũng xem được để biết có đề gì), kèm trạng thái khoá / điểm cao nhất.
router.get('/', optionalAuth, asyncHandler(async (req, res) => {
  const staff = access.isStaff(req.user);
  let exams = await db.all('mockExams');
  if (!staff || req.query.all !== '1') exams = exams.filter((e) => e.published === true);
  if (req.query.levelId) exams = exams.filter((e) => e.levelId === req.query.levelId);
  const mine = req.user ? await db.findWhere('mockExamAttempts', (a) => a.userId === req.user.id && a.status === 'done') : [];
  const levels = new Map((await db.all('levels')).map((l) => [l.id, l]));
  const out = [];
  for (const exam of exams.sort(byOrder)) {
    const done = mine.filter((a) => a.examId === exam.id);
    const best = done.reduce((b, a) => (!b || (a.score / (a.max || 1)) > (b.score / (b.max || 1)) ? a : b), null);
    const level = exam.levelId ? levels.get(exam.levelId) : null;
    out.push(summary(exam, {
      courseName: level ? level.name : '',
      locked: !(await canTake(req.user, exam)),
      attempts: done.length,
      best: best ? { id: best.id, score: best.score, max: best.max, passed: !!best.passed } : null
    }));
  }
  res.json(out);
}));

// Lượt thi của tôi (mới nhất trước).
router.get('/attempts/mine', requireAuth, asyncHandler(async (req, res) => {
  let items = await db.findWhere('mockExamAttempts', (a) => a.userId === req.user.id && a.status === 'done');
  if (req.query.examId) items = items.filter((a) => a.examId === req.query.examId);
  const exams = new Map((await db.all('mockExams')).map((e) => [e.id, e]));
  res.json(items.sort((a, b) => String(b.submittedAt).localeCompare(String(a.submittedAt))).map((a) => presentAttempt(a, exams.get(a.examId))));
}));

// Xem lại 1 lượt đã nộp: đề kèm đáp án đúng + câu đã chọn. Chỉ chủ lượt thi hoặc staff.
router.get('/attempts/:attemptId', requireAuth, asyncHandler(async (req, res) => {
  const attempt = await db.find('mockExamAttempts', req.params.attemptId);
  if (!attempt || (attempt.userId !== req.user.id && !access.isStaff(req.user))) return res.status(404).json({ error: 'Không tìm thấy bài thi' });
  if (attempt.status !== 'done') return res.status(400).json({ error: 'Bài thi chưa nộp' });
  const exam = await db.find('mockExams', attempt.examId);
  const user = attempt.userId === req.user.id ? req.user : await db.find('users', attempt.userId);
  res.json({
    ...presentAttempt(attempt, exam),
    results: attempt.results || {},
    studentName: user ? user.name : '',
    exam: exam ? { ...summary(exam), sections: exam.sections || [] } : null
  });
}));

// Tự lưu đáp án trong lúc làm (tải lại trang / mất mạng không mất bài).
router.put('/attempts/:attemptId/answers', requireAuth, asyncHandler(async (req, res) => {
  const attempt = await db.find('mockExamAttempts', req.params.attemptId);
  if (!attempt || attempt.userId !== req.user.id) return res.status(404).json({ error: 'Không tìm thấy bài thi' });
  if (attempt.status !== 'doing') return res.status(400).json({ error: 'Bài thi đã nộp' });
  const answers = cleanAnswers(req.body.answers);
  await db.update('mockExamAttempts', attempt.id, { answers, flags: cleanFlags(req.body.flags) });
  res.json({ ok: true });
}));

function cleanAnswers(input) {
  const out = {};
  if (input && typeof input === 'object') {
    Object.keys(input).slice(0, 1000).forEach((k) => {
      if (typeof input[k] === 'string' && input[k]) out[String(k).slice(0, 40)] = input[k].slice(0, 2000);
    });
  }
  return out;
}
const cleanFlags = (input) => (Array.isArray(input) ? input.filter((x) => typeof x === 'string').slice(0, 1000).map((x) => x.slice(0, 40)) : []);

router.post('/attempts/:attemptId/submit', requireAuth, asyncHandler(async (req, res) => {
  const attempt = await db.find('mockExamAttempts', req.params.attemptId);
  if (!attempt || attempt.userId !== req.user.id) return res.status(404).json({ error: 'Không tìm thấy bài thi' });
  if (attempt.status === 'done') return res.json(presentAttempt(attempt));
  const exam = await db.find('mockExams', attempt.examId);
  if (!exam) return res.status(404).json({ error: 'Đề thi đã bị xoá' });
  // Hết giờ: chỉ nhận đáp án gửi kèm nếu còn trong thời gian ân hạn, không thì dùng bản tự lưu cuối cùng.
  const late = Date.now() > new Date(attempt.endsAt).getTime() + GRACE_MS;
  const answers = late ? (attempt.answers || {}) : { ...(attempt.answers || {}), ...cleanAnswers(req.body.answers) };
  const g = grade(exam, answers);
  const submittedAt = new Date().toISOString();
  const timeSpent = Math.max(0, Math.round((Math.min(Date.now(), new Date(attempt.endsAt).getTime()) - new Date(attempt.startedAt).getTime()) / 1000));
  const updated = await db.update('mockExamAttempts', attempt.id, {
    status: 'done', answers, results: g.results, sections: g.sections, score: g.score, max: g.max, passed: g.passed,
    submittedAt, timeSpent, examTitle: exam.title
  });
  // Ghi thêm vào "Kết quả bài làm" chung của học viên (và mail báo điểm nếu bật).
  if (g.max > 0) {
    await db.insert('testResults', {
      userId: req.user.id, source: 'mock', testId: exam.id, attemptId: attempt.id, levelId: exam.levelId || null,
      lessonId: null, title: `Phòng thi ảo · ${exam.title}`, part: '', score: g.score, max: g.max, hasSnapshot: false,
      ...notifier.markResultForEmail(await db.find('users', req.user.id), { score: g.score })
    });
  }
  await db.logActivity(req.user.id, 'mock_exam_submit', { examId: exam.id, attemptId: attempt.id, score: g.score, max: g.max });
  res.json(presentAttempt(updated, exam));
}));

// Thông tin 1 đề cho màn hình bắt đầu (chưa tính giờ): số câu, thời gian, khoá/mở, lượt đang làm dở.
router.get('/:id', optionalAuth, asyncHandler(async (req, res) => {
  const exam = await db.find('mockExams', req.params.id);
  if (!exam || (exam.published !== true && !access.isStaff(req.user))) return res.status(404).json({ error: 'Không tìm thấy đề thi' });
  const level = exam.levelId ? await db.find('levels', exam.levelId) : null;
  const doing = req.user ? (await db.findWhere('mockExamAttempts', (a) => a.userId === req.user.id && a.examId === exam.id && a.status === 'doing'))[0] : null;
  res.json(summary(exam, {
    courseName: level ? level.name : '',
    locked: !(await canTake(req.user, exam)),
    inProgress: doing && Date.now() <= new Date(doing.endsAt).getTime() + GRACE_MS ? { endsAt: doing.endsAt } : null
  }));
}));

// ---------- Khách chưa đăng nhập: thi thử đề miễn phí, chấm ngay, không lưu điểm ----------
const guestLimit = require('express-rate-limit')({ windowMs: 15 * 60 * 1000, max: 60, message: { error: 'Bạn thao tác quá nhanh, vui lòng thử lại sau ít phút.' } });
const freeExam = async (id) => {
  const exam = await db.find('mockExams', id);
  return exam && exam.published === true && exam.free === true && questionCount(exam) ? exam : null;
};

// File ảnh/audio lưu trên ổ máy chủ (/uploads/media/...) chỉ mở cho người đăng nhập. Với khách,
// đổi sang đường dẫn riêng của đề: chỉ phục vụ đúng các file mà đề miễn phí này dùng.
const MEDIA_PREFIX = '/uploads/media/';
const UPLOAD_ROOT = process.env.UPLOAD_DIR || require('path').join(__dirname, '..', '..', 'uploads');
const examMediaFiles = (exam) => {
  const set = new Set();
  const add = (u) => { if (typeof u === 'string' && u.startsWith(MEDIA_PREFIX)) set.add(u.slice(MEDIA_PREFIX.length)); };
  (exam.sections || []).forEach((s) => {
    add(s.audioUrl);
    (s.sharedOptions || []).forEach((o) => add(o.imageUrl));
    (s.questions || []).forEach((q) => { add(q.imageUrl); add(q.audioUrl); (q.options || []).forEach((o) => add(o.imageUrl)); });
  });
  return set;
};
const guestUrls = (exam, value) => JSON.parse(JSON.stringify(value), (k, v) => (
  typeof v === 'string' && (k === 'imageUrl' || k === 'audioUrl') && v.startsWith(MEDIA_PREFIX)
    ? `/api/mock-exams/${exam.id}/media/${encodeURIComponent(v.slice(MEDIA_PREFIX.length))}` : v));

router.get('/:id/media/:name', asyncHandler(async (req, res) => {
  const exam = await freeExam(req.params.id);
  const name = require('path').basename(String(req.params.name || ''));
  if (!exam || !examMediaFiles(exam).has(name)) return res.status(404).end();
  res.set('Cache-Control', 'private, max-age=3600');
  return res.sendFile(require('path').join(UPLOAD_ROOT, 'media', name), (err) => { if (err && !res.headersSent) res.status(404).end(); });
}));

router.post('/:id/guest-start', guestLimit, asyncHandler(async (req, res) => {
  const exam = await freeExam(req.params.id);
  if (!exam) return res.status(403).json({ error: 'Đăng nhập để làm đề thi này.', code: 'LOGIN_REQUIRED' });
  res.json({ exam: guestUrls(exam, forStudent(exam)), serverNow: new Date().toISOString() });
}));

router.post('/:id/guest-submit', guestLimit, asyncHandler(async (req, res) => {
  const exam = await freeExam(req.params.id);
  if (!exam) return res.status(403).json({ error: 'Đăng nhập để làm đề thi này.', code: 'LOGIN_REQUIRED' });
  const g = grade(exam, cleanAnswers(req.body.answers));
  const spent = Number(req.body.timeSpent);
  res.json({
    id: null, guest: true, examId: exam.id, examTitle: exam.title, status: 'done', submittedAt: new Date().toISOString(),
    timeSpent: Number.isFinite(spent) && spent > 0 ? Math.min(Math.round(spent), 36000) : 0,
    score: g.score, max: g.max, passed: g.passed, sections: g.sections, results: g.results,
    exam: guestUrls(exam, { ...summary(exam), sections: exam.sections || [] })
  });
}));

// Bắt đầu (hoặc làm tiếp) 1 lượt thi: trả đề không có đáp án + giờ kết thúc do server quyết định.
router.post('/:id/start', requireAuth, asyncHandler(async (req, res) => {
  const exam = await db.find('mockExams', req.params.id);
  if (!exam || (exam.published !== true && !access.isStaff(req.user))) return res.status(404).json({ error: 'Không tìm thấy đề thi' });
  if (!(await canTake(req.user, exam))) {
    return res.status(403).json({ error: 'Đề thi này dành cho học viên của khoá học. Liên hệ admin để được mở.', code: 'MOCK_LOCKED', levelId: exam.levelId });
  }
  if (!questionCount(exam)) return res.status(400).json({ error: 'Đề thi chưa có câu hỏi' });
  const now = Date.now();
  let attempt = (await db.findWhere('mockExamAttempts', (a) => a.userId === req.user.id && a.examId === exam.id && a.status === 'doing'))[0];
  // Lượt cũ đã quá giờ mà chưa nộp: tự nộp bằng bản đã lưu, rồi mở lượt mới nếu người dùng muốn làm lại.
  if (attempt && now > new Date(attempt.endsAt).getTime() + GRACE_MS) {
    const g = grade(exam, attempt.answers || {});
    await db.update('mockExamAttempts', attempt.id, {
      status: 'done', results: g.results, sections: g.sections, score: g.score, max: g.max, passed: g.passed,
      submittedAt: attempt.endsAt, timeSpent: (exam.durationMinutes || 40) * 60, examTitle: exam.title
    });
    attempt = null;
  }
  if (attempt && req.body && req.body.restart === true) {
    await db.remove('mockExamAttempts', attempt.id);
    attempt = null;
  }
  if (!attempt) {
    attempt = await db.insert('mockExamAttempts', {
      examId: exam.id, userId: req.user.id, status: 'doing', answers: {}, flags: [],
      startedAt: new Date(now).toISOString(), endsAt: new Date(now + (exam.durationMinutes || 40) * 60 * 1000).toISOString()
    });
  }
  res.json({
    attemptId: attempt.id, startedAt: attempt.startedAt, endsAt: attempt.endsAt, serverNow: new Date().toISOString(),
    answers: attempt.answers || {}, flags: attempt.flags || [], exam: forStudent(exam)
  });
}));

// ---------- Quản trị ----------

router.get('/:id/full', requireAuth, staffOnly, asyncHandler(async (req, res) => {
  const exam = await db.find('mockExams', req.params.id);
  if (!exam) return res.status(404).json({ error: 'Không tìm thấy đề thi' });
  res.json({ ...summary(exam), sections: exam.sections || [] });
}));

router.get('/:id/attempts', requireAuth, staffOnly, asyncHandler(async (req, res) => {
  const exam = await db.find('mockExams', req.params.id);
  if (!exam) return res.status(404).json({ error: 'Không tìm thấy đề thi' });
  const items = await db.findWhere('mockExamAttempts', (a) => a.examId === exam.id && a.status === 'done');
  const users = new Map((await db.all('users')).map((u) => [u.id, u]));
  res.json(items.sort((a, b) => String(b.submittedAt).localeCompare(String(a.submittedAt))).map((a) => {
    const u = users.get(a.userId);
    return { ...presentAttempt(a, exam), studentName: u ? u.name : '(đã xoá)', studentContact: u ? (u.email || u.phone || '') : '' };
  }));
}));

router.post('/', requireAuth, staffOnly, asyncHandler(async (req, res) => {
  // Hiện tại mọi đề mở miễn phí; admin bỏ tick "Miễn phí" (hoặc bấm "Thu phí tất cả") khi bắt đầu thu phí.
  const data = cleanExam({ published: false, free: true, ...req.body });
  if (data.levelId && !(await db.find('levels', data.levelId))) return res.status(400).json({ error: 'Khoá học không hợp lệ' });
  if (req.body.order === undefined) data.order = (await db.all('mockExams')).length + 1;
  const exam = await db.insert('mockExams', data);
  await db.logActivity(req.user.id, 'create_mock_exam', { examId: exam.id, title: exam.title });
  res.status(201).json({ ...summary(exam), sections: exam.sections || [] });
}));

router.put('/:id', requireAuth, staffOnly, asyncHandler(async (req, res) => {
  const exam = await db.find('mockExams', req.params.id);
  if (!exam) return res.status(404).json({ error: 'Không tìm thấy đề thi' });
  const patch = cleanExam(req.body || {}, true);
  if (patch.levelId && !(await db.find('levels', patch.levelId))) return res.status(400).json({ error: 'Khoá học không hợp lệ' });
  const updated = await db.update('mockExams', exam.id, patch);
  res.json({ ...summary(updated), sections: updated.sections || [] });
}));

router.delete('/:id', requireAuth, staffOnly, asyncHandler(async (req, res) => {
  const exam = await db.find('mockExams', req.params.id);
  if (!exam) return res.status(404).json({ error: 'Không tìm thấy đề thi' });
  await db.remove('mockExams', exam.id);
  // Giữ lại lượt thi đã nộp (điểm vẫn còn trong lịch sử học viên), bỏ lượt đang làm dở.
  const doing = await db.findWhere('mockExamAttempts', (a) => a.examId === exam.id && a.status === 'doing');
  for (const a of doing) await db.remove('mockExamAttempts', a.id);
  await db.logActivity(req.user.id, 'delete_mock_exam', { examId: exam.id, title: exam.title });
  res.json({ success: true });
}));

module.exports = router;
module.exports.grade = grade;
module.exports.cleanSections = cleanSections;
