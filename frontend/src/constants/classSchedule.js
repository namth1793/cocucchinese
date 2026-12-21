/**
 * Lịch khai giảng TỰ SINH hằng tháng.
 *
 * Admin chỉ nhập 1 lần "lịch lặp" cho mỗi lớp (classPlans), ví dụ:
 *   HSK 1 · khai giảng ngày 1 và 15 hằng tháng · học T2-T4-T6 · 19h30-21h · 20 buổi
 * Web tự tạo các đợt khai giảng của tháng này + 2 tháng tới. Nếu ngày 1/15 không rơi vào ngày học
 * thì lớp khai giảng vào buổi học đầu tiên ngay sau đó (VD lớp T2-4-6, ngày 1 là Chủ nhật -> khai giảng T2 ngày 2).
 * Đợt nào cần lùi ngày / huỷ / ghi "còn 3 chỗ" thì sửa riêng đợt đó (classChanges), các đợt khác giữ nguyên.
 */

export const CLASS_GROUPS = [
  { value: 'hsk', label: 'Luyện thi HSK', hanzi: 'HSK' },
  { value: 'giaotiep', label: 'Tiếng Trung giao tiếp', hanzi: '会话' },
  { value: 'treem', label: 'Tiếng Trung trẻ em', hanzi: '少儿' }
];

export const SHIFTS = [
  { value: 'sang', label: 'Ca sáng', hint: 'trước 12h' },
  { value: 'chieu', label: 'Ca chiều', hint: '12h - 18h' },
  { value: 'toi', label: 'Ca tối', hint: 'từ 18h' }
];

// Ngày học trong tuần: 2..7 = Thứ 2..Thứ 7, 8 = Chủ nhật.
export const DAY_OPTIONS = [
  { value: '2,4,6', label: 'T2 - T4 - T6' },
  { value: '3,5,7', label: 'T3 - T5 - T7' },
  { value: '3,5,8', label: 'T3 - T5 - CN' },
  { value: '2,4', label: 'T2 - T4' },
  { value: '3,5', label: 'T3 - T5' },
  { value: '7,8', label: 'T7 - CN' },
  { value: '7', label: 'Thứ 7' },
  { value: '8', label: 'Chủ nhật' },
  { value: '2,3,4,5,6', label: 'T2 đến T6' }
];

const pad = (n) => String(n).padStart(2, '0');
const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const today = () => iso(new Date());

export function parseDays(s) {
  return String(s || '').split(/[^\d]+/).map(Number).filter((n) => n >= 2 && n <= 8);
}

/** "2,4,6" -> "T2-4-6"; "7,8" -> "T7-CN". */
export function daysLabel(s) {
  const days = parseDays(s);
  if (!days.length) return '';
  return `T${days.map((d) => (d === 8 ? 'CN' : d)).join('-')}`.replace(/^TCN/, 'CN');
}

/** Ca học theo giờ bắt đầu: "19h30-21h" -> tối, "9h-10h30" -> sáng. */
export function shiftOf(time) {
  const m = String(time || '').match(/(\d{1,2})\s*[h:]/i) || String(time || '').match(/(\d{1,2})/);
  const h = m ? Number(m[1]) : 19;
  if (h < 12) return 'sang';
  if (h < 18) return 'chieu';
  return 'toi';
}

/** Nhóm lớp đoán theo tên khoá, dùng cho các lớp nhập tay kiểu cũ (không có ô "Nhóm"). */
export function guessGroup(name) {
  const s = String(name || '').toLowerCase();
  if (/yct|trẻ em|thiếu nhi|kid/.test(s)) return 'treem';
  if (/giao tiếp|301|hội thoại/.test(s)) return 'giaotiep';
  return 'hsk';
}

const jsDay = (d) => (d.getDay() === 0 ? 8 : d.getDay() + 1); // Thứ 2 = 2 ... Chủ nhật = 8

/** Các đợt khai giảng của 1 lịch lặp trong `months` tháng (tính từ tháng này), chưa áp sửa riêng. */
function datesOfPlan(plan, months) {
  const days = parseDays(plan.days);
  const monthDays = String(plan.monthDays || '').split(/[^\d]+/).map(Number).filter((n) => n >= 1 && n <= 31);
  if (!monthDays.length) return [];
  const now = new Date();
  const out = [];
  for (let m = 0; m < months; m++) {
    const y = now.getFullYear();
    const mo = now.getMonth() + m;
    monthDays.forEach((md, idx) => {
      const last = new Date(y, mo + 1, 0).getDate();
      const base = new Date(y, mo, Math.min(md, last));
      const start = new Date(base);
      if (days.length) for (let i = 0; i < 7 && !days.includes(jsDay(start)); i++) start.setDate(start.getDate() + 1);
      out.push({ base: iso(base), startDate: iso(start), letter: String.fromCharCode(65 + idx), ym: `${String(base.getFullYear()).slice(2)}${pad(base.getMonth() + 1)}` });
    });
  }
  return out;
}

/** Khoá duy nhất của 1 đợt (để sửa riêng đợt đó): mã lớp + ngày gốc. */
export const runKey = (plan, base) => `${plan.code || plan.course}|${base}`;

/**
 * Mọi lớp sắp khai giảng: lớp tự sinh từ lịch lặp + lớp nhập tay kiểu cũ (content.schedule).
 * Mỗi lớp: { key, code, group, shift, course, courseId, startDate, time, hours, days, sessions, mode, seats, note, auto }.
 * includePast / includeCancelled dùng cho màn hình admin.
 */
export function buildClasses(content, { months = 3, includePast = false, includeCancelled = false } = {}) {
  const t = today();
  const changes = new Map((content?.classChanges || []).map((c) => [c.key, c]));
  const list = [];
  (content?.classPlans || []).forEach((plan) => {
    if (!plan || plan.paused === 'yes' || !(plan.course || plan.courseId)) return;
    datesOfPlan(plan, months).forEach((run) => {
      const key = runKey(plan, run.base);
      const ch = changes.get(key) || {};
      const cancelled = ch.action === 'cancel';
      if (cancelled && !includeCancelled) return;
      const startDate = ch.action === 'move' && ch.date ? ch.date : run.startDate;
      if (!includePast && startDate < t) return;
      list.push({
        key, auto: true, cancelled, moved: ch.action === 'move' && !!ch.date, base: run.base,
        code: `${plan.code || 'LOP'}-${run.ym}${run.letter}`,
        group: plan.group || guessGroup(plan.course), shift: shiftOf(plan.hours),
        course: plan.course, courseId: plan.courseId, startDate,
        hours: plan.hours, days: daysLabel(plan.days), sessions: plan.sessions,
        time: [daysLabel(plan.days), plan.hours].filter(Boolean).join(' · '),
        mode: plan.mode, seats: ch.seats || plan.seats, note: ch.note || plan.note
      });
    });
  });
  (content?.schedule || []).forEach((x, i) => {
    if (!x || !(x.course || x.courseId)) return;
    if (!includePast && x.startDate && x.startDate < t) return;
    list.push({
      key: `manual-${i}`, auto: false, code: '', group: guessGroup(x.course), shift: shiftOf(x.time),
      course: x.course, courseId: x.courseId, startDate: x.startDate, hours: x.time, days: '', sessions: '',
      time: x.time, mode: x.mode, seats: x.seats, note: x.note
    });
  });
  return list.sort((a, b) => (a.startDate || '9999').localeCompare(b.startDate || '9999') || String(a.hours).localeCompare(String(b.hours)));
}

export const fmtDate = (s) => (s ? new Date(`${s}T00:00:00`).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' }) : 'Liên hệ');
export const weekdayOf = (s) => (s ? ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'][new Date(`${s}T00:00:00`).getDay()] : '');
