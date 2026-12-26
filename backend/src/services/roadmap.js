/**
 * Lộ trình học: tính học viên đã xong bài nào, được mấy cúp, còn thiếu phần nào, đang học tới đâu.
 * Làm chung cho cả web: bài thêm sau này tự vào lộ trình, không phải khai báo từng bài.
 *
 * Một bài gồm: video bài giảng (nếu lesson.videoUrl có link) + các file HTML đang xuất bản.
 *  - Video xong khi xem từ VIDEO_DONE % thời lượng (đếm đoạn đã xem thật, tua qua không tính). Mặc định không bắt
 *    buộc: bài có file thì chỉ cần làm xong file (bật "phải xem video" từng khoá ở điều kiện lộ trình).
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
const goals = require('./roadmapGoals');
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

function lessonState(lesson, pages, prog, results, studied, videoRequired) {
  const parts = [];
  if (lesson.videoUrl) {
    // Đổi sang video khác thì xem lại từ đầu (bài đã xong vẫn giữ là xong nhờ doneAt).
    const percent = prog?.video?.url === lesson.videoUrl ? prog.video.percent || 0 : 0;
    parts.push({ kind: 'video', id: null, title: 'Video bài giảng', done: percent >= VIDEO_DONE, started: percent > 0, percent: null, watched: percent, optional: !videoRequired && pages.length > 0 });
  }
  pages.forEach((p) => parts.push({ kind: 'html', id: p.id, title: p.title, ...pageState(p, prog, results) }));
  const allDone = parts.length > 0 && parts.every((p) => p.done || p.optional);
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
  const [levels, lessons, pages, exams] = await Promise.all([db.all('levels'), db.all('lessons'), db.all('htmlPages'), db.all('mockExams')]);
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
  return { courses, pagesOf, courseOfLevel, examMap: goals.examsByLevel(exams) };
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
  const run = (list) => list.map((l) => lessonState(l, pagesOf.get(l.id) || [], who.prog.get(l.id), who.results, who.studied.has(l.id), goals.goalOf(course.level).videoRequired));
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

/** Bảng điều kiện của 1 khoá (null = quản trị tắt). times / results: của học viên này; award: đã đạt đủ từ trước. */
function goalState(state, level, examMap, who, times, scores, award, rewarded) {
  const ids = new Set([...state.lessons, ...state.workbook].map((l) => l.id));
  const inCourse = times.filter((t) => (t.lessons || []).some((id) => ids.has(id)));
  const main = state.lessons.length ? state.lessons : state.workbook;
  const progs = main.map((l) => who.prog.get(l.id)).filter(Boolean);
  const days = [...inCourse.map((t) => t.date), ...who.results.filter((r) => ids.has(r.lessonId)).map((r) => dateKey(r.createdAt))];
  const today = dateKey(Date.now());
  const finished = state.done === state.total;
  return goals.evaluate({
    level, course: state, examMap, scores, award, rewarded, today,
    startDay: days.sort()[0] || (state.started ? progs.map((p) => dateKey(p.createdAt)).sort()[0] : null) || null,
    finishDay: finished ? progs.map((p) => dateKey(p.doneAt || Date.now())).sort().pop() || today : null,
    sessionDays: inCourse.filter((t) => (t.seconds || 0) >= SESSION_SECONDS).map((t) => t.date)
  });
}

/** Vừa đạt đủ điều kiện: ghi lại ngày đạt và mức thưởng lúc đó. */
async function stampAward(userId, courseId, goal, award, open) {
  if (!open || !goal || !goal.complete || award) return; // chưa mở lộ trình tự học thì chưa chốt cho ai
  const added = await db.insert('roadmapAwards', { userId, courseId, at: new Date().toISOString(), reward: goal.reward, givenAt: null });
  goal.completeAt = added.at;
}

const strip = (c) => {
  const clean = ({ allDone, ...l }) => l;
  return { ...c, lessons: c.lessons.map(clean), workbook: c.workbook.map(clean) };
};

/** Lộ trình của chính học viên: các khoá đã mua + khoá đã bắt đầu học. */
async function forUser(user, onlyCourseId = null) {
  const [conf, data, progress, times, results, allowed, attempts, mockResults, awards] = await Promise.all([
    settings(),
    loadCourses(),
    db.findWhere('progress', (p) => p.userId === user.id),
    db.findWhere('studyTime', (t) => t.userId === user.id),
    db.findWhere('testResults', (r) => r.userId === user.id && r.source === 'html'),
    access.enrolledLevelIds(user),
    db.findWhere('mockExamAttempts', (a) => a.userId === user.id && a.status === 'done'),
    db.findWhere('testResults', (r) => r.userId === user.id && r.source === 'mock'),
    db.findWhere('roadmapAwards', (a) => a.userId === user.id)
  ]);
  const who = learner(progress, times, results);
  const wanted = onlyCourseId ? data.courseOfLevel(onlyCourseId) : null;
  const states = data.courses.filter((c) => !onlyCourseId || c.level.id === wanted)
    .map((c) => ({ ...courseState(c, data.pagesOf, who), enrolled: allowed.has(c.level.id) }))
    .filter((c) => onlyCourseId || c.enrolled || c.started);
  await stampDone(states, who);
  const scores = goals.firstScores(attempts, mockResults);
  for (const s of states) {
    const { level } = data.courses.find((c) => c.level.id === s.courseId);
    const award = awards.find((a) => a.courseId === s.courseId);
    s.goal = goalState(s, level, data.examMap, who, times, scores, award, s.enrolled && conf.reward);
    await stampAward(user.id, s.courseId, s.goal, award, conf.on);
  }
  const shown = new Set(states.map((s) => s.courseId));
  // Khoá chưa học: vẫn chọn xem trước được lộ trình.
  const others = onlyCourseId ? [] : data.courses.filter((c) => !shown.has(c.level.id) && c.level.listed !== false)
    .map((c) => ({ courseId: c.level.id, name: c.level.name, total: (c.lessons.length ? c.lessons : c.workbook).length }));
  const recentCourse = (c) => { const i = who.recent.findIndex((id) => [...c.lessons, ...c.workbook].some((l) => l.id === id)); return i < 0 ? Infinity : i; };
  const rank = new Map(states.map((c) => [c.courseId, recentCourse(c)]));
  states.sort((a, b) => (rank.get(a.courseId) === rank.get(b.courseId) ? 0 : rank.get(a.courseId) - rank.get(b.courseId)));
  return { ...studySummary(times, results), courses: states.map(strip), others };
}

/** Trạng thái 1 bài của học viên (sau khi nộp bài / xem video). Ghi luôn ngày xong nếu vừa xong. */
async function lessonForUser(userId, lessonId) {
  const [lesson, pages, progs, results] = await Promise.all([
    db.find('lessons', lessonId),
    db.findWhere('htmlPages', (p) => p.lessonId === lessonId && p.fileKey && p.published !== false),
    db.findWhere('progress', (p) => p.userId === userId && p.lessonId === lessonId),
    db.findWhere('testResults', (r) => r.userId === userId && r.source === 'html' && r.lessonId === lessonId)
  ]);
  const levels = await db.all('levels');
  const own = levels.find((l) => l.id === lesson.levelId);
  const course = levels.find((l) => l.id === (own && workbookParentId(own, levels))) || own;
  const { allDone, ...state } = lessonState(lesson, pages.sort(byOrder), progs[0], results, true, goals.goalOf(course).videoRequired);
  if (allDone && progs[0] && !progs[0].doneAt) await db.update('progress', progs[0].id, { doneAt: new Date().toISOString() });
  return state;
}

/** Bảng theo dõi của quản trị: mỗi dòng = 1 học viên trong 1 khoá (đã mua, hoặc đang tự học khoá mở). */
async function overview() {
  const [conf, data, users, progress, times, results, enrollments, attempts, mockResults, awards] = await Promise.all([
    settings(),
    loadCourses(), db.all('users'), db.all('progress'), db.all('studyTime'),
    db.findWhere('testResults', (r) => r.source === 'html'),
    db.findWhere('enrollments', (e) => access.ACTIVE_STATUSES.includes(e.status)),
    db.findWhere('mockExamAttempts', (a) => a.status === 'done'),
    db.findWhere('testResults', (r) => r.source === 'mock'),
    db.all('roadmapAwards')
  ]);
  const progOf = groupBy(progress, (p) => p.userId);
  const timeOf = groupBy(times, (t) => t.userId);
  const resultOf = groupBy(results, (r) => r.userId);
  const enrolledOf = groupBy(enrollments, (e) => e.userId);
  const attemptsOf = groupBy(attempts, (a) => a.userId);
  const mockOf = groupBy(mockResults, (r) => r.userId);
  const awardOf = new Map(awards.map((a) => [`${a.userId}|${a.courseId}`, a]));
  const levelOfCourse = new Map(data.courses.map((c) => [c.level.id, c.level]));
  const rows = [];
  for (const u of users.filter((x) => x.role === 'student' && x.status !== 'pending')) {
    const t = timeOf.get(u.id) || [];
    const r = resultOf.get(u.id) || [];
    const who = learner(progOf.get(u.id) || [], t, r);
    const bought = new Map((enrolledOf.get(u.id) || []).map((e) => [data.courseOfLevel(e.levelId), e]));
    const states = data.courses.map((c) => courseState(c, data.pagesOf, who)).filter((c) => bought.has(c.courseId) || c.started);
    const scores = states.length ? goals.firstScores(attemptsOf.get(u.id) || [], mockOf.get(u.id) || []) : null;
    for (const s of states) {
      const award = awardOf.get(`${u.id}|${s.courseId}`);
      const goal = goalState(s, levelOfCourse.get(s.courseId), data.examMap, who, t, scores, award, bought.has(s.courseId) && conf.reward);
      await stampAward(u.id, s.courseId, goal, award, conf.on);
      // Lần học và số buổi tính riêng trong khoá này.
      const ids = new Set([...s.lessons, ...s.workbook].map((l) => l.id));
      const study = studySummary(t.filter((x) => (x.lessons || []).some((id) => ids.has(id))), r.filter((x) => ids.has(x.lessonId)));
      const complete = s.done === s.total;
      const flag = complete ? 'done' : !study.lastStudy ? 'new' : study.idleDays >= IDLE_DAYS ? 'idle' : 'ok';
      rows.push({
        userId: u.id, name: u.name, phone: u.phone || '', email: u.email || '',
        courseId: s.courseId, courseName: s.name, enrolled: bought.has(s.courseId), grantedAt: bought.get(s.courseId)?.grantedAt || null,
        total: s.total, done: s.done, percent: s.percent, cups: s.cups, maxCups: s.maxCups, avgPercent: s.avgPercent, next: s.next,
        goal: goal && { met: goal.met, total: goal.total, complete: goal.complete, completeAt: goal.completeAt, reward: goal.reward, givenAt: goal.givenAt, behind: goal.items.filter((i) => i.status === 'missed').map((i) => i.label) },
        ...study, flag
      });
    }
  }
  return { idleDays: IDLE_DAYS, weekGoal: WEEK_GOAL, courses: data.courses.map((c) => ({ id: c.level.id, name: c.level.name })), rows };
}

/** Điều kiện của mọi khoá, cho trang chỉnh của quản trị. exams: số đề đang mở ở phòng HSK / HSKK cùng cấp. */
async function goalList() {
  const { courses, examMap } = await loadCourses();
  return courses.map(({ level, lessons, workbook }) => {
    const n = goals.hskNumber(level);
    return {
      courseId: level.id, name: level.name, price: level.price ?? null, lessons: (lessons.length ? lessons : workbook).length,
      hsk: n, exams: n ? { hsk: (examMap.get(`hsk-${n}`) || []).length, hskk: (examMap.get(`hskk-${n}`) || []).length } : null,
      goal: goals.goalOf(level)
    };
  });
}

/**
 * Lộ trình tự học (điều kiện, tiền thưởng) chỉ hiện cho học viên khi quản trị chính mở (on).
 * Tiền thưởng có công tắc riêng (reward): tắt thì không nơi nào hiện mức thưởng. Cả hai mặc định tắt.
 * Lớp có giáo viên đi theo điểm danh, xem services/classRoadmap.js.
 */
async function settings() {
  const value = (await db.find('settings', 'roadmapSelfStudy'))?.value || {};
  return { on: value.on === true, reward: value.reward === true };
}
async function saveSettings(patch) {
  const value = { ...(await settings()), ...patch };
  if (await db.find('settings', 'roadmapSelfStudy')) await db.update('settings', 'roadmapSelfStudy', { value });
  else await db.insert('settings', { id: 'roadmapSelfStudy', value });
}

module.exports = { VIDEO_DONE, dateKey, groupBy, loadCourses, learner, courseState, forUser, lessonForUser, overview, goalList, settings, saveSettings };
