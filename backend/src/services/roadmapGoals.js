/**
 * Điều kiện hoàn thành lộ trình của 1 khoá: thời hạn, số buổi mỗi tuần, số cúp, luyện đề HSK, luyện nói HSKK,
 * học đủ 100% bài. Quản trị chính chỉnh từng khoá (level.roadmapGoal), khoá chưa chỉnh dùng DEFAULTS.
 * Đạt đủ thì ghi vào roadmapAwards và giữ luôn: sau này thêm bài, thêm đề hay đổi điều kiện cũng không mất.
 */
const { levelOf } = require('../utils/examLevels');

const DEFAULTS = {
  on: true,
  minMonths: 1, // học xong sớm hơn thì đợi tới mốc này mới tính đạt; 0 = không yêu cầu
  maxMonths: 4,
  weekSessions: 3,
  missWeeks: 2, // số tuần được phép học không đủ buổi (nghỉ Tết, ốm)
  cupPercent: 90,
  examCount: 10, // áp dụng riêng cho phòng HSK và phòng HSKK; 0 = không yêu cầu
  examPass: 7,
  examScore: 85,
  videoRequired: false // bật: phải xem 90% video mới tính xong bài
};
// Thưởng cho người ĐÃ MUA khoá khi đạt đủ, trừ vào học phí khoá sau (không phải tiền mặt, không phải hoàn học phí).
const DEFAULT_REWARD = 200000;
const RANGES = { minMonths: [0, 36], maxMonths: [1, 60], weekSessions: [1, 7], missWeeks: [0, 52], cupPercent: [0, 100], examCount: [0, 100], examPass: [0, 100], examScore: [0, 100], reward: [0, 100000000] };

/** Khoá chưa chỉnh: chỉ thưởng khi học phí cao hơn mức thưởng (khoá miễn phí / rất rẻ thì không). */
const goalOf = (level) => ({ ...DEFAULTS, reward: level?.price > DEFAULT_REWARD ? DEFAULT_REWARD : 0, ...(level?.roadmapGoal || {}) });

/** Kiểm tra dữ liệu quản trị gửi lên. Trả về { goal } hoặc { error }. */
function cleanGoal(body) {
  const goal = { on: body.on !== false, videoRequired: body.videoRequired === true };
  for (const [key, [min, max]] of Object.entries(RANGES)) {
    const n = Number(body[key]);
    if (body[key] === '' || body[key] === null || !Number.isInteger(n) || n < min || n > max) return { error: `Có ô chưa đúng: nhập số nguyên từ ${min} đến ${max}.`, field: key };
    goal[key] = n;
  }
  if (goal.minMonths >= goal.maxMonths) return { error: 'Thời gian sớm nhất phải ít hơn muộn nhất.', field: 'minMonths' };
  if (goal.examPass > goal.examCount) return { error: 'Số đề phải đạt không được nhiều hơn số đề phải làm.', field: 'examPass' };
  return { goal };
}

const DAY = 86400000;
const plusDays = (key, n) => new Date(Date.parse(key) + n * DAY).toISOString().slice(0, 10);
const mondayOf = (key) => plusDays(key, -((new Date(`${key}T00:00:00Z`).getUTCDay() + 6) % 7));
/** Cộng tháng, giữ nguyên ngày; tháng đích ngắn hơn thì lấy ngày cuối tháng (31/1 + 1 tháng = 28/2). */
function plusMonths(key, n) {
  const [y, m, d] = key.split('-').map(Number);
  const last = new Date(Date.UTC(y, m + n, 0)).getUTCDate();
  return new Date(Date.UTC(y, m - 1 + n, Math.min(d, last))).toISOString().slice(0, 10);
}
const vnDate = (key) => key.split('-').reverse().join('/');

/** Số cấp HSK của khoá theo tên ("HSK 3", "HSK1 2.0"); khoá trẻ em / giao tiếp không có phần luyện đề. */
const hskNumber = (level) => (String(level.name || '').match(/^\s*HSK\s*([1-6])/i) || [])[1] || null;

const hasContent = (e) => (e.kind === 'html' ? !!e.fileKey : (e.sections || []).some((s) => (s.questions || []).length));
/** Đề đang mở của từng phòng: Map 'hsk-1' -> [exam]. */
function examsByLevel(exams) {
  const map = new Map();
  exams.filter((e) => e.published === true && e.reviewOnly !== true && hasContent(e)).forEach((e) => {
    const id = levelOf(e)?.id;
    if (id) map.set(id, [...(map.get(id) || []), e]);
  });
  return map;
}

/**
 * Điểm (thang 100) của LẦN LÀM ĐẦU TIÊN mỗi đề: Map examId -> điểm.
 * Đề dạng câu hỏi lấy từ lượt thi (giáo viên chấm nói / viết xong thì điểm đổi theo), đề HTML lấy từ kết quả đã lưu.
 */
function firstScores(attempts, results) {
  const all = [
    ...attempts.filter((a) => a.status === 'done').map((a) => ({ id: a.examId, at: a.submittedAt || a.createdAt, score: a.score, max: a.max })),
    ...results.filter((r) => r.source === 'mock' && !r.attemptId && r.score !== null && r.max > 0).map((r) => ({ id: r.testId, at: r.createdAt, score: r.score, max: r.max }))
  ].sort((a, b) => String(a.at).localeCompare(String(b.at)));
  const map = new Map();
  all.forEach((x) => { if (!map.has(x.id)) map.set(x.id, x.max > 0 ? Math.round((x.score / x.max) * 100) : 0); });
  return map;
}

/**
 * Tình trạng từng điều kiện: met = đạt, ontrack = đang theo kịp (chỉ chốt được khi học xong), doing = đang làm,
 * missed = không còn đạt được.
 * startDay: ngày học đầu tiên trong khoá (null = chưa học); finishDay: ngày xong bài cuối (null = chưa xong).
 * rewarded: đã mua khoá và công tắc thưởng đang bật.
 * sessionDays: các ngày học đủ thời lượng tính là 1 buổi trong khoá này.
 */
function evaluate({ level, course, startDay, finishDay, sessionDays, examMap, scores, today, award, rewarded }) {
  const goal = goalOf(level);
  if (!goal.on) return null;
  const items = [];
  const add = (key, label, need, now, status, ratio) => items.push({ key, label, need, now, status, percent: status === 'met' ? 100 : Math.max(0, Math.min(100, Math.round((ratio || 0) * 100))) });
  const left = course.total - course.done;

  const deadline = startDay && plusMonths(startDay, goal.maxMonths);
  const earliest = startDay && plusMonths(startDay, goal.minMonths);
  const timeNeed = goal.minMonths ? `Học xong trong ${goal.minMonths} đến ${goal.maxMonths} tháng` : `Học xong trong ${goal.maxMonths} tháng`;
  if (!startDay) add('time', 'Thời gian', timeNeed, 'Tính từ ngày bạn học bài đầu tiên', 'doing', 0);
  else if ((finishDay || today) > deadline) add('time', 'Thời gian', timeNeed, `Đã quá hạn ${vnDate(deadline)}`, 'missed', 1);
  else if (finishDay) {
    if (today >= earliest) add('time', 'Thời gian', timeNeed, `Học xong ngày ${vnDate(finishDay)}`, 'met', 1);
    else add('time', 'Thời gian', timeNeed, `Đã học xong bài, tính đạt từ ngày ${vnDate(earliest)}`, 'ontrack', 0.95);
  } else {
    const daysLeft = Math.round((Date.parse(deadline) - Date.parse(today)) / DAY);
    const pace = Math.max(1, Math.ceil(left / Math.max(1, daysLeft / 7)));
    add('time', 'Thời gian', timeNeed, `Hạn ${vnDate(deadline)}, còn ${daysLeft} ngày. Học khoảng ${pace} bài mỗi tuần là kịp`, 'ontrack', course.done / course.total);
  }

  // Không tính tuần đầu và tuần cuối (tuần đang học, hoặc tuần học xong) vì có thể không trọn tuần.
  let full = 0;
  let missed = 0;
  if (startDay) {
    const days = new Set(sessionDays);
    const last = mondayOf(finishDay || today);
    for (let w = plusDays(mondayOf(startDay), 7); w < last; w = plusDays(w, 7)) {
      const n = [0, 1, 2, 3, 4, 5, 6].filter((i) => days.has(plusDays(w, i))).length;
      if (n >= goal.weekSessions) full += 1; else missed += 1;
    }
  }
  const weekNow = full + missed ? `${full}/${full + missed} tuần học đủ buổi` : 'Bắt đầu tính từ tuần học thứ hai';
  add('week', 'Chuyên cần', `Ít nhất ${goal.weekSessions} buổi mỗi tuần${goal.missWeeks ? `, được thiếu tối đa ${goal.missWeeks} tuần` : ''}`,
    missed ? `${weekNow}, thiếu ${missed} tuần` : weekNow,
    missed > goal.missWeeks ? 'missed' : finishDay ? 'met' : full ? 'ontrack' : 'doing', full + missed ? full / (full + missed) : 0);

  if (goal.cupPercent > 0) {
    const need = Math.ceil((course.maxCups * goal.cupPercent) / 100);
    add('cups', 'Số cúp', `Đạt ít nhất ${need} cúp (${goal.cupPercent}% tổng số cúp)`, `Đang có ${course.cups} cúp`, course.cups >= need ? 'met' : 'doing', course.cups / need);
  }

  const number = hskNumber(level);
  if (number && goal.examCount > 0) {
    [['hsk', 'Luyện đề HSK'], ['hskk', 'Luyện nói HSKK']].forEach(([room, label]) => {
      const list = examMap.get(`${room}-${number}`) || [];
      if (!list.length) return; // web chưa có đề cấp này thì chưa đòi
      const count = Math.min(goal.examCount, list.length);
      const pass = goal.examPass ? Math.max(1, Math.round((count * goal.examPass) / goal.examCount)) : 0;
      const mine = list.filter((e) => scores.has(e.id));
      const good = mine.filter((e) => scores.get(e.id) >= goal.examScore).length;
      const status = mine.length >= count && good >= pass ? 'met' : good + (list.length - mine.length) < pass ? 'missed' : 'doing';
      add(room, label, `Làm ${count} đề, có ${pass} đề từ ${goal.examScore} điểm. Chỉ tính lần làm đầu tiên`,
        `Đã làm ${Math.min(mine.length, count)}/${count} đề, ${good} đề từ ${goal.examScore} điểm`, status, (Math.min(mine.length, count) + Math.min(good, pass)) / (count + pass));
      items[items.length - 1].href = `/phong-thi/cap/${room}-${number}`;
    });
  }

  add('lessons', 'Hoàn thành bài học', 'Học xong 100% bài trong khoá', `Đã xong ${course.done}/${course.total} bài`, left === 0 ? 'met' : 'doing', course.done / course.total);

  const met = items.filter((i) => i.status === 'met').length;
  return { items, met, total: items.length, complete: !!award || met === items.length, completeAt: award ? award.at : null, missed: items.some((i) => i.status === 'missed'), 
    reward: rewarded ? (award ? award.reward || 0 : goal.reward) : 0, givenAt: award?.givenAt || null };
}

module.exports = { DEFAULTS, goalOf, cleanGoal, hskNumber, examsByLevel, firstScores, evaluate };
