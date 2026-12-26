/**
 * Lộ trình học: tính học viên đã xong bài nào, được mấy cúp, còn thiếu phần nào, đang học tới đâu.
 * Làm chung cho cả web: bài thêm sau này tự vào lộ trình, không phải khai báo từng bài.
 *
 * Một bài gồm: video bài giảng (nếu lesson.videoUrl có link) + các file HTML đang xuất bản.
 *  - Video xong khi xem từ VIDEO_DONE % thời lượng (đếm đoạn đã xem thật, tua qua không tính).
 *  - File xong khi có điểm mục KIỂM TRA (file chia "Phần 1, Phần 2..." thì đủ các phần). File không có
 *    mục KIỂM TRA (sách bài tập, đề) thì nộp bài có điểm là xong.
 *  - File hoàn toàn không chấm điểm: tính theo thời gian mở file, từ PAGE_SECONDS.
 * Xong mọi phần -> bài xong, ghi progress.doneAt: sau này admin thêm video / file vào bài thì
 * người đã học xong không bị tính lại là chưa xong.
 * Cúp theo điểm cao nhất của từng phần: 1 = xong, 2 = từ 70 điểm, 3 = từ 90 điểm.
 * Bài chưa có gì để học (chưa có video lẫn file) không tính vào lộ trình.
 */
const db = require('../db');
const access = require('../utils/access');
const { workbookParentId } = require('../utils/workbooks');
const { isGrammar, readyFilter } = require('../utils/grammarFolders');

const VIDEO_DONE = 90;
const PAGE_SECONDS = 10 * 60;
const SESSION_SECONDS = 10 * 60; // 1 buổi học = 1 ngày học từ 10 phút
const WEEK_GOAL = 3;
const IDLE_DAYS = 5;
const CUP2 = 70;
const CUP3 = 90;

const VN_OFFSET = 7 * 3600 * 1000;
const dateKey = (t) => new Date(new Date(t).getTime() + VN_OFFSET).toISOString().slice(0, 10);
const dayDiff = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000);
const avg = (list) => (list.length ? Math.round(list.reduce((a, b) => a + b, 0) / list.length) : null);
const groupBy = (items, key) => {
  const m = new Map();
  items.forEach((x) => { const k = key(x); if (!m.has(k)) m.set(k, []); m.get(k).push(x); });
  return m;
};

/** Kết quả lưu trước khi có lộ trình không ghi mục nào của file: chỉ nhận bài kiểm tra / bài nộp cả file. */
const legacyCounts = (r) => r.stage === undefined && r.score > 0 && r.max > 0 && (!r.part || /kiểm tra|ôn tập/i.test(r.part));

function pageState(page, prog, results) {
  const entry = prog?.modules?.html?.pages?.[page.id];
  const tests = entry?.tests || {};
  const keys = Object.keys(tests);
  const total = entry?.testTotal || 1;
  const legacy = results.filter((r) => r.testId === page.id && legacyCounts(r)).map((r) => Math.round((r.score / r.max) * 100));
  const finished = keys.includes('all') || keys.length >= total;
  if (keys.length && finished) {
    const own = keys.includes('all') ? Math.max(tests.all.best, keys.length > total ? avg(keys.filter((k) => k !== 'all').map((k) => tests[k].best)) : 0) : avg(keys.map((k) => tests[k].best));
    return { done: true, started: true, percent: Math.max(own, ...legacy) };
  }
  if (legacy.length) return { done: true, started: true, percent: Math.max(...legacy) };
  if ((prog?.pageSeconds?.[page.id] || 0) >= PAGE_SECONDS) return { done: true, started: true, percent: null };
  return { done: false, started: !!entry || !!prog?.pageSeconds?.[page.id], percent: null, testsDone: keys.length, testTotal: total };
}

const cupsOf = (percent) => (percent === null || percent < CUP2 ? 1 : percent < CUP3 ? 2 : 3);

function lessonState(lesson, pages, prog, results, studied) {
  const parts = [];
  if (lesson.videoUrl) {
    // Đổi sang video khác thì xem lại từ đầu (bài đã xong vẫn giữ là xong nhờ doneAt).
    const percent = prog?.video?.url === lesson.videoUrl ? prog.video.percent || 0 : 0;
    parts.push({ kind: 'video', id: null, title: 'Video bài giảng', done: percent >= VIDEO_DONE, started: percent > 0, percent: null, watched: percent });
  }
  pages.forEach((p) => parts.push({ kind: 'html', id: p.id, title: p.title, ...pageState(p, prog, results) }));
  const allDone = parts.length > 0 && parts.every((p) => p.done);
  const done = allDone || (parts.length > 0 && !!prog?.doneAt);
  const percent = avg(parts.map((p) => p.percent).filter((v) => typeof v === 'number'));
  return {
    id: lesson.id, title: lesson.title, order: lesson.order ?? 0, htmlOnly: lesson.htmlOnly === true,
    done, allDone, status: done ? 'done' : studied || parts.some((p) => p.started) ? 'doing' : 'new',
    cups: done ? cupsOf(percent) : 0, percent, parts
  };
}

const byOrder = (a, b) => (a.order ?? 0) - (b.order ?? 0) || String(a.createdAt).localeCompare(String(b.createdAt));

/** Các khoá có lộ trình: khoá chính + sách bài tập của nó. Bỏ khoá luyện đề, thư mục ngữ pháp. */
async function loadCourses() {
  const [levels, lessons, pages] = await Promise.all([db.all('levels'), db.all('lessons'), db.all('htmlPages')]);
  const ready = await readyFilter(levels);
  const pagesOf = groupBy(pages.filter((p) => p.lessonId && p.fileKey && p.published !== false).sort(byOrder), (p) => p.lessonId);
  const lessonsOf = groupBy(lessons.filter((l) => l.published !== false && ready(l)).sort(access.lessonSort), (l) => l.levelId);
  const usable = (levelId) => (lessonsOf.get(levelId) || []).filter((l) => l.videoUrl || pagesOf.has(l.id));
  const courses = levels.filter((l) => !isGrammar(l) && l.examOnly !== true && workbookParentId(l, levels) === null).sort(byOrder)
    .map((level) => ({
      level, lessons: usable(level.id),
      workbook: levels.filter((w) => workbookParentId(w, levels) === level.id).sort(byOrder).flatMap((w) => usable(w.id))
    })).filter((c) => c.lessons.length || c.workbook.length);
  const courseOfLevel = (id) => { const l = levels.find((x) => x.id === id); return l ? workbookParentId(l, levels) || l.id : null; };
  return { courses, pagesOf, courseOfLevel };
}

/** Lần học, số buổi trong tuần này (thứ 2 - chủ nhật, giờ VN). */
function studySummary(times, results) {
  const today = dateKey(Date.now());
  const weekday = (new Date(`${today}T00:00:00Z`).getUTCDay() + 6) % 7;
  const monday = new Date(Date.parse(today) - weekday * 86400000).toISOString().slice(0, 10);
  const days = times.filter((t) => t.date >= monday && (t.seconds || 0) >= SESSION_SECONDS).map((t) => t.date);
  const last = [...times.map((t) => t.date), ...results.map((r) => dateKey(r.createdAt))].sort().pop() || null;
  return { weekSessions: new Set(days).size, weekGoal: WEEK_GOAL, lastStudy: last, idleDays: last ? dayDiff(last, today) : null };
}

/** Dữ liệu học của 1 học viên, gom sẵn để tính nhanh. */
function learner(progress, times, results) {
  return {
    prog: new Map(progress.map((p) => [p.lessonId, p])),
    studied: new Set(times.flatMap((t) => t.lessons || [])),
    // Bài mở gần nhất -> "Học tiếp".
    recent: [...times].sort((a, b) => String(b.lastPingAt || b.date).localeCompare(String(a.lastPingAt || a.date))).map((t) => t.lastLessonId).filter(Boolean),
    results
  };
}

function courseState(course, pagesOf, who) {
  const run = (list) => list.map((l) => lessonState(l, pagesOf.get(l.id) || [], who.prog.get(l.id), who.results, who.studied.has(l.id)));
  const lessons = run(course.lessons);
  const workbook = run(course.workbook);
  // Khoá chỉ có sách bài tập thì lộ trình là chính sách bài tập.
  const main = lessons.length ? lessons : workbook;
  const all = [...lessons, ...workbook];
  const open = main.filter((l) => !l.done);
  const next = who.recent.map((id) => open.find((l) => l.id === id)).find(Boolean) || open[0] || workbook.find((l) => !l.done) || null;
  return {
    courseId: course.level.id, name: course.level.name, coverUrl: course.level.coverUrl || null,
    total: main.length, done: main.length - open.length, percent: Math.round(((main.length - open.length) / main.length) * 100),
    cups: main.reduce((n, l) => n + l.cups, 0), maxCups: main.length * 3,
    avgPercent: avg(all.map((l) => l.percent).filter((v) => typeof v === 'number')),
    started: all.some((l) => l.status !== 'new'),
    next: next ? { id: next.id, title: next.title, htmlOnly: next.htmlOnly } : null,
    lessons, workbook: lessons.length ? workbook : []
  };
}

/** Ghi ngày xong bài cho những bài vừa đủ mọi phần (kể cả bài học từ trước khi có lộ trình). */
async function stampDone(states, who) {
  for (const l of states.flatMap((c) => [...c.lessons, ...c.workbook])) {
    const p = who.prog.get(l.id);
    if (l.allDone && p && !p.doneAt) await db.update('progress', p.id, { doneAt: new Date().toISOString() });
  }
}

const strip = (c) => {
  const clean = ({ allDone, ...l }) => l;
  return { ...c, lessons: c.lessons.map(clean), workbook: c.workbook.map(clean) };
};

/** Lộ trình của chính học viên: các khoá đã mua + khoá đã bắt đầu học. */
async function forUser(user, onlyCourseId = null) {
  const [data, progress, times, results, allowed] = await Promise.all([
    loadCourses(),
    db.findWhere('progress', (p) => p.userId === user.id),
    db.findWhere('studyTime', (t) => t.userId === user.id),
    db.findWhere('testResults', (r) => r.userId === user.id && r.source === 'html'),
    access.enrolledLevelIds(user)
  ]);
  const who = learner(progress, times, results);
  const wanted = onlyCourseId ? data.courseOfLevel(onlyCourseId) : null;
  const states = data.courses.filter((c) => !onlyCourseId || c.level.id === wanted)
    .map((c) => ({ ...courseState(c, data.pagesOf, who), enrolled: allowed.has(c.level.id) }))
    .filter((c) => onlyCourseId || c.enrolled || c.started);
  await stampDone(states, who);
  const recentCourse = (c) => { const i = who.recent.findIndex((id) => [...c.lessons, ...c.workbook].some((l) => l.id === id)); return i < 0 ? Infinity : i; };
  const rank = new Map(states.map((c) => [c.courseId, recentCourse(c)]));
  states.sort((a, b) => (rank.get(a.courseId) === rank.get(b.courseId) ? 0 : rank.get(a.courseId) - rank.get(b.courseId)));
  return { ...studySummary(times, results), courses: states.map(strip) };
}

/** Trạng thái 1 bài của học viên (sau khi nộp bài / xem video). Ghi luôn ngày xong nếu vừa xong. */
async function lessonForUser(userId, lessonId) {
  const [lesson, pages, progs, results] = await Promise.all([
    db.find('lessons', lessonId),
    db.findWhere('htmlPages', (p) => p.lessonId === lessonId && p.fileKey && p.published !== false),
    db.findWhere('progress', (p) => p.userId === userId && p.lessonId === lessonId),
    db.findWhere('testResults', (r) => r.userId === userId && r.source === 'html' && r.lessonId === lessonId)
  ]);
  const { allDone, ...state } = lessonState(lesson, pages.sort(byOrder), progs[0], results, true);
  if (allDone && progs[0] && !progs[0].doneAt) await db.update('progress', progs[0].id, { doneAt: new Date().toISOString() });
  return state;
}

/** Bảng theo dõi của quản trị: mỗi dòng = 1 học viên trong 1 khoá (đã mua, hoặc đang tự học khoá mở). */
async function overview() {
  const [data, users, progress, times, results, enrollments] = await Promise.all([
    loadCourses(), db.all('users'), db.all('progress'), db.all('studyTime'),
    db.findWhere('testResults', (r) => r.source === 'html'),
    db.findWhere('enrollments', (e) => access.ACTIVE_STATUSES.includes(e.status))
  ]);
  const progOf = groupBy(progress, (p) => p.userId);
  const timeOf = groupBy(times, (t) => t.userId);
  const resultOf = groupBy(results, (r) => r.userId);
  const enrolledOf = groupBy(enrollments, (e) => e.userId);
  const rows = [];
  for (const u of users.filter((x) => x.role === 'student' && x.status !== 'pending')) {
    const t = timeOf.get(u.id) || [];
    const r = resultOf.get(u.id) || [];
    const who = learner(progOf.get(u.id) || [], t, r);
    const bought = new Map((enrolledOf.get(u.id) || []).map((e) => [data.courseOfLevel(e.levelId), e]));
    const states = data.courses.map((c) => courseState(c, data.pagesOf, who)).filter((c) => bought.has(c.courseId) || c.started);
    for (const s of states) {
      // Lần học và số buổi tính riêng trong khoá này.
      const ids = new Set([...s.lessons, ...s.workbook].map((l) => l.id));
      const study = studySummary(t.filter((x) => (x.lessons || []).some((id) => ids.has(id))), r.filter((x) => ids.has(x.lessonId)));
      const complete = s.done === s.total;
      const flag = complete ? 'done' : !study.lastStudy ? 'new' : study.idleDays >= IDLE_DAYS ? 'idle' : 'ok';
      rows.push({
        userId: u.id, name: u.name, phone: u.phone || '', email: u.email || '',
        courseId: s.courseId, courseName: s.name, enrolled: bought.has(s.courseId), grantedAt: bought.get(s.courseId)?.grantedAt || null,
        total: s.total, done: s.done, percent: s.percent, cups: s.cups, maxCups: s.maxCups, avgPercent: s.avgPercent, next: s.next,
        ...study, flag
      });
    }
  }
  return { idleDays: IDLE_DAYS, weekGoal: WEEK_GOAL, courses: data.courses.map((c) => ({ id: c.level.id, name: c.level.name })), rows };
}

module.exports = { VIDEO_DONE, forUser, lessonForUser, overview };
