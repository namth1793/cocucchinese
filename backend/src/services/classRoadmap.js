/**
 * Lộ trình của lớp CÓ GIÁO VIÊN (online và trực tiếp): đi theo buổi học trong trang điểm danh, không theo ngày tự học.
 * Lớp, học viên, ngày học, có mặt / nghỉ: chỉ ĐỌC từ dữ liệu điểm danh (services/attendanceStore.js), không ghi vào đó.
 * Phần nối thêm lưu riêng:
 *  - level.lessonSessions: mỗi bài dạy mấy buổi, dùng chung cho mọi lớp học khoá đó.
 *  - classRoadmaps (id = mã lớp): khoá học trên web, bài bắt đầu, và marks = điều chỉnh từng buổi khi lớp học khác dự
 *    kiến ('review' = ôn tập, 'more' = chưa xong bài, buổi sau học tiếp, 'done' = xong bài sớm).
 *  - classMembers: quản trị chọn tay tài khoản web của 1 học viên trong lớp (userId null = không nối). Chưa chọn tay thì
 *    tự nối khi số điện thoại VÀ tên khớp đúng 1 tài khoản (anh chị em hay dùng chung số nên không chỉ dựa vào số).
 * Buổi thứ n của lớp học bài nào: đi lần lượt theo số buổi của từng bài và các điều chỉnh ở trên.
 */
const db = require('../db');
const access = require('../utils/access');
const store = require('./attendanceStore');
const roadmap = require('./roadmap');

const WEEKDAYS = ['Chủ Nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];
const DAY = 86400000;
const NEED_HOMEWORK = 3; // còn thiếu từ ngần này bài thì xếp vào nhóm cần nhắc
const MAX_SESSIONS = 6;
const MARKS = ['review', 'more', 'done'];
/** Số buổi dạy 1 bài, đặt ở khoá học và dùng chung cho mọi lớp. 0 = học chung buổi với bài trước. */
const sessionsOf = (level, lessonId) => { const n = (level?.lessonSessions || {})[lessonId]; return Number.isInteger(n) ? n : 1; };

const fold = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase().replace(/\s+/g, ' ').trim();
const list = (v) => (Array.isArray(v) ? v.filter(Boolean) : []);
const isDay = (v) => /^\d{4}-\d{2}-\d{2}$/.test(String(v || ''));
const statusOf = (rec) => (rec && typeof rec === 'object' ? rec.status : rec) || null;
const came = (s) => s === 'present' || s === 'late';
const absent = (s) => s === 'excused' || s === 'unexcused';

const classStudents = (cls) => list(cls.students).filter((s) => fold(s.name));
const classDays = (cls) => {
  const admin = cls.admin || {};
  const raw = list(admin.scheduleDays).length ? admin.scheduleDays : String(admin.scheduleDay || '').split(',');
  return WEEKDAYS.map((d, i) => (raw.some((x) => fold(x) === fold(d)) ? i : -1)).filter((i) => i >= 0);
};
const daysText = (days) => [...days].sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7)).map((d) => WEEKDAYS[d]).join(', ');

/** null khi dữ liệu điểm danh chưa nằm trên máy chủ web. */
async function attendance() {
  const app = await store.peek();
  return app && { classes: Object.entries(app.classes || {}).filter(([, c]) => c && typeof c === 'object'), people: list(app.globalStudents) };
}

/** Hàm tìm tài khoản web của 1 học viên trong lớp: { userId, manual }. */
function matcher(people, users, members) {
  const phonesOf = new Map();
  people.forEach((p) => {
    const phone = access.normalizePhone(p.phone);
    if (phone) phonesOf.set(fold(p.name), new Set([...(phonesOf.get(fold(p.name)) || []), phone]));
  });
  const ids = new Set(users.map((u) => u.id));
  return (classId, s) => {
    const row = members.find((m) => m.classId === classId && m.studentId === String(s.id) && m.name === fold(s.name));
    if (row && (row.userId === null || ids.has(row.userId))) return { userId: row.userId, manual: true };
    const phones = phonesOf.get(fold(s.name));
    // Hai người trùng tên trong bảng học viên thì không đoán.
    const hits = phones && phones.size === 1 ? users.filter((u) => phones.has(access.normalizePhone(u.phone)) && fold(u.name) === fold(s.name)) : [];
    return { userId: hits.length === 1 ? hits[0].id : null, manual: false };
  };
}

/** Các buổi của lớp (đã học + dự kiến theo lịch) kèm bài ứng với từng buổi. */
function timetable(cls, link, level, lessons, today) {
  const records = cls.attendanceRecords || {};
  const marks = link.marks || {};
  const start = Math.min(Math.max(1, link.startLesson || 1), lessons.length || 1) - 1;
  // Mỗi nhóm = 1 bài, kèm các bài sau nó đặt "học chung buổi" (0 buổi).
  const groups = [];
  lessons.slice(start).forEach((l) => {
    const need = sessionsOf(level, l.id);
    if (need === 0 && groups.length) groups[groups.length - 1].ids.push(l.id);
    else groups.push({ ids: [l.id], need: need || 1, rows: 0 });
  });
  let at = 0;
  /** Bài của buổi kế tiếp. mark 'more': chưa xong, buổi sau học tiếp; 'done': xong bài ngay trong buổi này. */
  const take = (mark) => {
    const g = groups[at];
    if (!g || mark === 'review') return { group: null, index: 0, lessonIds: [] };
    g.rows += 1;
    if (mark === 'more') g.need = Math.max(g.need, g.rows + 1);
    if (mark === 'done' || g.rows >= g.need) at += 1;
    return { group: g, index: g.rows, lessonIds: g.ids };
  };
  const rows = list(cls.sessions).map((s, i) => {
    const marked = Object.values(records[s.id] || {}).some((r) => statusOf(r));
    const date = isDay(s.date) ? s.date : null;
    const own = marks[s.id] || null;
    const state = marked ? 'held' : date && date < today ? 'unmarked' : 'next';
    return { id: s.id, number: i + 1, date, state, own, review: own === 'review', ...take(own) };
  });
  // Những buổi chưa tạo trong trang điểm danh: tính ngày theo lịch của lớp.
  const days = classDays(cls);
  const last = rows.map((r) => r.date).filter(Boolean).sort().pop();
  let cursor = Math.max(Date.parse(today) - DAY, last ? Date.parse(last) : 0);
  while (at < groups.length) {
    let date = null;
    if (days.length) {
      do cursor += DAY; while (!days.includes(new Date(cursor).getUTCDay()));
      date = new Date(cursor).toISOString().slice(0, 10);
    }
    rows.push({ id: null, number: rows.length + 1, date, state: 'next', own: null, review: false, planned: true, ...take(null) });
  }
  // part "2/3": buổi thứ 2 trong 3 buổi của bài; last: bài xong ở buổi này.
  return rows.map(({ group, index, ...r }) => ({ ...r, part: group && group.rows > 1 ? `${index}/${group.rows}` : null, last: !!group && index === group.rows }));
}

/** Lộ trình của 1 học viên trong 1 lớp. course: courseState() của khoá đã nối, null khi học viên chưa nối tài khoản web. */
function memberState(cls, rows, student, course) {
  const records = cls.attendanceRecords || {};
  const lessonOf = new Map((course ? [...course.lessons, ...course.workbook] : []).map((l) => [l.id, l]));
  const first = rows.findIndex((r) => r.id && statusOf((records[r.id] || {})[student.id]));
  const sessions = rows.map(({ own, last, ...r }, i) => {
    const rec = r.id ? (records[r.id] || {})[student.id] : null;
    const mark = statusOf(rec);
    return { ...r, mark: r.state === 'held' ? mark || (first < 0 || i < first ? 'before' : 'none') : null, homework: rec && typeof rec === 'object' ? rec.btvn || null : null };
  });
  const held = sessions.filter((s) => s.state === 'held');
  const marked = held.filter((s) => came(s.mark) || absent(s.mark));
  // Bài lớp đã dạy xong: mọi buổi của bài đó đã học, và học viên đã vào lớp lúc đó.
  const pending = new Set(sessions.filter((s) => s.state !== 'held').flatMap((s) => s.lessonIds));
  const taught = [...new Set(held.filter((s) => s.mark !== 'before').flatMap((s) => s.lessonIds))].filter((id) => !pending.has(id));
  const todo = course ? taught.filter((id) => lessonOf.get(id) && !lessonOf.get(id).done) : [];
  const missedLessons = taught.filter((id) => {
    const own = held.filter((s) => s.lessonIds.includes(id));
    return own.some((s) => absent(s.mark)) && !own.some((s) => came(s.mark));
  });
  let awayRun = 0;
  for (const s of [...marked].reverse()) { if (!absent(s.mark)) break; awayRun += 1; }
  return {
    sessions, attended: marked.filter((s) => came(s.mark)).length, absent: marked.filter((s) => absent(s.mark)).length, awayRun,
    taught: taught.length, homeworkDone: course ? taught.length - todo.length : null, todo, missedLessons,
    need: awayRun >= 2 || todo.length >= NEED_HOMEWORK
  };
}

const classInfo = (id, cls, rows, course) => {
  const next = rows.find((r) => r.state === 'next');
  return {
    classId: id, name: (cls.admin && cls.admin.className) || 'Lớp chưa đặt tên', days: daysText(classDays(cls)),
    courseId: course.level.id, courseName: course.level.name,
    held: rows.filter((r) => r.state === 'held').length, total: rows.length,
    next: next ? { number: next.number, date: next.date, lessonIds: next.lessonIds, part: next.part, review: next.review } : null,
    endDate: rows.length ? rows[rows.length - 1].date : null
  };
};
const mainLessons = (c) => (c.lessons.length ? c.lessons : c.workbook);

/** Các lớp của chính học viên: chỉ có điểm danh của người đó, không có thông tin người khác. */
async function forStudent(user) {
  const [data, links] = await Promise.all([attendance(), db.all('classRoadmaps')]);
  if (!data || !links.length) return [];
  const [members, users] = await Promise.all([db.all('classMembers'), db.findWhere('users', (u) => u.role === 'student')]);
  const find = matcher(data.people, users, members);
  const mine = [];
  for (const [id, cls] of data.classes) {
    const link = links.find((l) => l.id === id && l.courseId);
    const student = link && classStudents(cls).find((s) => find(id, s).userId === user.id);
    if (student) mine.push({ id, cls, link, student });
  }
  if (!mine.length) return [];
  const [courses, progress, times, results] = await Promise.all([
    roadmap.loadCourses(),
    db.findWhere('progress', (p) => p.userId === user.id),
    db.findWhere('studyTime', (t) => t.userId === user.id),
    db.findWhere('testResults', (r) => r.userId === user.id && r.source === 'html')
  ]);
  const who = roadmap.learner(progress, times, results);
  const today = roadmap.dateKey(Date.now());
  return mine.map(({ id, cls, link, student }) => {
    const course = courses.courses.find((c) => c.level.id === link.courseId);
    if (!course) return null;
    const rows = timetable(cls, link, course.level, mainLessons(course), today);
    const state = roadmap.courseState(course, courses.pagesOf, who);
    const lessons = mainLessons(state).map(({ allDone, ...l }) => l);
    return { ...classInfo(id, cls, rows, course), ...memberState(cls, rows, student, state), lessons };
  }).filter(Boolean).sort((a, b) => String(b.next?.date || '').localeCompare(String(a.next?.date || '')));
}

/** Mọi lớp cho quản trị / giáo viên được cấp quyền điểm danh. editor: quản trị chính, kèm danh sách tài khoản để nối tay. */
async function overview(editor) {
  const [data, links, members, users, courses, progress, times, results] = await Promise.all([
    attendance(), db.all('classRoadmaps'), db.all('classMembers'), db.findWhere('users', (u) => u.role === 'student'),
    roadmap.loadCourses(), db.all('progress'), db.all('studyTime'), db.findWhere('testResults', (r) => r.source === 'html')
  ]);
  if (!data) return { ready: false, classes: [], courses: [] };
  const [progOf, timeOf, resultOf] = [progress, times, results].map((x) => roadmap.groupBy(x, (r) => r.userId));
  const find = matcher(data.people, users, members);
  const today = roadmap.dateKey(Date.now());
  const userOf = new Map(users.map((u) => [u.id, u]));
  const classes = data.classes.map(([id, cls]) => {
    const link = links.find((l) => l.id === id) || {};
    const course = courses.courses.find((c) => c.level.id === link.courseId) || null;
    const lessons = course ? mainLessons(course) : [];
    const rows = timetable(cls, link, course && course.level, lessons, today);
    const content = new Map(list(cls.sessions).map((s) => [s.id, String(s.content || '')]));
    return {
      ...(course ? classInfo(id, cls, rows, course) : { classId: id, name: (cls.admin && cls.admin.className) || 'Lớp chưa đặt tên', days: daysText(classDays(cls)), courseId: null, courseName: '', held: rows.filter((r) => r.state === 'held').length }),
      daysPerWeek: classDays(cls).length, startLesson: link.startLesson || 1,
      lessons: lessons.map((l) => ({ id: l.id, title: l.title, sessions: sessionsOf(course.level, l.id) })),
      sessions: rows.map((r) => ({ ...r, content: content.get(r.id) || '' })),
      students: classStudents(cls).map((s) => {
        const { userId, manual } = find(id, s);
        const user = userOf.get(userId);
        const state = course && user ? roadmap.courseState(course, courses.pagesOf, roadmap.learner(progOf.get(userId) || [], timeOf.get(userId) || [], resultOf.get(userId) || [])) : null;
        const own = memberState(cls, rows, s, state);
        const { sessions, ...sums } = own;
        return {
          studentId: String(s.id), name: s.name, manual, account: user ? { id: user.id, name: user.name, phone: user.phone || '', email: user.email || '' } : null,
          ...sums, marks: sessions.filter((x) => x.state === 'held').map((x) => ({ number: x.number, mark: x.mark, homework: x.homework }))
        };
      })
    };
  }).sort((a, b) => Number(!!a.courseId) - Number(!!b.courseId) || a.name.localeCompare(b.name, 'vi'));
  return {
    ready: true, classes, courses: courses.courses.map((c) => ({ id: c.level.id, name: c.level.name, lessons: mainLessons(c).map((l) => ({ id: l.id, title: l.title })) })),
    accounts: editor ? users.map((u) => ({ id: u.id, name: u.name, phone: u.phone || '', email: u.email || '' })).sort((a, b) => String(a.name).localeCompare(String(b.name), 'vi')) : undefined
  };
}

async function findClass(classId) {
  const data = await attendance();
  const hit = data && data.classes.find(([id]) => id === classId);
  return hit ? hit[1] : null;
}

/** Lưu phần nối lớp với khoá học. Trả về { error } nếu dữ liệu sai. */
async function saveLink(classId, body) {
  const cls = await findClass(classId);
  if (!cls) return { error: 'Không tìm thấy lớp trong trang điểm danh', status: 404 };
  const courseId = body.courseId ? String(body.courseId) : null;
  const startLesson = Number(body.startLesson || 1);
  const course = courseId && (await roadmap.loadCourses()).courses.find((c) => c.level.id === courseId);
  if (courseId && !course) return { error: 'Không tìm thấy khoá học' };
  if (!Number.isInteger(startLesson) || startLesson < 1 || (course && startLesson > mainLessons(course).length)) return { error: 'Bài bắt đầu không hợp lệ' };
  const row = { courseId, startLesson };
  if (await db.find('classRoadmaps', classId)) await db.update('classRoadmaps', classId, row);
  else await db.insert('classRoadmaps', { id: classId, ...row });
  return {};
}

/** Điều chỉnh 1 buổi đã có trong trang điểm danh; mark null = theo dự kiến. Các buổi sau tự lùi hoặc tiến theo. */
async function saveMark(classId, sessionId, mark) {
  const [cls, link] = await Promise.all([findClass(classId), db.find('classRoadmaps', classId)]);
  if (!cls || !link || !list(cls.sessions).some((s) => s.id === sessionId)) return { error: 'Không tìm thấy buổi học', status: 404 };
  if (mark !== null && !MARKS.includes(mark)) return { error: 'Điều chỉnh không hợp lệ' };
  const { [sessionId]: old, ...marks } = link.marks || {};
  await db.update('classRoadmaps', classId, { marks: mark ? { ...marks, [sessionId]: mark } : marks });
  return {};
}

/** Số buổi của các bài trong khoá: { lessonId: 0..MAX_SESSIONS }, bài không gửi lên giữ nguyên. */
async function saveSessions(levelId, sessions) {
  const course = (await roadmap.loadCourses()).courses.find((c) => c.level.id === levelId);
  if (!course) return { error: 'Không tìm thấy khoá học', status: 404 };
  const known = new Set(mainLessons(course).map((l) => l.id));
  const next = { ...(course.level.lessonSessions || {}) };
  for (const [id, n] of Object.entries(sessions && typeof sessions === 'object' ? sessions : {})) {
    if (!known.has(id) || !Number.isInteger(n) || n < 0 || n > MAX_SESSIONS) return { error: 'Số buổi không hợp lệ' };
    next[id] = n;
  }
  await db.update('levels', levelId, { lessonSessions: next });
  return {};
}

/** Nối tay học viên trong lớp với tài khoản web. userId: mã tài khoản, null = không nối, 'auto' = để web tự tìm. */
async function saveMember(classId, studentId, userId) {
  const cls = await findClass(classId);
  const student = cls && classStudents(cls).find((s) => String(s.id) === String(studentId));
  if (!student) return { error: 'Không tìm thấy học viên trong lớp', status: 404 };
  if (userId !== 'auto' && userId !== null) {
    const user = await db.find('users', String(userId));
    if (!user || user.role !== 'student') return { error: 'Không tìm thấy tài khoản học viên' };
  }
  for (const m of await db.findWhere('classMembers', (x) => x.classId === classId && x.studentId === String(studentId))) await db.remove('classMembers', m.id);
  // Lưu kèm tên: trang điểm danh dùng lại số thứ tự khi có người rời lớp, khác tên thì không nhận nhầm người cũ.
  if (userId !== 'auto') await db.insert('classMembers', { classId, studentId: String(studentId), name: fold(student.name), userId });
  return {};
}

module.exports = { forStudent, overview, saveLink, saveMark, saveSessions, saveMember };
