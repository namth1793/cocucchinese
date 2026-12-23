/**
 * "Lớp đang cần gia sư": đổi đơn tìm gia sư thành thẻ công khai, không có thông tin của học viên.
 *
 * Khách gõ tự do nên có thể ghi cả số nhà, tên, số điện thoại. Vì vậy web chỉ đưa ra những gì nhận ra chắc chắn:
 * tên quận / phường có trong danh sách, chữ chỉ thứ và giờ, trình độ và tên lớp có sẵn. Phần không nhận ra bị bỏ,
 * quản trị tự sửa ở Quản trị > Gia sư > Lớp cần giao (lưu trong listing của đơn).
 */
const crypto = require('crypto');
const PLACES = require('../data/hanoiPlaces');
const { SLOTS } = require('./tutorMatch');

// Khớp LEVELS ở frontend/src/constants/tutoring.js.
const LEVELS = ['Mới bắt đầu', 'HSK 1', 'HSK 2', 'HSK 3', 'HSK 4', 'HSK 5', 'HSK 6', 'Đã học, chưa rõ cấp'];
const FIELDS = { subject: 80, area: 120, schedule: 160, level: 80 };

const lower = (s) => String(s || '').normalize('NFC').toLowerCase();
const plain = (s) => lower(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
// Dấu câu thành " | " để không ghép nhầm chữ của 2 vế ("Xuân Thuỷ, phường..." không phải "Thuỵ Phương").
const words = (s) => ` ${s.replace(/[^\p{L}\p{N}\s]+/gu, ' | ').replace(/\s+/g, ' ').trim()} `;
/** Đưa dấu thanh ra cuối chữ để "Hoà" và "Hòa" là một. */
const accented = (s) => lower(s).replace(/\p{L}+/gu, (w) => {
  const d = w.normalize('NFD');
  const tone = d.match(/[\u0300\u0301\u0303\u0309\u0323]/);
  return tone ? `${d.replace(/[\u0300\u0301\u0303\u0309\u0323]/g, '').normalize('NFC')}${'12345'['\u0300\u0301\u0303\u0309\u0323'.indexOf(tone[0])]}` : w;
});

// Tên dài so trước ("Dịch Vọng Hậu" trước "Dịch Vọng").
const PLACE_KEYS = PLACES.map((name) => ({ name, accented: words(accented(name)), plain: words(plain(name)) }))
  .sort((a, b) => b.name.length - a.name.length);

/** "Số 5 ngõ 12 Xuân Thuỷ, phường Nghĩa Đô, Cầu Giấy" -> "Nghĩa Đô, Cầu Giấy". Không nhận ra -> "". */
function safeArea(text) {
  // Khách gõ có dấu thì phải khớp cả dấu; gõ không dấu thì bỏ qua tên 1 chữ ("lang" chưa chắc là Láng).
  const noAccent = lower(text) === plain(text);
  let left = noAccent ? words(plain(text)) : words(accented(text));
  const found = [];
  for (const place of PLACE_KEYS) {
    if (noAccent && !place.name.includes(' ')) continue;
    const key = noAccent ? place.plain : place.accented;
    const at = left.indexOf(key);
    if (at < 0) continue;
    found.push({ name: place.name, at });
    left = `${left.slice(0, at)} ${'#'.repeat(key.length - 2)} ${left.slice(at + key.length)}`;
  }
  return found.sort((a, b) => a.at - b.at).slice(0, 2).map((x) => x.name).join(', ');
}

const TIME_WORDS = new Set(`thứ hai ba tư năm sáu bảy bẩy chủ nhật cn t2 t3 t4 t5 t6 t7 sáng trưa chiều tối buổi ngày tuần cuối đầu giờ
  từ đến tới và hoặc hay các cả mọi mỗi hàng trong sau trước khoảng tầm lúc rảnh học thử linh hoạt được h tiếng phút rưỡi
  thu chu nhat sang trua chieu toi buoi ngay tuan cuoi gio den va hoac cac trong sau truoc ranh hoc`.split(/\s+/));

/** Chỉ giữ lịch khi mọi chữ đều là chữ chỉ thời gian và không có dãy số dài (số điện thoại). */
function safeSchedule(text) {
  const raw = String(text || '').normalize('NFC').trim();
  if (!raw || /\d(?:[\s.()+-]*\d){7,}/.test(raw)) return '';
  const tokens = lower(raw).match(/[\p{L}\p{N}]+/gu) || [];
  const ok = tokens.length > 0 && tokens.every((w) => TIME_WORDS.has(w) || /^\d{1,2}(h(\d{2})?|g(\d{2})?)?$/.test(w));
  return ok ? raw : '';
}

const PART = { s: 'Sáng', c: 'Chiều', t: 'Tối' };
const DAY = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
/** ["1-t", "3-t", "0-s"] -> "Sáng CN; Tối T2, T4". */
function slotsText(slots) {
  const mine = SLOTS.filter((x) => Array.isArray(slots) && slots.includes(x));
  return Object.keys(PART).map((p) => {
    const days = mine.filter((x) => x.endsWith(p)).map((x) => Number(x[0])).sort((a, b) => (a || 7) - (b || 7));
    return days.length === 7 ? `${PART[p]} mọi ngày` : days.length ? `${PART[p]} ${days.map((d) => DAY[d]).join(', ')}` : '';
  }).filter(Boolean).join('; ');
}

const trialText = (iso) => `Học thử ${new Intl.DateTimeFormat('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', weekday: 'long', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).format(new Date(iso))}`;

/** Lớp còn thiếu gia sư. Đơn tự động chỉ tính khi khách đã trả tiền mà web không còn ai để mời. */
const isOpen = (r) => (r.auto
  ? r.stage === 'awaiting_tutor' && !r.offer
  : ['new', 'contacted'].includes(r.status) && !r.tutorId);

/** Mã lớp để gia sư nhắn trung tâm. Không dùng id hay mã thanh toán của đơn. */
const codeOf = (r) => `L${crypto.createHash('sha256').update(String(r.id)).digest('hex').slice(0, 5).toUpperCase()}`;

/** Phần web tự điền. subjects: tên các lớp trung tâm có. */
function autoFields(r, subjects) {
  const area = safeArea(r.area);
  return {
    subject: subjects.includes(r.subject) ? r.subject : 'Tiếng Trung',
    area: r.mode === 'hanoi' ? (area ? `${area}, Hà Nội` : 'Hà Nội') : 'Online',
    schedule: r.auto ? trialText(r.trialAt) : safeSchedule(r.schedule),
    level: LEVELS.includes(r.level) ? r.level : ''
  };
}

/** Thẻ công khai: chỉ gồm các trường dưới đây, không bao giờ trải cả đơn ra. */
function publicClass(r, subjects) {
  const auto = autoFields(r, subjects);
  const own = r.listing || {};
  const card = { code: codeOf(r), mode: r.mode };
  for (const k of Object.keys(FIELDS)) card[k] = own[k] || auto[k];
  return card;
}

/** Phần quản trị sửa. Ô để trống hoặc giống phần web tự điền thì không lưu, để đơn thay đổi thì thẻ đổi theo. */
function listingPatch(r, input, subjects) {
  const auto = autoFields(r, subjects);
  const next = { ...(r.listing || {}) };
  for (const [k, max] of Object.entries(FIELDS)) {
    if (typeof input[k] !== 'string') continue;
    const v = input[k].trim().slice(0, max);
    next[k] = v === auto[k] ? '' : v;
  }
  if (typeof input.hidden === 'boolean') next.hidden = input.hidden;
  return next;
}

module.exports = { LEVELS, isOpen, publicClass, listingPatch, slotsText, safeArea, safeSchedule };
