const express = require('express');
const crypto = require('crypto');
const { same: sameMeaning } = require('../utils/sameMeaning.client.js');
const db = require('../db');
const { requireAuth, optionalAuth, requireRole } = require('../middleware/auth');
const access = require('../utils/access');
const asyncHandler = require('../utils/asyncHandler');
const notifier = require('../services/notifier');
const fs = require('fs');
const path = require('path');
const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../middleware/auth');
const { sourceFileUpload } = require('../middleware/upload');
const storage = require('../storage');
const { streamHtml } = require('../utils/resultCapture');
const { framedOnly } = require('../utils/copyGuard');
const pageVersions = require('../services/pageVersions');
const aiGrader = require('../services/aiSpeakGrader');
const examIntro = require('../services/examIntroWriter');
const { alignListening } = require('../services/listeningAligner');
const { hasTeach, teachOf, strategyOf } = require('../services/examTeach');
const { reviewKit, reviewPool, FIT, oldMedia } = require('../services/reviewKit');
const posts = require('./posts');
const { levelById, levelOf } = require('../utils/examLevels');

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
 * Đề thi như thật (exam.stages): [{ skill, minutes, audioUrl }] thi lần lượt từng kỹ năng, mỗi kỹ năng có giờ
 * riêng, sang phần sau thì không quay lại; audioUrl của phần Nghe phát 1 lần từ đầu đến cuối. Khi đó mỗi section
 * là 1 bài (1 đoạn nghe / 1 bài đọc), section.part là tên phần thi để gộp lại lúc hiện danh sách và tính điểm.
 */
const router = express.Router();
const staffOnly = requireRole('admin', 'teacher');

const SKILLS = ['nghe', 'doc', 'viet', 'noi'];
// speak: câu nói (HSKK) - nghe mẫu / nhìn tranh rồi ghi âm; giáo viên (hoặc AI) chấm.
const TYPES = ['choice', 'judge', 'text', 'speak'];
// Phòng thi: HSK (nghe-đọc-viết) hoặc HSKK (thi nói). kind html: đề là 1 file HTML admin tự tải lên.
const ROOMS = ['hsk', 'hskk'];
const KINDS = ['questions', 'html'];
const GRACE_MS = 2 * 60 * 1000;
const str = (v, max = 2000) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const url = (v) => {
  const s = str(v, 1000);
  return /^(https?:\/\/|\/uploads\/)/i.test(s) ? s : '';
};
const newId = () => crypto.randomUUID().slice(0, 8);
const byOrder = (a, b) => (a.order ?? 0) - (b.order ?? 0) || String(a.createdAt).localeCompare(String(b.createdAt));

const clampInt = (v, min, max, def) => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : def;
};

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
    points: Number.isFinite(points) && points > 0 ? Math.min(points, 100) : 1,
    // Nghe từng câu: đoạn [audioStart, audioEnd] (giây) trong file nghe của phần + lời nghe riêng của câu.
    ...cleanClip(q),
    transcript: str(q && q.transcript, 6000),
    ...(type === 'speak' ? { speakSeconds: clampInt(q && q.speakSeconds, 5, 300, 30), prepSeconds: clampInt(q && q.prepSeconds, 0, 600, 0) } : {}),
    // Bài viết / bài nói: số chữ tối thiểu, bài mẫu, gợi ý làm bài, tiêu chí chấm (hiện khi chữa bài).
    ...(type === 'text' || type === 'speak' ? {
      minChars: clampInt(q && q.minChars, 0, 2000, 0),
      sampleAnswer: str(q && q.sampleAnswer, 8000),
      hints: str(q && q.hints, 8000),
      criteria: str(q && q.criteria, 8000)
    } : {})
  };
}

/** Đoạn [audioStart, audioEnd] (giây) trong file nghe chung. */
const cleanClip = (x) => (Number.isFinite(Number(x && x.audioStart)) && Number(x && x.audioEnd) > Number(x && x.audioStart) && x.audioStart !== '' && x.audioStart !== null
  ? { audioStart: Math.max(0, Number(x.audioStart)), audioEnd: Number(x.audioEnd) } : {});

function cleanStages(list) {
  const seen = new Set();
  return (Array.isArray(list) ? list : []).slice(0, SKILLS.length).filter((x) => x && SKILLS.includes(x.skill) && !seen.has(x.skill) && seen.add(x.skill))
    .map((x) => ({ skill: x.skill, minutes: clampInt(x.minutes, 1, 300, 30), audioUrl: url(x.audioUrl) }));
}

function cleanSections(list) {
  return (Array.isArray(list) ? list : []).slice(0, 40).map((s, i) => ({
    id: str(s && s.id, 40) || newId(),
    ...(str(s && s.part, 100) ? { part: str(s.part, 100) } : {}),
    ...cleanClip(s),
    title: str(s && s.title, 200) || `Phần ${i + 1}`,
    skill: SKILLS.includes(s && s.skill) ? s.skill : 'nghe',
    instruction: str(s && s.instruction, 2000),
    audioUrl: url(s && s.audioUrl),
    // Bài đọc dùng chung cho các câu của phần (ghim đầu trang) và lời nghe (hiện khi chữa bài).
    passage: str(s && s.passage, 20000),
    passageImageUrl: url(s && s.passageImageUrl),
    transcript: str(s && s.transcript, 30000),
    // Hướng dẫn cách làm phần này (màn "Học cách làm"). pick: thi tính giờ lấy ngẫu nhiên mấy câu (0 = tất cả).
    guide: str(s && s.guide, 20000),
    pick: clampInt(s && s.pick, 0, 200, 0),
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
  if (has('room')) out.room = ROOMS.includes(body.room) ? body.room : 'hsk';
  if (has('kind')) out.kind = KINDS.includes(body.kind) ? body.kind : 'questions';
  if (has('levelId')) out.levelId = str(body.levelId, 60) || null;
  // Phòng thi theo cấp (HSK 1–6, HSKK Sơ/Trung/Cao cấp): chọn cấp thì tự đặt phòng + nhãn cấp độ.
  if (has('examLevel')) {
    const lv = levelById(body.examLevel);
    out.examLevel = lv ? lv.id : null;
    if (lv) { out.room = lv.room; out.hskLabel = lv.label; }
  }
  if (has('durationMinutes')) {
    const n = Number(body.durationMinutes);
    out.durationMinutes = Number.isFinite(n) && n > 0 ? Math.min(Math.round(n), 600) : 40;
  }
  if (has('passPercent')) {
    const n = Number(body.passPercent);
    out.passPercent = Number.isFinite(n) && n >= 0 && n <= 100 ? n : 60;
  }
  if (has('reviewOnly')) out.reviewOnly = body.reviewOnly === true;
  if (has('free')) out.free = body.free === true;
  if (has('allowPractice')) out.allowPractice = body.allowPractice !== false;
  if (has('published')) out.published = body.published === true;
  if (has('order') && body.order !== undefined && body.order !== '') out.order = Number(body.order) || 0;
  if (has('sections')) out.sections = cleanSections(body.sections);
  if (body.stages !== undefined) out.stages = cleanStages(body.stages);
  return out;
}

const questionCount = (exam) => (exam.sections || []).reduce((n, s) => n + (s.questions || []).length, 0);
/** Số câu của 1 lượt thi tính giờ (phần có pick chỉ lấy ngẫu nhiên từng đó câu). */
const timedCount = (exam) => (exam.sections || []).reduce((n, s) => { const all = (s.questions || []).length; return n + (s.pick ? Math.min(s.pick, all) : all); }, 0);

/** Rút câu cho 1 lượt thi. Trả danh sách id câu, hoặc null nếu đề không rút câu. */
function drawQuestions(exam) {
  if (timedCount(exam) === questionCount(exam)) return null;
  return (exam.sections || []).flatMap((s) => {
    const ids = (s.questions || []).map((q) => q.id);
    if (!s.pick || s.pick >= ids.length) return ids;
    const pool = [...ids];
    const chosen = new Set(Array.from({ length: s.pick }, () => pool.splice(crypto.randomInt(pool.length), 1)[0]));
    return ids.filter((id) => chosen.has(id));
  });
}

/** Đề chỉ còn các câu đã rút cho lượt thi (ids rỗng = giữ nguyên đề). */
function onlyDrawn(exam, ids) {
  if (!exam || !Array.isArray(ids) || !ids.length) return exam;
  const keep = new Set(ids);
  const sections = (exam.sections || []).map((s) => ({ ...s, questions: (s.questions || []).filter((q) => keep.has(q.id)) })).filter((s) => s.questions.length);
  return sections.length ? { ...exam, sections } : exam;
}

const isHtml = (exam) => exam.kind === 'html';
/** File HTML chỉ nằm ở mục "Ôn đề trước khi thi", không vào phòng thi. */
const isReviewOnly = (exam) => isHtml(exam) && exam.reviewOnly === true;
/** Các phần thi để hiện danh sách: gộp các bài cùng tên phần (section.part). */
function partsOf(sections) {
  const out = [];
  (sections || []).forEach((s) => {
    const last = out.at(-1);
    if (s.part && last && last.part === s.part) { last.items.push(s); return; }
    out.push({ part: s.part || '', items: [s] });
  });
  return out;
}

// ---------- Thi như thật: lần lượt từng kỹ năng, mỗi kỹ năng có giờ riêng ----------
const stagesOf = (exam) => (exam && Array.isArray(exam.stages) ? exam.stages.filter((x) => (exam.sections || []).some((s) => s.skill === x.skill)) : []);
const MINUTE = 60 * 1000;

/** Kỹ năng đang thi tại thời điểm now: { index, startedAt (ms), endsAt (ms) }; hết giờ kỹ năng trước thì tự sang kỹ năng sau. */
function stageAt(exam, saved, now) {
  const stages = stagesOf(exam);
  if (!stages.length || !saved) return null;
  let index = Math.min(saved.index, stages.length - 1);
  let startedAt = new Date(saved.startedAt).getTime();
  while (index < stages.length - 1 && now >= startedAt + stages[index].minutes * MINUTE) {
    startedAt += stages[index].minutes * MINUTE;
    index += 1;
  }
  return { index, startedAt, endsAt: startedAt + stages[index].minutes * MINUTE };
}
const stageJson = (st) => (st ? { index: st.index, endsAt: new Date(st.endsAt).toISOString() } : null);
const stageRecord = (st) => ({ index: st.index, startedAt: new Date(st.startedAt).toISOString() });
/** Giờ kết thúc cả bài khi đang ở kỹ năng st. */
const examEnd = (exam, st) => new Date(st.endsAt + stagesOf(exam).slice(st.index + 1).reduce((n, x) => n + x.minutes * MINUTE, 0)).toISOString();

/** Kỹ năng đã qua thì khoá đáp án: giữ bản đã lưu, bỏ phần gửi lên. */
function keepClosed(exam, attempt, answers) {
  const stages = stagesOf(exam);
  if (!stages.length || !attempt.stage) return answers;
  const closed = new Set(stages.slice(0, attempt.stage.index).map((x) => x.skill));
  const out = { ...answers };
  const old = attempt.answers || {};
  exam.sections.filter((s) => closed.has(s.skill)).forEach((s) => s.questions.forEach(({ id }) => {
    if (old[id]) out[id] = old[id]; else delete out[id];
  }));
  return out;
}

/** Đề làm được chưa: đề câu hỏi cần ít nhất 1 câu, đề HTML cần đã tải file. */
const hasContent = (exam) => (isHtml(exam) ? !!exam.fileKey : questionCount(exam) > 0);

/** Thông tin đề cho danh sách (không có câu hỏi). */
function summary(exam, extra = {}) {
  const lv = levelOf(exam);
  return {
    examLevel: lv ? lv.id : null, introPostId: exam.introPostId || null,
    id: exam.id, title: exam.title, description: exam.description || '', hskLabel: exam.hskLabel || '',
    room: exam.room === 'hskk' ? 'hskk' : 'hsk', kind: isHtml(exam) ? 'html' : 'questions',
    reviewOnly: isReviewOnly(exam),
    hasFile: !!exam.fileKey, originalName: exam.originalName || '', version: exam.version || 0,
    levelId: exam.levelId || null, durationMinutes: exam.durationMinutes || 40, passPercent: exam.passPercent ?? 60,
    free: exam.free === true, published: exam.published === true, order: exam.order ?? 0,
    allowPractice: exam.allowPractice !== false,
    questionCount: questionCount(exam), timedCount: timedCount(exam),
    hasGuide: (exam.sections || []).some((s) => s.guide),
    hasTeach: hasTeach(exam),
    hasStrategy: !!strategyOf(exam),
    ...(stagesOf(exam).length ? { stages: stagesOf(exam) } : {}),
    sections: partsOf(exam.sections).map(({ part, items }) => ({
      id: items[0].id, title: part || items[0].title, skill: items[0].skill, pick: items[0].pick || 0,
      count: items.reduce((n, s) => n + (s.questions || []).length, 0)
    })),
    updatedAt: exam.updatedAt || exam.createdAt,
    ...extra
  };
}

/** Đề cho học viên đang làm: bỏ đáp án và lời giải. */
function forStudent(exam) {
  // Thi như thật: phần nghe chỉ phát file chung 1 lần, không gửi mốc từng câu.
  const once = new Set(stagesOf(exam).filter((x) => x.audioUrl).map((x) => x.skill));
  return {
    ...summary(exam),
    sections: (exam.sections || []).map((s) => ({
      id: s.id, title: s.title, skill: s.skill, instruction: s.instruction, audioUrl: once.has(s.skill) ? '' : s.audioUrl,
      ...(s.part ? { part: s.part } : {}), ...cleanClip(s),
      passage: s.passage || '', passageImageUrl: s.passageImageUrl || '',
      sharedOptions: s.sharedOptions || [],
      // Lúc thi: bỏ đáp án, lời giải, bài mẫu, gợi ý, tiêu chí chấm (chỉ hiện khi chữa bài / sau khi nộp).
      questions: (s.questions || []).map(({ answer, explanation, sampleAnswer, hints, criteria, transcript, ...q }) => {
        if (!once.has(s.skill)) return q;
        const { audioStart, audioEnd, ...rest } = q;
        return rest;
      })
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

const VIETNAMESE = /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệịỉĩọỏốồổỗộớờởỡợụủũứừửữựỳỵỷỹ]/i;
/** Câu gõ chữ: khớp 1 trong các đáp án; câu dịch từ tiếng Việt thì cách nói khác cùng nghĩa cũng đúng. */
function textMatches(q, given) {
  const refs = q.answer.split('|').filter((s) => normText(s));
  if (refs.some((s) => normText(s) === normText(given))) return true;
  const vi = VIETNAMESE.test(q.prompt || '') ? q.prompt : '';
  return refs.some((s) => /[\u3400-\u9fff]/.test(s) && sameMeaning(s, given, vi));
}

/** Chấm 1 lượt thi. Câu tự luận không có đáp án mẫu: chờ giáo viên chấm, không tính vào tổng. */
function grade(exam, answers, manual = {}) {
  const results = {};
  const each = (exam.sections || []).map((s) => {
    let raw = 0; let rawMax = 0; let correct = 0; let total = 0; let pending = 0;
    (s.questions || []).forEach((q) => {
      const given = typeof answers[q.id] === 'string' ? answers[q.id].slice(0, 2000) : '';
      // Câu cần người chấm: câu nói, câu viết không có đáp án mẫu. Đã có điểm giáo viên thì tính vào tổng.
      if (q.type === 'speak' || (q.type === 'text' && !q.answer)) {
        const m = manual[q.id];
        if (m && typeof m.points === 'number') {
          const max = q.points || 1;
          const pts = Math.max(0, Math.min(max, m.points));
          total += 1;
          rawMax += max;
          raw += pts;
          if (pts >= max / 2) correct += 1;
          results[q.id] = { given, correct: pts >= max / 2, points: pts, max, comment: m.comment || '', by: m.by || 'teacher', transcript: m.transcript || '', ...(m.parts ? { parts: m.parts } : {}) };
        } else {
          pending += 1;
          results[q.id] = { given, correct: null, max: q.points || 1 };
        }
        return;
      }
      total += 1;
      rawMax += q.points || 1;
      const ok = q.type === 'text'
        ? !!given && textMatches(q, given)
        : !!given && given === q.answer;
      if (ok) { raw += q.points || 1; correct += 1; }
      results[q.id] = { given, correct: ok };
    });
    return { id: s.id, title: s.title, part: s.part || '', skill: s.skill, correct, total, pending, raw, rawMax, scaled: rawMax ? Math.round((raw / rawMax) * 100) : 0 };
  });
  const sections = partsOf(each).map(({ part, items }) => {
    const { part: _, ...sum } = items[0];
    if (!part) return sum;
    ['correct', 'total', 'pending', 'raw', 'rawMax'].forEach((k) => { sum[k] = items.reduce((n, x) => n + x[k], 0); });
    return { ...sum, title: part, scaled: sum.rawMax ? Math.round((sum.raw / sum.rawMax) * 100) : 0 };
  });
  // Điểm như HSK thật: mỗi KỸ NĂNG (Nghe / Đọc / Viết / Nói) quy về thang 100, dù chia thành nhiều phần.
  const skills = [];
  sections.forEach((s) => {
    let k = skills.find((x) => x.skill === s.skill);
    if (!k) { k = { skill: s.skill, raw: 0, rawMax: 0, correct: 0, total: 0, pending: 0 }; skills.push(k); }
    k.raw += s.raw; k.rawMax += s.rawMax; k.correct += s.correct; k.total += s.total; k.pending += s.pending;
  });
  skills.forEach((k) => { k.scaled = k.rawMax ? Math.round((k.raw / k.rawMax) * 100) : 0; });
  const graded = skills.filter((k) => k.rawMax > 0);
  const score = graded.reduce((n, k) => n + k.scaled, 0);
  const max = graded.length * 100;
  const passed = max > 0 && (score / max) * 100 >= (exam.passPercent ?? 60);
  return { results, sections, skills, score, max, passed };
}

function presentAttempt(a, exam) {
  return {
    id: a.id, examId: a.examId, examTitle: exam ? exam.title : (a.examTitle || ''), status: a.status,
    startedAt: a.startedAt, endsAt: a.endsAt, submittedAt: a.submittedAt || null,
    score: a.score ?? null, max: a.max ?? null, passed: !!a.passed, sections: a.sections || [], skills: a.skills || [],
    timeSpent: a.timeSpent || 0,
    pendingCount: (a.sections || []).reduce((n, s) => n + (s.pending || 0), 0)
  };
}

// ---------- Học viên ----------

// Danh sách đề đang mở (khách cũng xem được để biết có đề gì), kèm trạng thái khoá / điểm cao nhất.
router.get('/', optionalAuth, asyncHandler(async (req, res) => {
  const staff = access.isStaff(req.user);
  let exams = await db.all('mockExams');
  if (!staff || req.query.all !== '1') exams = exams.filter((e) => e.published === true);
  // ?on=1: mục "Ôn đề trước khi thi" = mọi file HTML đã tải lên, kể cả file đang dùng ở phòng thi.
  if (req.query.on === '1') exams = exams.filter(isHtml);
  else if (!staff || req.query.all !== '1') exams = exams.filter((e) => !isReviewOnly(e));
  if (req.query.levelId) exams = exams.filter((e) => e.levelId === req.query.levelId);
  if (req.query.room) exams = exams.filter((e) => (e.room === 'hskk' ? 'hskk' : 'hsk') === req.query.room);
  if (!staff) exams = exams.filter(hasContent);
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
  const exam = onlyDrawn(await db.find('mockExams', attempt.examId), attempt.questionIds);
  const user = attempt.userId === req.user.id ? req.user : await db.find('users', attempt.userId);
  res.json({
    ...presentAttempt(attempt, exam),
    results: attempt.results || {},
    studentName: user ? user.name : '',
    aiReady: access.isStaff(req.user) ? require('../services/aiSpeakGrader').isConfigured() : undefined,
    exam: exam ? { ...summary(exam), sections: exam.sections || [] } : null
  });
}));

// Tự lưu đáp án trong lúc làm (tải lại trang / mất mạng không mất bài).
router.put('/attempts/:attemptId/answers', requireAuth, asyncHandler(async (req, res) => {
  const attempt = await db.find('mockExamAttempts', req.params.attemptId);
  if (!attempt || attempt.userId !== req.user.id) return res.status(404).json({ error: 'Không tìm thấy bài thi' });
  if (attempt.status !== 'doing') return res.status(400).json({ error: 'Bài thi đã nộp' });
  let answers = cleanAnswers(req.body.answers);
  if (attempt.stage) answers = keepClosed(await db.find('mockExams', attempt.examId), attempt, answers);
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

// Thi như thật: hết giờ hoặc bấm sang kỹ năng tiếp theo (index). Không quay lại được.
router.post('/attempts/:attemptId/stage', requireAuth, asyncHandler(async (req, res) => {
  const attempt = await db.find('mockExamAttempts', req.params.attemptId);
  if (!attempt || attempt.userId !== req.user.id) return res.status(404).json({ error: 'Không tìm thấy bài thi' });
  if (attempt.status !== 'doing') return res.status(400).json({ error: 'Bài thi đã nộp' });
  const exam = await db.find('mockExams', attempt.examId);
  const now = Date.now();
  let st = stageAt(exam, attempt.stage, now);
  if (!st) return res.status(400).json({ error: 'Đề này không chia giờ theo kỹ năng' });
  const want = clampInt(req.body && req.body.index, 0, 10, st.index);
  if (want === st.index + 1 && want < stagesOf(exam).length) st = stageAt(exam, { index: want, startedAt: now }, now);
  const endsAt = examEnd(exam, st);
  await db.update('mockExamAttempts', attempt.id, { stage: stageRecord(st), endsAt });
  res.json({ stage: stageJson(st), endsAt, serverNow: new Date().toISOString() });
}));

router.post('/attempts/:attemptId/submit', requireAuth, asyncHandler(async (req, res) => {
  const attempt = await db.find('mockExamAttempts', req.params.attemptId);
  if (!attempt || attempt.userId !== req.user.id) return res.status(404).json({ error: 'Không tìm thấy bài thi' });
  if (attempt.status === 'done') return res.json(presentAttempt(attempt));
  const exam = onlyDrawn(await db.find('mockExams', attempt.examId), attempt.questionIds);
  if (!exam) return res.status(404).json({ error: 'Đề thi đã bị xoá' });
  // Hết giờ: chỉ nhận đáp án gửi kèm nếu còn trong thời gian ân hạn, không thì dùng bản tự lưu cuối cùng.
  const late = Date.now() > new Date(attempt.endsAt).getTime() + GRACE_MS;
  const answers = late ? (attempt.answers || {}) : keepClosed(exam, attempt, { ...(attempt.answers || {}), ...cleanAnswers(req.body.answers) });
  const g = grade(exam, answers, attempt.manual || {});
  const submittedAt = new Date().toISOString();
  const timeSpent = Math.max(0, Math.round((Math.min(Date.now(), new Date(attempt.endsAt).getTime()) - new Date(attempt.startedAt).getTime()) / 1000));
  const updated = await db.update('mockExamAttempts', attempt.id, {
    status: 'done', answers, results: g.results, sections: g.sections, skills: g.skills, score: g.score, max: g.max, passed: g.passed,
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
  const intro = exam.introPostId ? await db.find('posts', exam.introPostId) : null;
  // Bài học hướng dẫn của đề (lesson.examId): trang đề chỉ để 1 dòng link, không bày bài mẫu trước khi thi.
  const lesson = (await db.findWhere('lessons', (l) => l.examId === exam.id && l.published !== false))[0];
  res.json(summary(exam, {
    lessonId: lesson ? lesson.id : null,
    courseName: level ? level.name : '',
    introSlug: intro && intro.status === 'published' ? intro.slug : null,
    locked: !(await canTake(req.user, exam)),
    inProgress: doing && Date.now() <= new Date(doing.endsAt).getTime() + GRACE_MS ? { endsAt: doing.endsAt } : null
  }));
}));

// ---------- Khách chưa đăng nhập: thi thử đề miễn phí, chấm ngay, không lưu điểm ----------
const guestLimit = require('express-rate-limit')({ windowMs: 15 * 60 * 1000, max: 60, message: { error: 'Bạn thao tác quá nhanh, vui lòng thử lại sau ít phút.' } });
const freeExam = async (id) => {
  const exam = await db.find('mockExams', id);
  return exam && exam.published === true && exam.free === true && !isHtml(exam) && questionCount(exam) ? exam : null;
};

// File ảnh/audio lưu trên ổ máy chủ (/uploads/media/...) chỉ mở cho người đăng nhập. Với khách,
// đổi sang đường dẫn riêng của đề: chỉ phục vụ đúng các file mà đề miễn phí này dùng.
const MEDIA_PREFIX = '/uploads/media/';
const UPLOAD_ROOT = process.env.UPLOAD_DIR || require('path').join(__dirname, '..', '..', 'uploads');
const examMediaFiles = (exam) => {
  const set = new Set();
  const add = (u) => { if (typeof u === 'string' && u.startsWith(MEDIA_PREFIX)) set.add(u.slice(MEDIA_PREFIX.length)); };
  (exam.stages || []).forEach((x) => add(x.audioUrl));
  (exam.sections || []).forEach((s) => {
    add(s.audioUrl);
    add(s.passageImageUrl);
    (s.sharedOptions || []).forEach((o) => add(o.imageUrl));
    (s.questions || []).forEach((q) => { add(q.imageUrl); add(q.audioUrl); (q.options || []).forEach((o) => add(o.imageUrl)); });
  });
  return set;
};
const guestUrls = (exam, value) => JSON.parse(JSON.stringify(value), (k, v) => (
  typeof v === 'string' && (k === 'imageUrl' || k === 'audioUrl' || k === 'passageImageUrl') && v.startsWith(MEDIA_PREFIX)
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
  res.json({ exam: guestUrls(exam, forStudent(onlyDrawn(exam, drawQuestions(exam)))), serverNow: new Date().toISOString() });
}));

router.post('/:id/guest-submit', guestLimit, asyncHandler(async (req, res) => {
  const found = await freeExam(req.params.id);
  if (!found) return res.status(403).json({ error: 'Đăng nhập để làm đề thi này.', code: 'LOGIN_REQUIRED' });
  const ids = Array.isArray(req.body.questionIds) ? req.body.questionIds.filter((x) => typeof x === 'string').slice(0, 1000) : null;
  const exam = onlyDrawn(found, ids);
  const g = grade(exam, cleanAnswers(req.body.answers));
  const spent = Number(req.body.timeSpent);
  res.json({
    id: null, guest: true, examId: exam.id, examTitle: exam.title, status: 'done', submittedAt: new Date().toISOString(),
    timeSpent: Number.isFinite(spent) && spent > 0 ? Math.min(Math.round(spent), 36000) : 0,
    score: g.score, max: g.max, passed: g.passed, sections: g.sections, skills: g.skills, results: g.results,
    pendingCount: g.sections.reduce((n, x) => n + (x.pending || 0), 0),
    exam: guestUrls(exam, { ...summary(exam), sections: exam.sections || [] })
  });
}));

// Chế độ chữa bài / luyện tập: không tính giờ, không lưu điểm, có đáp án + lời giải + lời nghe để học viên tự đối chiếu.
const practiceExam = asyncHandler(async (req, res, next) => {
  const exam = await db.find('mockExams', req.params.id);
  if (!exam || (exam.published !== true && !access.isStaff(req.user))) return res.status(404).json({ error: 'Không tìm thấy đề thi' });
  if (exam.allowPractice === false && !access.isStaff(req.user)) return res.status(403).json({ error: 'Đề này không mở chế độ chữa bài.' });
  if (!(await canTake(req.user, exam))) return res.status(req.user ? 403 : 401).json({ error: req.user ? 'Đề thi này dành cho học viên của khoá học.' : 'Đăng nhập để làm đề thi này.' });
  if (isHtml(exam) || !questionCount(exam)) return res.status(400).json({ error: 'Đề này không có chế độ chữa bài.' });
  req.exam = exam;
  next();
});
router.get('/:id/practice', optionalAuth, practiceExam, (req, res) => {
  const full = { ...summary(req.exam), sections: req.exam.sections || [] };
  res.json({ exam: req.user ? full : guestUrls(req.exam, full) });
});
// Mẹo làm bài và chiến lược từng phần, học trước khi thi.
router.get('/:id/strategy', optionalAuth, practiceExam, (req, res) => {
  const guide = strategyOf(req.exam);
  if (!guide) return res.status(404).json({ error: 'Đề này chưa có bài mẹo làm bài.' });
  return res.json(guide);
});

// Chữa đề: từ mới, ngữ pháp, giải thích từng đáp án. Tải riêng, chỉ khi chữa bài / trình chiếu / xem lại bài đã nộp.
router.get('/:id/teach', optionalAuth, practiceExam, (req, res) => {
  const teach = teachOf(req.exam);
  if (!teach) return res.status(404).json({ error: 'Đề này chưa có phần chữa đề.' });
  return res.json(teach);
});

// Tranh, tiếng của đề khuôn cũ có phần thêm (services/reviewKit.js).
router.get('/review-media/:paper/:file', (req, res) => {
  const file = oldMedia(req.params.paper, req.params.file);
  if (!file) return res.status(404).end();
  return res.sendFile(file, { maxAge: '7d' });
});

// Câu cùng dạng ở các đề khác, cho nút "Luyện thêm 5 câu" trong file "Ôn đề trước khi thi".
router.get('/:id/review-pool', asyncHandler(async (req, res) => {
  const pool = await reviewPool(req.params.id, { freeExam, publicUrls: guestUrls });
  if (!pool) return res.status(404).json({ error: 'Đề này không có phần luyện thêm.' });
  return res.json(pool);
}));

// Nhập đề giấy (PDF / ảnh chụp) bằng AI -> tạo đề NHÁP (ẩn) để admin xem lại, gắn tranh / audio rồi mới hiện.
const IMPORT_TYPES = { '.pdf': 'application/pdf', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' };
router.post('/import', requireAuth, staffOnly, sourceFileUpload.array('files', 20), asyncHandler(async (req, res) => {
  const files = req.files || [];
  const cleanup = () => files.forEach((f) => fs.unlink(f.path, () => {}));
  try {
    if (!aiGrader.isConfigured()) return res.status(400).json({ error: 'Chưa cài AI: cần đặt OPENAI_API_KEY trên máy chủ (Railway).' });
    if (!files.length) return res.status(400).json({ error: 'Chọn file PDF hoặc ảnh chụp đề thi' });
    const parts = [];
    let total = 0;
    for (const f of files) {
      const ext = path.extname(f.originalname || '').toLowerCase();
      if (!IMPORT_TYPES[ext]) return res.status(400).json({ error: `File "${f.originalname}" không hỗ trợ. Chỉ nhận PDF, JPG, PNG, WEBP.` });
      total += f.size;
      parts.push({ buffer: fs.readFileSync(f.path), mime: IMPORT_TYPES[ext], name: Buffer.from(f.originalname, 'latin1').toString('utf8') });
    }
    if (total > 40 * 1024 * 1024) return res.status(400).json({ error: 'Tổng dung lượng tối đa 40MB. Hãy chia đề thành nhiều lần nhập.' });
    const out = await aiGrader.extractExam({ files: parts, note: str(req.body.note, 1000) });
    const sections = cleanSections(out.sections);
    if (!sections.reduce((n, s) => n + s.questions.length, 0)) return res.status(422).json({ error: 'AI chưa đọc được câu hỏi nào. Thử ảnh rõ hơn hoặc file PDF gốc.' });
    const needImage = [];
    (Array.isArray(out.sections) ? out.sections : []).forEach((s, si) => (s.questions || []).forEach((q, qi) => {
      if (q && q.needsImage && sections[si] && sections[si].questions[qi]) needImage.push(sections[si].questions[qi].id);
    }));
    // Có file nghe: AI tự tách lời nghe + mốc từng câu + phân tích đáp án. Lỗi thì vẫn gắn file nghe cả bài.
    const audioUrl = url(req.body.audioUrl);
    let audioNote = '';
    let finalSections = sections;
    if (audioUrl) {
      try {
        const r = await alignListening({ sections, audioUrl });
        finalSections = r.sections;
        audioNote = `Đã tách file nghe: ${r.aligned} câu có đoạn nghe riêng.`;
      } catch (e) {
        audioNote = e.message;
        finalSections = sections.map((sec) => (sec.skill === 'nghe' && !sec.audioUrl ? { ...sec, audioUrl } : sec));
      }
    }
    const room = ROOMS.includes(req.body.room) ? req.body.room : (sections.every((s) => s.skill === 'noi') ? 'hskk' : 'hsk');
    const exam = await db.insert('mockExams', {
      ...cleanExam({
        title: str(req.body.title, 200) || str(out.title, 200) || 'Đề nhập từ file',
        hskLabel: str(req.body.hskLabel, 60), room, kind: 'questions', free: true, published: false,
        ...(levelById(req.body.examLevel) ? { examLevel: req.body.examLevel, room: levelById(req.body.examLevel).room, hskLabel: levelById(req.body.examLevel).label } : {}),
        durationMinutes: out.durationMinutes || (room === 'hskk' ? 20 : 60), passPercent: 60, sections: finalSections
      }),
      order: (await db.all('mockExams')).length + 1,
      importInfo: { files: parts.map((p) => p.name), needImage, audioNote, at: new Date().toISOString() }
    });
    await db.logActivity(req.user.id, 'import_mock_exam', { examId: exam.id, files: parts.length });
    res.status(201).json({ id: exam.id, questionCount: questionCount(exam), needImage: needImage.length, audioNote, missingAnswer: sections.reduce((n, s) => n + s.questions.filter((q) => q.type !== 'speak' && !(q.type === 'text' && !q.answer) && !q.answer).length, 0) });
  } catch (e) {
    console.error('[import]', e.message);
    res.status(502).json({ error: `AI đọc đề chưa được: ${e.message}` });
  } finally {
    cleanup();
  }
}));

// Bắt đầu (hoặc làm tiếp) 1 lượt thi: trả đề không có đáp án + giờ kết thúc do server quyết định.
router.post('/:id/start', requireAuth, asyncHandler(async (req, res) => {
  const exam = await db.find('mockExams', req.params.id);
  if (!exam || (exam.published !== true && !access.isStaff(req.user))) return res.status(404).json({ error: 'Không tìm thấy đề thi' });
  if (!(await canTake(req.user, exam))) {
    return res.status(403).json({ error: 'Đề thi này dành cho học viên của khoá học. Liên hệ admin để được mở.', code: 'MOCK_LOCKED', levelId: exam.levelId });
  }
  if (isHtml(exam)) return res.status(400).json({ error: 'Đề này là file HTML, mở bằng nút Vào thi.' });
  if (!questionCount(exam)) return res.status(400).json({ error: 'Đề thi chưa có câu hỏi' });
  const now = Date.now();
  let attempt = (await db.findWhere('mockExamAttempts', (a) => a.userId === req.user.id && a.examId === exam.id && a.status === 'doing'))[0];
  // Lượt cũ đã quá giờ mà chưa nộp: tự nộp bằng bản đã lưu, rồi mở lượt mới nếu người dùng muốn làm lại.
  if (attempt && now > new Date(attempt.endsAt).getTime() + GRACE_MS) {
    const g = grade(onlyDrawn(exam, attempt.questionIds), attempt.answers || {});
    await db.update('mockExamAttempts', attempt.id, {
      status: 'done', results: g.results, sections: g.sections, skills: g.skills, score: g.score, max: g.max, passed: g.passed,
      submittedAt: attempt.endsAt, timeSpent: (exam.durationMinutes || 40) * 60, examTitle: exam.title
    });
    attempt = null;
  }
  if (attempt && req.body && req.body.restart === true) {
    await db.remove('mockExamAttempts', attempt.id);
    attempt = null;
  }
  let st = null;
  if (!attempt) {
    st = stageAt(exam, { index: 0, startedAt: now }, now);
    attempt = await db.insert('mockExamAttempts', {
      examId: exam.id, userId: req.user.id, status: 'doing', answers: {}, flags: [], questionIds: drawQuestions(exam),
      startedAt: new Date(now).toISOString(), endsAt: st ? examEnd(exam, st) : new Date(now + (exam.durationMinutes || 40) * 60 * 1000).toISOString(),
      ...(st ? { stage: stageRecord(st) } : {})
    });
  } else if (attempt.stage) {
    st = stageAt(exam, attempt.stage, now);
    if (st && st.index !== attempt.stage.index) await db.update('mockExamAttempts', attempt.id, { stage: stageRecord(st) });
  }
  res.json({
    attemptId: attempt.id, startedAt: attempt.startedAt, endsAt: attempt.endsAt, serverNow: new Date().toISOString(),
    ...(st ? { stage: stageJson(st) } : {}),
    answers: attempt.answers || {}, flags: attempt.flags || [], exam: forStudent(onlyDrawn(exam, attempt.questionIds))
  });
}));

// ---------- Quản trị ----------

router.get('/:id/full', requireAuth, staffOnly, asyncHandler(async (req, res) => {
  const exam = await db.find('mockExams', req.params.id);
  if (!exam) return res.status(404).json({ error: 'Không tìm thấy đề thi' });
  res.json({ ...summary(exam), sections: exam.sections || [], importInfo: exam.importInfo || null });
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

/** Đề vừa được hiện cho học viên: bài viết SEO tự viết đang nháp (vì đề còn ẩn) thì đăng luôn. */
async function publishIntro(exam) {
  const post = exam.introPostId ? await db.find('posts', exam.introPostId) : null;
  if (post && post.status === 'draft' && post.autoPublishWithExam) {
    await db.update('posts', post.id, { status: 'published', publishedAt: new Date().toISOString(), autoPublishWithExam: false });
  }
}

router.put('/:id', requireAuth, staffOnly, asyncHandler(async (req, res) => {
  const exam = await db.find('mockExams', req.params.id);
  if (!exam) return res.status(404).json({ error: 'Không tìm thấy đề thi' });
  const patch = cleanExam(req.body || {}, true);
  if (patch.levelId && !(await db.find('levels', patch.levelId))) return res.status(400).json({ error: 'Khoá học không hợp lệ' });
  const updated = await db.update('mockExams', exam.id, patch);
  if (patch.published === true) await publishIntro(updated);
  res.json({ ...summary(updated), sections: updated.sections || [] });
}));

router.delete('/:id', requireAuth, staffOnly, asyncHandler(async (req, res) => {
  const exam = await db.find('mockExams', req.params.id);
  if (!exam) return res.status(404).json({ error: 'Không tìm thấy đề thi' });
  await db.remove('mockExams', exam.id);
  if (exam.fileKey) await storage.deleteHtmlPage(exam.id).catch((e) => console.error('Xoá file đề lỗi:', e.message));
  // Giữ lại lượt thi đã nộp (điểm vẫn còn trong lịch sử học viên), bỏ lượt đang làm dở.
  const doing = await db.findWhere('mockExamAttempts', (a) => a.examId === exam.id && a.status === 'doing');
  for (const a of doing) await db.remove('mockExamAttempts', a.id);
  await db.logActivity(req.user.id, 'delete_mock_exam', { examId: exam.id, title: exam.title });
  res.json({ success: true });
}));

// Tự tách file nghe cho đề đã có: lời nghe từng câu, mốc nghe từng câu, đáp án + phân tích (AI).
// audioUrl: file nghe cả bài (bỏ trống = dùng file nghe đang gắn ở phần Nghe đầu tiên).
router.post('/:id/align-audio', requireAuth, staffOnly, asyncHandler(async (req, res) => {
  const exam = await db.find('mockExams', req.params.id);
  if (!exam) return res.status(404).json({ error: 'Không tìm thấy đề thi' });
  const sections = exam.sections || [];
  const audioUrl = url(req.body && req.body.audioUrl) || (sections.find((x) => x.skill === 'nghe' && x.audioUrl) || {}).audioUrl;
  if (!audioUrl) return res.status(400).json({ error: 'Chưa có file nghe. Tải file nghe cả bài lên trước.' });
  try {
    const r = await alignListening({ sections, audioUrl });
    const updated = await db.update('mockExams', exam.id, { sections: cleanSections(r.sections) });
    await db.logActivity(req.user.id, 'mock_exam_align_audio', { examId: exam.id, aligned: r.aligned });
    res.json({ aligned: r.aligned, exam: { ...summary(updated), sections: updated.sections || [], importInfo: updated.importInfo || null } });
  } catch (e) {
    console.error('[align-audio]', e.message);
    res.status(502).json({ error: e.message });
  }
}));

// ---------- Bài viết SEO cho đề (giống bài giới thiệu sách) ----------
// Viết bài "Đề thi thử ... online có đáp án" vào mục Viết bài, có link vào đề và phòng thi cùng cấp.
// Đề đang hiện -> đăng luôn; đề còn ẩn -> để nháp, tự đăng khi admin bấm hiện đề.
// Đã có bài: chỉ viết lại khi gửi replace=true và bài vẫn là nháp (bài đã đăng thì sửa tay ở Viết bài).
router.post('/:id/intro', requireAuth, staffOnly, asyncHandler(async (req, res) => {
  const exam = await db.find('mockExams', req.params.id);
  if (!exam) return res.status(404).json({ error: 'Không tìm thấy đề thi' });
  const old = exam.introPostId ? await db.find('posts', exam.introPostId) : null;
  if (old && old.status === 'published') return res.status(409).json({ error: 'Bài viết của đề đã đăng - vào mục Viết bài để sửa trực tiếp.', postId: old.id, slug: old.slug });
  if (old && !(req.body && req.body.replace)) return res.status(409).json({ error: 'Đề này đã có bài viết (bản nháp).', postId: old.id });
  const lv = levelOf(exam);
  const draft = await examIntro.writeIntro({ exam: summary(exam), full: exam, level: lv });
  const publish = exam.published === true;
  const f = posts.fields({
    title: draft.title, seoTitle: draft.seoTitle, description: draft.description, focusKeyword: draft.focusKeyword,
    category: (old && old.category) || (lv && lv.room === 'hskk' ? 'Đề thi thử HSKK' : 'Đề thi thử HSK'),
    coverUrl: (old && old.coverUrl) || '', coverAlt: draft.title,
    author: req.user.name || '', content: draft.html, status: publish ? 'published' : 'draft'
  });
  const extra = { publishedAt: publish ? new Date().toISOString() : null, fromExamId: exam.id, autoPublishWithExam: !publish };
  let post;
  if (old) post = await db.update('posts', old.id, { ...f, ...extra });
  else {
    post = await db.insert('posts', {
      ...f, ...extra, slug: await posts.uniqueSlug(lv && !posts.slugify(exam.title).includes(posts.slugify(lv.label)) ? `${lv.label} ${exam.title}` : exam.title), seoScore: null, createdBy: req.user.id, views: 0
    });
  }
  await db.update('mockExams', exam.id, { introPostId: post.id });
  await db.logActivity(req.user.id, 'mock_exam_intro', { examId: exam.id, postId: post.id, ai: draft.ai });
  res.json({ postId: post.id, slug: post.slug, published: post.status === 'published', ai: draft.ai, aiError: draft.aiError || null, aiConfigured: examIntro.isConfigured() });
}));

// ---------- Ghi âm câu nói (HSKK) ----------
const AUDIO_EXTS = ['.webm', '.ogg', '.mp4', '.m4a', '.mp3', '.wav', '.aac'];
router.post('/attempts/:attemptId/recording', requireAuth, sourceFileUpload.single('file'), asyncHandler(async (req, res) => {
  const cleanup = () => req.file && fs.unlink(req.file.path, () => {});
  const attempt = await db.find('mockExamAttempts', req.params.attemptId);
  if (!attempt || attempt.userId !== req.user.id || attempt.status !== 'doing') { cleanup(); return res.status(404).json({ error: 'Không tìm thấy bài thi đang làm' }); }
  if (!req.file) return res.status(400).json({ error: 'Thiếu file ghi âm' });
  const ext = path.extname(req.file.originalname || '').toLowerCase();
  if (!AUDIO_EXTS.includes(ext) || req.file.size > 15 * 1024 * 1024) { cleanup(); return res.status(400).json({ error: 'File ghi âm không hợp lệ (tối đa 15MB)' }); }
  try {
    const { url } = await storage.saveFile(req.file.path, `ghi-am${ext}`, req.file.mimetype);
    res.status(201).json({ url });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Lưu ghi âm thất bại, vui lòng thử lại' });
  } finally {
    cleanup();
  }
}));

/** Điểm từng tiêu chí trong phiếu chấm (ô chưa chấm = null). */
const cleanParts = (list) => (Array.isArray(list) && list.some((n) => Number.isFinite(n)) ? list.slice(0, 12).map((n) => (Number.isFinite(n) ? Math.max(0, Math.min(100, n)) : null)) : null);

// Giáo viên chấm câu nói / câu viết: { scores: { [qid]: { points, comment } } } -> tính lại tổng điểm.
router.put('/attempts/:attemptId/grade', requireAuth, staffOnly, asyncHandler(async (req, res) => {
  const attempt = await db.find('mockExamAttempts', req.params.attemptId);
  if (!attempt || attempt.status !== 'done') return res.status(404).json({ error: 'Không tìm thấy bài đã nộp' });
  const exam = onlyDrawn(await db.find('mockExams', attempt.examId), attempt.questionIds);
  if (!exam) return res.status(404).json({ error: 'Đề thi đã bị xoá' });
  const manual = { ...(attempt.manual || {}) };
  const input = req.body && typeof req.body.scores === 'object' ? req.body.scores : {};
  Object.keys(input).slice(0, 500).forEach((qid) => {
    const v = input[qid];
    const n = v && v.points !== '' && v.points !== null ? Number(v.points) : NaN;
    if (Number.isFinite(n)) manual[String(qid).slice(0, 40)] = { points: n, comment: str(v.comment, 1000), by: 'teacher', at: new Date().toISOString(), ...(cleanParts(v.parts) ? { parts: cleanParts(v.parts) } : {}) };
    else delete manual[qid];
  });
  const g = grade(exam, attempt.answers || {}, manual);
  const updated = await db.update('mockExamAttempts', attempt.id, {
    manual, results: g.results, sections: g.sections, skills: g.skills, score: g.score, max: g.max, passed: g.passed
  });
  const rows = await db.findWhere('testResults', (r) => r.attemptId === attempt.id);
  for (const r of rows) await db.update('testResults', r.id, { score: g.score, max: g.max });
  res.json({ ...presentAttempt(updated, exam), results: g.results });
}));

// AI chấm các câu nói (và câu viết chưa có điểm) còn chờ chấm của 1 lượt thi. Giáo viên vẫn sửa điểm được sau.
router.post('/attempts/:attemptId/ai-grade', requireAuth, staffOnly, asyncHandler(async (req, res) => {
  if (!aiGrader.isConfigured()) return res.status(400).json({ error: 'Chưa cài AI chấm: cần đặt OPENAI_API_KEY trên máy chủ (Railway).' });
  const attempt = await db.find('mockExamAttempts', req.params.attemptId);
  if (!attempt || attempt.status !== 'done') return res.status(404).json({ error: 'Không tìm thấy bài đã nộp' });
  const exam = onlyDrawn(await db.find('mockExams', attempt.examId), attempt.questionIds);
  if (!exam) return res.status(404).json({ error: 'Đề thi đã bị xoá' });
  const manual = { ...(attempt.manual || {}) };
  const only = typeof req.body?.questionId === 'string' ? req.body.questionId : null;
  const answers = attempt.answers || {};
  const errors = [];
  let done = 0;
  for (const section of exam.sections || []) {
    for (const q of section.questions || []) {
      const writing = q.type === 'text' && !q.answer;
      if (q.type !== 'speak' && !writing) continue;
      if (only ? q.id !== only : (manual[q.id] && manual[q.id].by === 'teacher')) continue;
      try {
        const r = writing
          ? await aiGrader.gradeWriting({ question: q, section, text: answers[q.id] })
          : await aiGrader.gradeSpeak({ question: q, section, recordingUrl: answers[q.id] });
        manual[q.id] = { points: r.points, comment: r.comment, transcript: r.transcript, by: 'ai', at: new Date().toISOString() };
        done += 1;
      } catch (e) {
        console.error('[ai-grade]', e.message);
        errors.push(e.message);
      }
    }
  }
  const g = grade(exam, answers, manual);
  // Kèm bản chép lời của AI vào kết quả để giáo viên đối chiếu.
  Object.keys(manual).forEach((qid) => { if (g.results[qid] && manual[qid].transcript) g.results[qid].transcript = manual[qid].transcript; });
  const updated = await db.update('mockExamAttempts', attempt.id, {
    manual, results: g.results, sections: g.sections, skills: g.skills, score: g.score, max: g.max, passed: g.passed
  });
  const rows = await db.findWhere('testResults', (r) => r.attemptId === attempt.id);
  for (const r of rows) await db.update('testResults', r.id, { score: g.score, max: g.max });
  if (!done && errors.length) return res.status(502).json({ error: `AI chấm chưa được: ${errors[0]}` });
  res.json({ ...presentAttempt(updated, exam), results: g.results, graded: done, errors });
}));

// ---------- Đề dạng file HTML (admin tự tải lên) ----------
const isHtmlFile = (file) => ['.html', '.htm'].includes(path.extname(file.originalname || '').toLowerCase());

router.post('/:id/file', requireAuth, staffOnly, sourceFileUpload.single('file'), asyncHandler(async (req, res) => {
  const cleanup = () => req.file && fs.unlink(req.file.path, () => {});
  const exam = await db.find('mockExams', req.params.id);
  if (!exam) { cleanup(); return res.status(404).json({ error: 'Không tìm thấy đề thi' }); }
  if (!req.file) return res.status(400).json({ error: 'Vui lòng chọn file HTML' });
  if (!isHtmlFile(req.file)) { cleanup(); return res.status(400).json({ error: 'Chỉ nhận file .html hoặc .htm' }); }
  try {
    const name = Buffer.from(req.file.originalname, 'latin1').toString('utf8');
    // File đầu tiên của đề: hiện luôn cho học viên. Thay file sau này thì giữ nguyên ẩn / hiện như admin đã đặt.
    const updated = await pageVersions.replaceFile('mockExams', exam, req.file, name, {
      kind: 'html', ...(exam.fileKey ? {} : { published: true })
    });
    if (!exam.fileKey) await publishIntro(updated);
    await db.logActivity(req.user.id, 'upload_mock_exam_html', { examId: exam.id, name });
    res.json({ ...summary(updated), sections: updated.sections || [] });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Tải file đề lên thất bại' });
  } finally {
    cleanup();
  }
}));

// Token ngắn hạn để mở đề HTML trong iframe (iframe không gửi được header đăng nhập).
router.get('/:id/html-token', optionalAuth, asyncHandler(async (req, res) => {
  const exam = await db.find('mockExams', req.params.id);
  if (!exam || !isHtml(exam) || !exam.fileKey || (exam.published !== true && !access.isStaff(req.user))) {
    return res.status(404).json({ error: 'Đề thi chưa có file' });
  }
  if (!(await canTake(req.user, exam))) {
    return res.status(req.user ? 403 : 401).json({ error: req.user ? 'Đề thi này dành cho học viên của khoá học. Liên hệ admin để được mở.' : 'Đăng nhập để làm đề thi này.' });
  }
  const claims = req.user ? { sub: req.user.id, jti: req.jti } : { guest: true };
  res.json({ token: jwt.sign({ ...claims, mockExamId: exam.id }, JWT_SECRET, { expiresIn: '5m' }), version: exam.version || 0 });
}));

router.get('/:id/view', framedOnly, asyncHandler(async (req, res) => {
  let payload;
  try {
    payload = jwt.verify(String(req.query.token || ''), JWT_SECRET);
  } catch (e) {
    return res.status(401).send('Liên kết đã hết hạn, vui lòng tải lại trang.');
  }
  if (payload.mockExamId !== req.params.id) return res.status(403).send('Liên kết không hợp lệ.');
  const user = payload.guest ? null : await db.find('users', payload.sub);
  if (!payload.guest && (!user || !(user.activeSessions || []).some((s) => s.jti === payload.jti))) {
    return res.status(401).send('Phiên đăng nhập không còn hiệu lực.');
  }
  const exam = await db.find('mockExams', req.params.id);
  if (!exam || !exam.fileKey) return res.status(404).send('Không tìm thấy đề thi.');
  if (!(await canTake(user, exam))) return res.status(403).send('Bạn chưa được mở đề thi này.');
  if (user) await db.logActivity(user.id, 'view_mock_exam_html', { examId: exam.id });
  const frontend = (process.env.FRONTEND_URL || '').split(',').map((x) => x.trim()).filter(Boolean);
  res.removeHeader('X-Frame-Options');
  res.set('Content-Security-Policy', `frame-ancestors 'self' ${frontend.length ? frontend.join(' ') : '*'}`);
  const file = await pageVersions.open(exam, user, req.query);
  if (!file) return res.status(404).send('File không tồn tại.');
  const kit = await reviewKit(exam, file.stream, { freeExam, publicUrls: guestUrls });
  return streamHtml(res, kit ? kit.stream : file.stream, file.head, { asIs: isReviewOnly(exam) || Boolean(kit), tail: (isReviewOnly(exam) || kit ? FIT : '') + (kit ? kit.tail : '') });
}));

module.exports = router;
module.exports.grade = grade;
module.exports.cleanSections = cleanSections;
module.exports.drawQuestions = drawQuestions;
module.exports.onlyDrawn = onlyDrawn;
module.exports.stageAt = stageAt;
module.exports.keepClosed = keepClosed;
module.exports.forStudent = forStudent;
