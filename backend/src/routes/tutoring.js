const express = require('express');
const rateLimit = require('express-rate-limit');
const db = require('../db');
const storage = require('../storage');
const { requireAuth, requireRole, requirePerm } = require('../middleware/auth');
const { mediaUpload } = require('../middleware/upload');
const asyncHandler = require('../utils/asyncHandler');
const { clean, T, obj, list } = require('./homepage').content;
// Bản sao ở frontend/src/constants/tutoringDefaults.json (trang vẫn hiện khi máy chủ lỗi) - sửa thì sửa cả hai.
const DEFAULTS = require('../data/tutoringDefaults.json');

const router = express.Router();

/**
 * Mục Gia sư tiếng Trung (/gia-su-tieng-trung):
 *  - Khách gửi đơn tìm gia sư (tutorRequests) hoặc đăng ký làm gia sư (tutors, chờ duyệt).
 *  - Người có quyền "consultations" xem đơn và ghép lớp; duyệt / sửa hồ sơ gia sư và sửa học phí chỉ quản trị chính.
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

async function loadContent() {
  const doc = await db.find('settings', 'tutoring');
  return clean(SCHEMA, (doc && doc.value) || {}, DEFAULTS);
}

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
  res.json({
    content: await loadContent(),
    tutors: [...tutors].sort((a, b) => String(b.approvedAt || '').localeCompare(String(a.approvedAt || ''))).map(publicTutor)
  });
}));

const tooMany = { error: 'Bạn gửi quá nhiều lần, vui lòng thử lại sau ít phút.' };
const submitLimit = rateLimit({ windowMs: 15 * 60 * 1000, max: 8, message: tooMany });

router.post('/requests', submitLimit, asyncHandler(async (req, res) => {
  const b = req.body || {};
  const f = { name: str(b.name, 100), phone: str(b.phone, 20) };
  const error = contactError(f);
  if (error) return res.status(400).json({ error });
  const wanted = typeof b.tutorId === 'string' ? await db.find('tutors', b.tutorId) : null;
  const item = await db.insert('tutorRequests', {
    ...f,
    learner: str(b.learner, 100),
    subject: str(b.subject, 80),
    mode: pick(b.mode, MODES, 'online'),
    area: str(b.area, 150),
    tutorKind: pick(b.tutorKind, KINDS, 'any'),
    schedule: str(b.schedule, 200),
    message: str(b.message, 1000),
    wantedTutorId: wanted && wanted.status === 'approved' ? wanted.id : '',
    tutorId: '',
    status: 'new',
    note: ''
  });
  res.status(201).json({ id: item.id });
}));

// Form làm gia sư gửi multipart: "data" (JSON) + "photo" (không bắt buộc).
router.post('/applications', submitLimit, mediaUpload.single('photo'), asyncHandler(async (req, res) => {
  let b;
  try { b = JSON.parse(req.body?.data || '{}') || {}; } catch (e) { return res.status(400).json({ error: 'Dữ liệu không hợp lệ' }); }
  const f = tutorFields(b);
  const error = contactError(f)
    || (!f.level && 'Vui lòng nhập trình độ tiếng Trung')
    || (!f.modes.length && 'Vui lòng chọn hình thức dạy')
    || (b.consent !== true && 'Bạn cần đồng ý để trung tâm lưu và hiển thị hồ sơ')
    || (req.file && photoError(req.file));
  if (error) return res.status(400).json({ error });
  const photoUrl = req.file ? await savePhoto(req.file) : '';
  const item = await db.insert('tutors', { ...f, photoUrl, status: 'pending', note: '', source: 'web' });
  res.status(201).json({ id: item.id });
}));

// ---------- Quản trị ----------
const newest = (items) => [...items].sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
const leads = [requireAuth, requirePerm('consultations')];
const mainAdmin = [requireAuth, requireRole('admin')];

router.get('/requests', leads, asyncHandler(async (req, res) => {
  res.json(newest(await db.all('tutorRequests')));
}));

router.patch('/requests/:id', leads, asyncHandler(async (req, res) => {
  const b = req.body || {};
  const patch = {};
  if (REQUEST_STATUSES.includes(b.status)) patch.status = b.status;
  if (typeof b.note === 'string') patch.note = b.note.slice(0, 1000);
  if (typeof b.tutorId === 'string') {
    if (b.tutorId && !(await db.find('tutors', b.tutorId))) return res.status(400).json({ error: 'Không tìm thấy gia sư' });
    patch.tutorId = b.tutorId;
  }
  const updated = await db.update('tutorRequests', req.params.id, patch);
  if (!updated) return res.status(404).json({ error: 'Không tìm thấy' });
  res.json(updated);
}));

router.delete('/requests/:id', leads, asyncHandler(async (req, res) => {
  if (!(await db.remove('tutorRequests', req.params.id))) return res.status(404).json({ error: 'Không tìm thấy' });
  res.json({ ok: true });
}));

router.get('/tutors', leads, asyncHandler(async (req, res) => {
  res.json(newest(await db.all('tutors')));
}));

router.post('/tutors', mainAdmin, asyncHandler(async (req, res) => {
  const f = tutorFields(req.body || {});
  const error = contactError(f);
  if (error) return res.status(400).json({ error });
  const status = pick(req.body.status, TUTOR_STATUSES, 'pending');
  res.status(201).json(await db.insert('tutors', {
    ...f, photoUrl: '', status, note: str(req.body.note, 1000), source: 'admin',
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
  const patch = { ...f, status, note: str(b.note ?? current.note, 1000) };
  if (b.photoUrl === '') patch.photoUrl = '';
  if (status === 'approved' && !current.approvedAt) patch.approvedAt = new Date().toISOString();
  res.json(await db.update('tutors', current.id, patch));
}));

router.post('/tutors/:id/photo', mainAdmin, mediaUpload.single('file'), asyncHandler(async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Thiếu file ảnh' });
  const error = photoError(req.file);
  if (error) return res.status(400).json({ error });
  if (!(await db.find('tutors', req.params.id))) return res.status(404).json({ error: 'Không tìm thấy' });
  res.json(await db.update('tutors', req.params.id, { photoUrl: await savePhoto(req.file) }));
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
