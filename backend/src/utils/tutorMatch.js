/**
 * Ghép gia sư tự động: tìm giá 1 buổi trong bảng học phí và chọn gia sư hợp nhất.
 * Lịch rảnh của gia sư: danh sách "<thứ>-<buổi>", thứ 0 = chủ nhật ... 6 = thứ bảy, buổi s/c/t (sáng, chiều, tối).
 */
const VN_OFFSET_MS = 7 * 3600e3;
const SLOTS = [0, 1, 2, 3, 4, 5, 6].flatMap((d) => ['s', 'c', 't'].map((p) => `${d}-${p}`));

const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd')
  .replace(/[^a-z0-9,;/\n]+/g, ' ').trim();

const TOPICS = [
  ['kids', /\b(tre em|yct|be)\b/], ['hskk', /\bhskk\b/], ['hsk', /\bhsk\b/], ['business', /\bthuong mai\b/],
  ['talk', /\bgiao tiep\b/], ['basic', /\bco ban\b/], ['advanced', /\bnang cao\b/]
];
const topicsOf = (text) => { const t = norm(text); return TOPICS.filter(([, re]) => re.test(t)).map(([k]) => k); };

/** Dòng học phí của lớp: đúng tên trước, không có thì theo chủ đề ("Tiếng Trung HSK" -> "Luyện thi HSK"). */
function priceRow(rows, subject) {
  const exact = rows.find((r) => norm(r.label) === norm(subject));
  if (exact) return exact;
  const [topic] = topicsOf(subject);
  return topic ? rows.find((r) => topicsOf(r.label).includes(topic)) || null : null;
}

/** "150.000 – 200.000" -> [150000, 200000]; "250k" -> [250000, 250000]; không đọc được -> null. */
function parseRange(text) {
  const nums = (String(text || '').match(/\d[\d.,]*\s*k?/gi) || [])
    .map((x) => parseInt(x.replace(/\D/g, ''), 10) * (/k/i.test(x) ? 1000 : 1));
  if (!nums.length || nums.length > 2 || nums.some((n) => n < 20000 || n > 5000000)) return null;
  return [Math.min(...nums), Math.max(...nums)];
}

/** Giá 1 buổi của gia sư: giá riêng nếu có (luôn nằm trong khung bảng học phí), chưa đặt thì lấy mức thấp nhất. */
function priceFor(tutor, rows, subject) {
  const row = priceRow(rows, subject);
  const range = row && parseRange(row[tutor.kind === 'teacher' ? 'teacher' : 'student']);
  if (!range) return 0;
  return Math.min(range[1], Math.max(range[0], Number(tutor.price) || range[0]));
}

function slotOf(iso) {
  const d = new Date(new Date(iso).getTime() + VN_OFFSET_MS);
  const h = d.getUTCHours();
  return `${d.getUTCDay()}-${h < 12 ? 's' : h < 18 ? 'c' : 't'}`;
}

const nearArea = (tutorArea, area) => {
  const wanted = ` ${norm(area).replace(/[,;/\n]/g, ' ').replace(/\s+/g, ' ')} `;
  return norm(tutorArea).split(/[,;/\n]/).map((x) => x.replace(/\b(quan|phuong|huyen|xa|khu vuc|ha noi)\b/g, '').trim())
    .some((x) => x.length > 2 && wanted.includes(` ${x} `));
};

/**
 * Xếp hạng gia sư nhận được lớp. want = { subject, mode, area, kind, trialAt, tutorId }.
 * isBusy(tutorId): đã có buổi thử trùng giờ. Trả về [{ tutor, price, near, free }], hợp nhất đứng trước.
 */
function rankTutors(tutors, rows, want, isBusy) {
  const need = topicsOf(want.subject);
  const slot = slotOf(want.trialAt);
  return tutors.map((tutor) => {
    // Không có email thì không báo nhận lớp được, để trung tâm ghép tay.
    if (tutor.status !== 'approved' || tutor.paused || !tutor.email) return null;
    if (!(tutor.modes || []).includes(want.mode)) return null;
    if (want.kind && want.kind !== 'any' && tutor.kind !== want.kind) return null;
    const teaches = topicsOf(tutor.subjects);
    if (need.length && teaches.length && !need.includes('advanced') && !need.some((t) => teaches.includes(t))) return null;
    const slots = tutor.availability || [];
    if (slots.length && !slots.includes(slot)) return null;
    if (isBusy(tutor.id)) return null;
    const price = priceFor(tutor, rows, want.subject);
    if (!price) return null;
    const near = want.mode === 'hanoi' && nearArea(tutor.area, want.area);
    const score = (tutor.id === want.tutorId ? 100 : 0) + (near ? 8 : 0) + (slots.length ? 4 : 0)
      + (need.some((t) => teaches.includes(t)) ? 3 : 0) + (tutor.photoUrl ? 1 : 0);
    return { tutor, price, near, free: slots.length > 0, score };
  }).filter(Boolean).sort((a, b) => b.score - a.score);
}

module.exports = { SLOTS, VN_OFFSET_MS, rankTutors, priceFor, parseRange, priceRow };
