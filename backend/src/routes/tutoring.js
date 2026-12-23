const express = require('express');
const rateLimit = require('express-rate-limit');
const db = require('../db');
const storage = require('../storage');
const { requireAuth, requireRole, requirePerm } = require('../middleware/auth');
const { mediaUpload } = require('../middleware/upload');
const asyncHandler = require('../utils/asyncHandler');
const openClass = require('../utils/openClass');
const { clean, T, obj, list } = require('./homepage').content;
// Bản sao ở frontend/src/constants/tutoringDefaults.json (trang vẫn hiện khi máy chủ lỗi) - sửa thì sửa cả hai.
const DEFAULTS = require('../data/tutoringDefaults.json');
const booking = require('../services/tutorBooking');
const { SLOTS } = require('../utils/tutorMatch');
const { announce } = require('../services/leads');

const router = express.Router();

/**
 * Mục Gia sư tiếng Trung (/gia-su-tieng-trung):
 *  - Khách gửi đơn tìm gia sư (tutorRequests) hoặc đăng ký làm gia sư (tutors, chờ duyệt).
 *  - Người có quyền "consultations" xem đơn và ghép lớp; duyệt / sửa hồ sơ gia sư và sửa học phí chỉ quản trị chính.
 *  - Đặt lịch, thanh toán, nhận lớp tự động: services/tutorBooking.js (chỉ chạy khi đã cài SePay và gửi mail).
 *  - Đơn chưa có gia sư tự hiện ở "Lớp đang cần gia sư", đã bỏ thông tin học viên: utils/openClass.js.
 *  - Số điện thoại, email, ghi chú của gia sư không bao giờ có trong API công khai.
 */
const PHONE_RE = /^\+?[0-9 .-]{8,20}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MODES = ['hanoi', 'online'];
const KINDS = ['student', 'teacher'];
const REQUEST_STATUSES = ['new', 'contacted', 'matched', 'closed'];
const TUTOR_STATUSES = ['pending', 'approved', 'hidden'];

const strings = (max, len) => ({ t: 'strings', max, len });
const SCHEMA = obj({
  hero: obj({ title: T(80), highlight: T(80), desc: T(300), perks: strings(4, 40) }),
  promo: obj({ enabled: T(5), title: T(120), items: strings(6, 150), deadline: T(80), buttonLabel: T(40) }),
  programs: list(6, obj({ title: T(80), desc: T(300), items: strings(6, 120), buttonLabel: T(40) })),
  pricing: obj({
    title: T(100), unit: T(40), note: T(400),
    rows: list(20, obj({ label: T(80), student: T(60), teacher: T(60) }))
  }),
  roadmap: obj({ title: T(100), note: T(300), steps: list(9, obj({ level: T(20), name: T(40), desc: T(200), sessions: T(40) })) }),
  standards: obj({ title: T(100), items: strings(10, 200) }),
  steps: obj({ title: T(100), items: list(5, obj({ title: T(60), desc: T(250) })) }),
  faq: list(12, obj({ q: T(200), a: T(1000) }))
});

const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const pick = (v, allowed, fallback) => (allowed.includes(v) ? v : fallback);
const modesOf = (v) => MODES.filter((m) => Array.isArray(v) && v.includes(m));

const slotsOf = (v) => SLOTS.filter((x) => Array.isArray(v) && v.includes(x));
/** Học phí 1 buổi riêng của gia sư, 0 = theo mức thấp nhất trong bảng học phí. */
const priceOf = (v) => { const n = Math.round(Number(v)); return n >= 20000 && n <= 5000000 ? n : 0; };

async function loadContent() {
  const doc = await db.find('settings', 'tutoring');
  return clean(SCHEMA, (doc && doc.value) || {}, DEFAULTS);
}

/** Tên lớp khách chọn được trên trang (bảng học phí + các nhóm lớp). */
const subjectsOf = (content) => [...content.pricing.rows.map((x) => x.label), ...content.programs.map((x) => x.title)];
const newest = (items) => [...items].sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));

/** Các trường hồ sơ gia sư nhập được (từ form đăng ký hoặc trang quản trị). */
function tutorFields(b) {
  return {
    name: str(b.name, 100),
    phone: str(b.phone, 20),
    email: str(b.email, 120).toLowerCase(),
    kind: pick(b.kind, KINDS, 'student'),
    level: str(b.level, 120),
    school: str(b.school, 150),
    experience: str(b.experience, 150),
    subjects: str(b.subjects, 200),
    modes: modesOf(b.modes),
    area: str(b.area, 150),
    availability: slotsOf(b.availability),
    bio: str(b.bio, 800)
  };
}

function contactError(f) {
  if (!f.name) return 'Vui lòng nhập họ tên';
  if (!PHONE_RE.test(f.phone)) return 'Số điện thoại không hợp lệ';
  if (f.email && !EMAIL_RE.test(f.email)) return 'Email không hợp lệ';
  return '';
}

const publicTutor = (t) => ({
  id: t.id, name: t.name, kind: t.kind, level: t.level, school: t.school, experience: t.experience,
  subjects: t.subjects, modes: t.modes || [], area: t.area, bio: t.bio, photoUrl: t.photoUrl || ''
});

/** Nhận dạng ảnh theo nội dung file, không tin đuôi file / Content-Type của người gửi. */
function imageType(buf) {
  if (buf.length > 12) {
    if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return { ext: 'jpg', mime: 'image/jpeg' };
    if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return { ext: 'png', mime: 'image/png' };
    if (buf.toString('latin1', 0, 4) === 'RIFF' && buf.toString('latin1', 8, 12) === 'WEBP') return { ext: 'webp', mime: 'image/webp' };
  }
  return null;
}

const MAX_PHOTO = 5 * 1024 * 1024;
function photoError(file) {
  if (file.size > MAX_PHOTO) return 'Ảnh quá lớn, vui lòng chọn ảnh dưới 5MB';
  if (!imageType(file.buffer)) return 'Chỉ nhận ảnh JPG, PNG hoặc WEBP';
  return '';
}
async function savePhoto(file) {
  const type = imageType(file.buffer);
  return (await storage.saveCover(file.buffer, `gia-su.${type.ext}`, type.mime)).url;
}

// ---------- Công khai ----------
router.get('/', asyncHandler(async (req, res) => {
  const tutors = await db.findWhere('tutors', (t) => t.status === 'approved');
  const content = await loadContent();
  const open = await db.findWhere('tutorRequests', (r) => openClass.isOpen(r) && !(r.listing && r.listing.hidden));
  res.json({
    content,
    classes: newest(open).slice(0, 60).map((r) => openClass.publicClass(r, subjectsOf(content))),
    auto: await booking.isOn(),
    tutors: [...tutors].sort((a, b) => String(b.approvedAt || '').localeCompare(String(a.approvedAt || ''))).map(publicTutor)
  });
}));

const tooMany = { error: 'Bạn gửi quá nhiều lần, vui lòng thử lại sau ít phút.' };
const submitLimit = rateLimit({ windowMs: 15 * 60 * 1000, max: 8, message: tooMany });

/** Lỗi nghiệp vụ của tutorBooking trả đúng mã + lời nhắn, lỗi khác để server.js xử lý. */
const bookingRoute = (fn) => asyncHandler(async (req, res) => {
  try { await fn(req, res); } catch (e) {
    if (!(e instanceof booking.BookingError)) throw e;
    res.status(e.status).json({ error: e.message });
  }
});

function requestFields(b) {
  return {
    name: str(b.name, 100),
    phone: str(b.phone, 20),
    email: str(b.email, 120).toLowerCase(),
    learner: str(b.learner, 100),
    subject: str(b.subject, 80),
    mode: pick(b.mode, MODES, 'online'),
    area: str(b.area, 150),
    tutorKind: pick(b.tutorKind, KINDS, 'any'),
    level: pick(b.level, openClass.LEVELS, ''),
    schedule: [str(b.schedule, 100), openClass.slotsText(b.slots)].filter(Boolean).join('; '),
    message: str(b.message, 1000)
  };
}

router.post('/requests', submitLimit, asyncHandler(async (req, res) => {
  const b = req.body || {};
  const f = requestFields(b);
  const error = contactError(f);
  if (error) return res.status(400).json({ error });
  const wanted = typeof b.tutorId === 'string' ? await db.find('tutors', b.tutorId) : null;
  const item = await db.insert('tutorRequests', {
    ...f,
    wantedTutorId: wanted && wanted.status === 'approved' ? wanted.id : '',
    tutorId: '',
    status: 'new',
    note: ''
  });
  announce('tutoring', item);
  res.status(201).json({ id: item.id });
}));

// ---------- Tự động chốt đơn: khách ----------
const lookupLimit = rateLimit({ windowMs: 15 * 60 * 1000, max: 60, message: tooMany });

/** Gợi ý tối đa 3 gia sư hợp nhất. order = mã xem đơn khi khách đang đổi gia sư. */
router.post('/match', lookupLimit, bookingRoute(async (req, res) => {
  if (!(await booking.isOn())) return res.json({ tutors: [] });
  const b = req.body || {};
  const old = b.order ? await booking.byToken(b.order) : null;
  const f = old ? { ...old, tutorKind: 'any' } : requestFields(b);
  const trialAt = booking.checkTrialAt(b.trialAt);
  const skip = old ? [...(old.tried || []), old.tutorId] : [];
  const found = (await booking.match({ ...f, kind: f.tutorKind, trialAt, tutorId: str(b.tutorId, 60) }, old ? old.id : ''))
    .filter((x) => !skip.includes(x.tutor.id));
  res.json({ tutors: found.slice(0, 3).map((x) => ({ ...publicTutor(x.tutor), price: x.price, near: x.near, free: x.free })) });
}));

router.post('/bookings', submitLimit, bookingRoute(async (req, res) => {
  if (!(await booking.isOn())) return res.status(409).json({ error: 'Đặt lịch tự động đang tạm tắt, bạn tải lại trang rồi gửi đăng ký nhé' });
  const b = req.body || {};
  const f = requestFields(b);
  const error = contactError(f) || (f.mode === 'hanoi' && !f.area && 'Vui lòng nhập khu vực học');
  if (error) return res.status(400).json({ error });
  const item = await booking.book(f, str(b.tutorId, 60), b.trialAt);
  announce('tutoring', item);
  res.status(201).json({ token: item.token });
}));

const sendOrder = async (res, item) => res.json(await booking.customerView(item, publicTutor));
router.get('/bookings/:token', bookingRoute(async (req, res) => sendOrder(res, await booking.byToken(req.params.token))));
router.post('/bookings/:token/continue', lookupLimit, bookingRoute(async (req, res) => sendOrder(res, await booking.continueLessons(req.params.token, req.body?.perWeek))));
router.post('/bookings/:token/change', lookupLimit, bookingRoute(async (req, res) => sendOrder(res, await booking.changeTutor(req.params.token, str(req.body?.tutorId, 60), req.body?.trialAt))));

// ---------- Tự động chốt đơn: trang riêng của gia sư (đường dẫn bí mật gửi qua mail) ----------
const sendPortal = async (res, token) => res.json(await booking.tutorView(await booking.tutorByToken(token)));
router.get('/portal/:token', bookingRoute(async (req, res) => sendPortal(res, req.params.token)));
router.patch('/portal/:token', lookupLimit, bookingRoute(async (req, res) => {
  const tutor = await booking.tutorByToken(req.params.token);
  const patch = {};
  if (Array.isArray(req.body?.availability)) patch.availability = slotsOf(req.body.availability);
  if (typeof req.body?.paused === 'boolean') patch.paused = req.body.paused;
  await db.update('tutors', tutor.id, patch);
  await sendPortal(res, req.params.token);
}));
router.post('/portal/:token/classes/:id', lookupLimit, bookingRoute(async (req, res) => {
  await booking.answer(req.params.token, req.params.id, req.body?.accept === true);
  await sendPortal(res, req.params.token);
}));

// Form làm gia sư gửi multipart: "data" (JSON) + "photo" (không bắt buộc).
router.post('/applications', submitLimit, mediaUpload.single('photo'), asyncHandler(async (req, res) => {
  let b;
  try { b = JSON.parse(req.body?.data || '{}') || {}; } catch (e) { return res.status(400).json({ error: 'Dữ liệu không hợp lệ' }); }
  const f = tutorFields(b);
  const error = contactError(f)
    || (!f.email && (await booking.isOn()) && 'Vui lòng nhập email để nhận thông báo có lớp')
    || (!f.level && 'Vui lòng nhập trình độ tiếng Trung')
    || (!f.modes.length && 'Vui lòng chọn hình thức dạy')
    || (b.consent !== true && 'Bạn cần đồng ý để trung tâm lưu và hiển thị hồ sơ')
    || (req.file && photoError(req.file));
  if (error) return res.status(400).json({ error });
  const photoUrl = req.file ? await savePhoto(req.file) : '';
  const note = /^L[0-9A-F]{5}$/.test(b.classCode) ? `Muốn nhận lớp ${b.classCode}` : '';
  const item = await db.insert('tutors', { ...f, photoUrl, status: 'pending', note, source: 'web' });
  res.status(201).json({ id: item.id });
}));

// ---------- Quản trị ----------
// Mã trang nhận lớp là chìa khoá riêng của gia sư, chỉ lấy qua nút "Chép link nhận lớp".
const adminTutor = ({ portalToken, ...t }) => t;
const leads = [requireAuth, requirePerm('consultations')];
const mainAdmin = [requireAuth, requireRole('admin')];

/** Đơn cho trang quản trị, kèm thẻ đang hiện công khai (klass) nếu lớp chưa có gia sư. */
const adminRequest = (r, subjects) => ({ ...r, klass: openClass.isOpen(r) ? openClass.publicClass(r, subjects) : null });
const sendRequest = async (res, r) => res.json(adminRequest(r, subjectsOf(await loadContent())));

router.get('/requests', leads, asyncHandler(async (req, res) => {
  const subjects = subjectsOf(await loadContent());
  res.json(newest(await db.all('tutorRequests')).map((r) => adminRequest(r, subjects)));
}));

router.patch('/requests/:id', leads, asyncHandler(async (req, res) => {
  const b = req.body || {};
  const patch = {};
  const current = await db.find('tutorRequests', req.params.id);
  if (current && current.auto && (b.status !== undefined || b.tutorId !== undefined)) {
    return res.status(400).json({ error: 'Đơn tự động: dùng các nút riêng trên đơn để ghép gia sư hoặc đóng đơn' });
  }
  if (REQUEST_STATUSES.includes(b.status)) patch.status = b.status;
  if (typeof b.note === 'string') patch.note = b.note.slice(0, 1000);
  if (typeof b.tutorId === 'string') {
    if (b.tutorId && !(await db.find('tutors', b.tutorId))) return res.status(400).json({ error: 'Không tìm thấy gia sư' });
    patch.tutorId = b.tutorId;
  }
  if (current && b.listing && typeof b.listing === 'object') {
    patch.listing = openClass.listingPatch(current, b.listing, subjectsOf(await loadContent()));
  }
  const updated = await db.update('tutorRequests', req.params.id, patch);
  if (!updated) return res.status(404).json({ error: 'Không tìm thấy' });
  await sendRequest(res, updated);
}));

// Đơn tự động: xác nhận tiền chỉ quản trị chính, giống đơn mua khoá học.
router.post('/requests/:id/paid', mainAdmin, bookingRoute(async (req, res) => {
  const item = await booking.adminAction(req.params.id, 'paid');
  await db.logActivity(req.user.id, 'tutoring_paid', { requestId: item.id });
  await sendRequest(res, item);
}));
router.post('/requests/:id/action', leads, bookingRoute(async (req, res) => {
  const { action, tutorId } = req.body || {};
  if (!['resolve', 'cancel', 'assign'].includes(action)) return res.status(400).json({ error: 'Thao tác không hợp lệ' });
  await sendRequest(res, await booking.adminAction(req.params.id, action, tutorId));
}));

router.delete('/requests/:id', leads, asyncHandler(async (req, res) => {
  if (!(await db.remove('tutorRequests', req.params.id))) return res.status(404).json({ error: 'Không tìm thấy' });
  res.json({ ok: true });
}));

router.get('/tutors', leads, asyncHandler(async (req, res) => {
  res.json(newest(await db.all('tutors')).map(adminTutor));
}));

router.post('/tutors', mainAdmin, asyncHandler(async (req, res) => {
  const f = tutorFields(req.body || {});
  const error = contactError(f);
  if (error) return res.status(400).json({ error });
  const status = pick(req.body.status, TUTOR_STATUSES, 'pending');
  res.status(201).json(await db.insert('tutors', {
    ...f, price: priceOf(req.body.price), photoUrl: '', status, note: str(req.body.note, 1000), source: 'admin',
    ...(status === 'approved' ? { approvedAt: new Date().toISOString() } : {})
  }));
}));

router.patch('/tutors/:id', mainAdmin, asyncHandler(async (req, res) => {
  const current = await db.find('tutors', req.params.id);
  if (!current) return res.status(404).json({ error: 'Không tìm thấy' });
  const b = req.body || {};
  const f = tutorFields({ ...current, ...b });
  const error = contactError(f);
  if (error) return res.status(400).json({ error });
  const status = pick(b.status, TUTOR_STATUSES, current.status);
  const patch = { ...f, price: priceOf(b.price ?? current.price), status, note: str(b.note ?? current.note, 1000) };
  if (typeof b.paused === 'boolean') patch.paused = b.paused;
  if (b.photoUrl === '') patch.photoUrl = '';
  if (status === 'approved' && !current.approvedAt) patch.approvedAt = new Date().toISOString();
  res.json(adminTutor(await db.update('tutors', current.id, patch)));
}));

router.post('/tutors/:id/photo', mainAdmin, mediaUpload.single('file'), asyncHandler(async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Thiếu file ảnh' });
  const error = photoError(req.file);
  if (error) return res.status(400).json({ error });
  if (!(await db.find('tutors', req.params.id))) return res.status(404).json({ error: 'Không tìm thấy' });
  res.json(adminTutor(await db.update('tutors', req.params.id, { photoUrl: await savePhoto(req.file) })));
}));

router.post('/tutors/:id/portal-link', mainAdmin, asyncHandler(async (req, res) => {
  const tutor = await db.find('tutors', req.params.id);
  if (!tutor || tutor.status !== 'approved') return res.status(404).json({ error: 'Chỉ gia sư đang hiện mới có link nhận lớp' });
  res.json({ url: booking.portalUrl(await booking.ensurePortal(tutor)) });
}));

router.get('/auto', leads, asyncHandler(async (req, res) => res.json(await booking.status())));
router.put('/auto', mainAdmin, asyncHandler(async (req, res) => {
  const value = { enabled: req.body?.enabled === true };
  if (await db.find('settings', 'tutoringAuto')) await db.update('settings', 'tutoringAuto', { value });
  else await db.insert('settings', { id: 'tutoringAuto', value });
  await db.logActivity(req.user.id, 'tutoring_auto', value);
  res.json(await booking.status());
}));

router.delete('/tutors/:id', mainAdmin, asyncHandler(async (req, res) => {
  if (!(await db.remove('tutors', req.params.id))) return res.status(404).json({ error: 'Không tìm thấy' });
  res.json({ ok: true });
}));

router.put('/content', mainAdmin, asyncHandler(async (req, res) => {
  const value = clean(SCHEMA, req.body || {}, await loadContent());
  if (await db.find('settings', 'tutoring')) await db.update('settings', 'tutoring', { value });
  else await db.insert('settings', { id: 'tutoring', value });
  await db.logActivity(req.user.id, 'update_tutoring', {});
  res.json(value);
}));

module.exports = router;
module.exports.loadContent = loadContent;
