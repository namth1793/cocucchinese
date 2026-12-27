const crudRoute = require('../utils/crudRoute');
const db = require('../db');
const { optionalAuth, requireAuth, requireRole } = require('../middleware/auth');
const { mediaUpload } = require('../middleware/upload');
const storage = require('../storage');
const access = require('../utils/access');
const { isGrammar, slugOf, readyFilter } = require('../utils/grammarFolders');
const asyncHandler = require('../utils/asyncHandler');
const seoWriter = require('../services/lessonSeoWriter');
const lessonCover = require('../services/lessonCover');

// Lưu bài mà mô tả / giới thiệu còn trống (hoặc máy viết theo tên cũ) thì viết luôn, trang quản trị nhận
// lại chữ để sửa. Viết lỗi không được làm hỏng việc lưu bài.
async function fillSeo(lesson, body) {
  if (body.title === undefined) return lesson;
  try {
    return (await seoWriter.autofill(lesson.id)) || lesson;
  } catch (e) {
    console.error('[lesson-seo]', e.message);
    return lesson;
  }
}

// Đổi tên bài: ảnh bìa do máy vẽ có in tên bài nên vẽ lại. Ảnh tự tải lên giữ nguyên.
async function afterUpdate(lesson, body, before) {
  if (before && body.title !== undefined && before.title !== lesson.title && lessonCover.isAuto(lesson)) lessonCover.autoCoverLater(lesson.id);
  return fillSeo(lesson, body);
}

// Khoá / mở đề trong bộ đề (utils/examSetLock.js): chỉ quản trị chính, giống khoá / mở khoá học.
function cleanBody(req) {
  if (!req.body) return;
  if (!access.isMainAdmin(req.user)) {
    delete req.body.freeExams;
    delete req.body.freeExamIds;
  } else if (req.body.freeExams !== undefined) {
    const n = parseInt(req.body.freeExams, 10);
    req.body.freeExams = n >= 0 ? n : null;
  }
}

const router = crudRoute({ collection: 'lessons', writeRoles: ['admin', 'teacher'], filterKeys: ['levelId'], afterUpdate, cleanBody });

// Nút "Viết lại mô tả": trả bản nháp để admin xem và sửa, chưa lưu.
router.post('/:id/seo-draft', requireAuth, requireRole('admin', 'teacher'), asyncHandler(async (req, res) => {
  const lesson = await db.find('lessons', req.params.id);
  if (!lesson) return res.status(404).json({ error: 'Không tìm thấy bài học' });
  const title = String((req.body && req.body.title) || lesson.title || '').slice(0, 300);
  const draft = await seoWriter.writeDraft(lesson, title);
  if (!draft) return res.status(400).json({ error: 'Bài chưa có file HTML nên chưa biết bài dạy gì. Bạn tải file lên ở tab "Bài học HTML" trước nhé.' });
  res.json(draft);
}));

// Gộp toàn bộ nội dung 1 bài học (từ vựng, ngữ pháp, câu, ppt, bài hát, video) trong 1 lần gọi.
// Bài học thử miễn phí mở cho cả khách chưa đăng nhập.
router.get('/:id/full', optionalAuth, asyncHandler(async (req, res) => {
  const lesson = await db.find('lessons', req.params.id);
  if (!lesson) return res.status(404).json({ error: 'Không tìm thấy bài học' });
  if (!(await access.canAccessLesson(req.user, lesson.id))) return access.deny(res, { courseId: lesson.levelId });
  await access.markLearning(req.user, lesson.levelId);
  const staff = access.isStaff(req.user);
  const [words, grammarPoints, sentences, slidesRaw, songs, videos, htmlRaw, documents] = await Promise.all([
    db.findWhere('words', (w) => w.lessonId === lesson.id),
    db.findWhere('grammarPoints', (g) => g.lessonId === lesson.id),
    db.findWhere('sentences', (s) => s.lessonId === lesson.id),
    db.findWhere('slides', (s) => s.lessonId === lesson.id),
    db.findWhere('songs', (s) => s.lessonId === lesson.id),
    db.findWhere('videos', (v) => v.lessonId === lesson.id),
    db.findWhere('htmlPages', (p) => p.lessonId === lesson.id && p.fileKey && (staff || p.published !== false)),
    db.findWhere('lessonDocuments', (d) => d.lessonId === lesson.id)
  ]);
  const htmlPages = htmlRaw.sort((a, b) => (a.order ?? 0) - (b.order ?? 0)).map((p) => ({ id: p.id, title: p.title, order: p.order }));
  const slides = slidesRaw.map((s) => ({ id: s.id, title: s.title, pageCount: s.pages.length }));
  const freeTrial = !(await access.canAccessLevel(req.user, lesson.levelId));
  res.json({ lesson, freeTrial, words, grammarPoints, sentences, slides, songs, videos, htmlPages, documents });
}));

// Cổng giao diện của trang học hỏi nhanh: bài này mở được không, theo diện học thử hay đã có quyền khoá.
router.get('/:id/access', optionalAuth, asyncHandler(async (req, res) => {
  const lesson = await db.find('lessons', req.params.id);
  if (!lesson) return res.status(404).json({ error: 'Không tìm thấy bài học' });
  if (!(await access.canAccessLesson(req.user, lesson.id))) return access.deny(res, { courseId: lesson.levelId });
  const freeTrial = !(await access.canAccessLevel(req.user, lesson.levelId));
  const level = freeTrial ? await db.find('levels', lesson.levelId) : null;
  res.json({
    lessonId: lesson.id, courseId: lesson.levelId, freeTrial,
    courseName: level ? level.name : null, freeLessonCount: level ? access.freeLimit(level) : null
  });
}));

// Thông tin ngắn để chia sẻ link (thẻ og:title/og:description/og:image) - dùng bởi Netlify Edge
// Function frontend/netlify/edge-functions/og-meta.js. Công khai, không cần đăng nhập: chỉ gồm tên
// bài, mô tả ngắn, tên khoá và ảnh bìa - cùng mức với lộ trình đã công khai ở GET /api/courses/:id.
// Bài ẩn (published=false) hoặc thuộc khoá không công khai trả 404 như không tồn tại.
router.get('/:id/meta', asyncHandler(async (req, res) => {
  // Link /lessons/:id/html/:pageId đã gửi học sinh mà file nay thuộc bài khác (vd. Unit tách thành từng bài): trả bài đang giữ file.
  const page = req.query.page ? await db.find('htmlPages', String(req.query.page)) : null;
  const lesson = await db.find('lessons', page?.lessonId || req.params.id);
  const level = lesson ? await db.find('levels', lesson.levelId) : null;
  const ready = await readyFilter(level ? [level] : []);
  if (!lesson || lesson.published === false || !level || !access.isOpenCourse(level) || !ready(lesson)) {
    return res.status(404).json({ error: 'Không tìm thấy bài học' });
  }
  const [words, grammarPoints, siblings, posts] = await Promise.all([
    db.findWhere('words', (w) => w.lessonId === lesson.id),
    db.findWhere('grammarPoints', (g) => g.lessonId === lesson.id),
    db.findWhere('lessons', (l) => l.levelId === level.id && l.published !== false && ready(l) && (level.examOnly !== true || !lesson.examId || !!l.examId)),
    // Bài viết đã đăng có link tới bài học này -> trang bài học link ngược lại.
    db.findWhere('posts', (p) => p.status === 'published' && String(p.content || '').includes(`/lessons/${lesson.id}`))
  ]);
  // Bài trước / bài tiếp trong cùng khoá (cùng thứ tự với lộ trình công khai) - để trang bài học
  // và thẻ <link rel="prev/next"> + liên kết thật cho Google (og-meta.js) nối các bài với nhau.
  siblings.sort(access.lessonSort);
  const pos = siblings.findIndex((l) => l.id === lesson.id);
  const brief = (l) => (l ? { id: l.id, title: l.title || '', htmlOnly: l.htmlOnly === true } : null);
  res.set('Cache-Control', 'public, max-age=300');
  res.json({
    id: lesson.id,
    title: lesson.title || '',
    description: lesson.description || '',
    content: lesson.content || '',
    courseId: level.id,
    courseName: level.name || level.code || '',
    grammarSlug: isGrammar(level) ? slugOf(level) : '',
    coverUrl: lesson.coverUrl || level.coverUrl || null,
    wordCount: words.length,
    grammarCount: grammarPoints.length,
    htmlOnly: lesson.htmlOnly === true,
    position: pos + 1,
    total: siblings.length,
    prev: brief(pos > 0 ? siblings[pos - 1] : null),
    next: brief(pos >= 0 ? siblings[pos + 1] : null),
    articles: posts.slice(0, 5).map((p) => ({ slug: p.slug, title: p.title }))
  });
}));

const COVER_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

// Ảnh bìa riêng của bài học (cùng quyền với sửa bài). Chưa có thì mọi nơi dùng ảnh bìa của khoá.
router.post('/:id/cover', requireAuth, requireRole('admin', 'teacher'), mediaUpload.single('file'), asyncHandler(async (req, res) => {
  const lesson = await db.find('lessons', req.params.id);
  if (!lesson) return res.status(404).json({ error: 'Không tìm thấy bài học' });
  if (!req.file) return res.status(400).json({ error: 'Thiếu file ảnh' });
  if (!COVER_TYPES.includes(req.file.mimetype)) {
    return res.status(400).json({ error: 'Chỉ nhận ảnh JPG, PNG, WEBP hoặc GIF' });
  }
  try {
    const { url } = await storage.saveCover(req.file.buffer, req.file.originalname, req.file.mimetype);
    const updated = await db.update('lessons', lesson.id, { coverUrl: url, coverAuto: null, coverOff: false });
    await db.logActivity(req.user.id, 'lesson_cover_upload', { lessonId: lesson.id });
    res.json(updated);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Tải ảnh bìa lên thất bại' });
  }
}));

// Nút "Tạo ảnh tự động": vẽ ảnh bìa từ file HTML của bài, thay ảnh đang có.
router.post('/:id/cover/auto', requireAuth, requireRole('admin', 'teacher'), asyncHandler(async (req, res) => {
  if (!(await db.find('lessons', req.params.id))) return res.status(404).json({ error: 'Không tìm thấy bài học' });
  try {
    const updated = await lessonCover.autoCover(req.params.id, { force: true });
    if (!updated) return res.status(400).json({ error: 'Bài chưa có file HTML nên chưa vẽ được ảnh. Bạn tải file lên ở tab "Bài học HTML" trước nhé.' });
    res.json(updated);
  } catch (e) {
    console.error('[lesson-cover]', e);
    res.status(500).json({ error: 'Tạo ảnh tự động thất bại, bạn thử lại hoặc tải ảnh của mình lên.' });
  }
}));

router.delete('/:id/cover', requireAuth, requireRole('admin', 'teacher'), asyncHandler(async (req, res) => {
  const updated = await db.update('lessons', req.params.id, { coverUrl: null, coverAuto: null, coverOff: true });
  if (!updated) return res.status(404).json({ error: 'Không tìm thấy bài học' });
  res.json(updated);
}));

module.exports = router;
