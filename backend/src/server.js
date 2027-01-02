require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const multer = require('multer');
const path = require('path');
const morgan = require('morgan');

const { requireAuth } = require('./middleware/auth');
const db = require('./db');
const access = require('./utils/access');
const { seedIfEmpty } = require('./seed');
const { relogoLevelCovers, reorderGrammarHsk2, updateDeLessonIntro, fixGarbledTitles, renameHsk4Lessons, seedHskk6Lessons, seedHskk6Exam, seedHsk6Set, seedHsk34Set, lockExamSets, rewriteExamPrep, renameBoyal, seedBoyaCourses, seedVietnameseCourse, seedWorkbooks, shrinkLevelCovers, moveCnnWriting, fixMisplacedExam, redrawLessonCovers, fillLessonCovers, seedGrammarFolders, refreshLessonSeo, fillLessonSeo, runMigrations, applyDefaultCovers, seedStarterPosts, seedTutoringPosts, seedTutoringAreaPosts, seedDailyPosts, applyPostEdits, renameDeLesson, retitleExamLessons } = require('./migrate');
const storage = require('./storage');

const app = express();
const PORT = process.env.PORT || 4000;
// Railway/Netlify đứng trước 1 lớp proxy - cần để rate limit tính theo IP thật của khách thay vì IP proxy.
app.set('trust proxy', 1);

app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(cors({ origin: process.env.FRONTEND_URL || '*' }));
// Báo cáo vi phạm CSP gửi với Content-Type riêng, phải đặt trước express.json chung.
app.use('/api/csp-report', require('./routes/cspReport'));
// SePay ký trên nội dung gốc nên cũng đặt trước express.json.
app.use('/api/sepay-webhook', require('./routes/sepay'));
app.use('/api/classroom/data', express.json({ limit: '20mb' }));
app.use(express.json({ limit: '5mb' }));
// Bảng trắng gửi nét vẽ liên tục -> không ghi log từng lần, tránh đầy log.
const isBoardTraffic = (req) => /^\/api\/rooms\/[^/]+\/board(\/stream)?$/.test(req.originalUrl.split('?')[0]);
app.use(morgan('dev', { skip: (req) => (isBoardTraffic(req) && req.method !== 'GET') || isLeadPoll(req) }));

// Nhớ đăng nhập đi qua Netlify nên mọi học viên chung vài IP -> giới hạn riêng, rộng hơn (token có chữ ký, không dò được).
// Chuông báo khách mới hỏi máy chủ 20 giây/lần, nhiều máy chung wifi văn phòng -> giới hạn riêng.
const isLeadPoll = (req) => ['GET', 'PUT'].includes(req.method) && /^\/api\/(leads\/new|classroom\/(sync|data))$/.test(req.originalUrl.split('?')[0]);
// Trang điểm danh hỏi 4 giây/lần và lưu mỗi lần sửa.
app.use(['/api/leads/new', '/api/classroom/sync', '/api/classroom/data'], rateLimit({ windowMs: 15 * 60 * 1000, max: 8000, standardHeaders: 'draft-7', legacyHeaders: false }));
const isSessionCall = (req) => req.originalUrl.startsWith('/api/auth/session/');
app.use('/api/auth/session', rateLimit({ windowMs: 15 * 60 * 1000, max: 6000, standardHeaders: 'draft-7', legacyHeaders: false }));
// Lúc làm bài, máy học viên lưu sau gần như mỗi câu; cả lớp chung 1 wifi (hoặc chung IP nhà mạng) dễ chạm mức chung
// và mất điểm -> các lệnh lưu bài làm có giới hạn riêng, rộng hơn.
const isStudySave = (req) => (req.method === 'PUT' && /^\/api\/(html-pages|course-tests)\/[^/]+\/state$/.test(req.originalUrl.split('?')[0]))
  || (req.method === 'POST' && /^\/api\/(test-results|progress\/[^/]+\/(ping|html-result|video))$/.test(req.originalUrl.split('?')[0]));
app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, max: 6000, standardHeaders: 'draft-7', legacyHeaders: false, skip: (req) => !isStudySave(req) }));
// Trả header RateLimit chuẩn (draft-7) để client/scanner thấy API có giới hạn tần suất.
app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, max: 600, standardHeaders: 'draft-7', legacyHeaders: false, skip: (req) => isBoardTraffic(req) || isSessionCall(req) || isLeadPoll(req) || isStudySave(req) }));
// Bảng trắng: nét vẽ gửi theo lô ~8 lần/giây khi đang viết; cả lớp có thể chung 1 IP (wifi trường) nên giới hạn rộng hơn.
app.use('/api/rooms', rateLimit({ windowMs: 60 * 1000, max: 3000, standardHeaders: 'draft-7', legacyHeaders: false, skip: (req) => !isBoardTraffic(req) }));
app.use('/api/auth/login', rateLimit({ windowMs: 15 * 60 * 1000, max: 20, standardHeaders: 'draft-7', legacyHeaders: false }));

// Chế độ lưu trữ cục bộ (dev/demo): phục vụ ảnh minh hoạ qua route riêng, yêu
// cầu đăng nhập. Khi chạy chế độ R2 (production), ảnh được phục vụ trực tiếp
// từ CDN qua URL công khai lưu sẵn trong DB - route này không còn cần thiết,
// giúp giảm tải hoàn toàn khỏi server Node.
if (storage.mode === 'local') {
  const uploadRoot = process.env.UPLOAD_DIR || path.join(__dirname, '..', 'uploads');
  // Ảnh bìa khoá học phải công khai (trang danh sách khoá học không cần đăng nhập).
  app.use('/uploads/covers', express.static(path.join(uploadRoot, 'covers'), {
    setHeaders: (res) => res.set('Cache-Control', 'public, max-age=86400')
  }));
  // Đề thi HTML chỉ mở qua /api/exam-papers/:id/view, học viên không tải thẳng được file gốc.
  app.use('/uploads/media', requireAuth, (req, res, next) => {
    if (/^\/exam-[^/]*\.html?$/i.test(req.path) && !access.isStaff(req.user)) return res.status(403).json({ error: 'Không đủ quyền truy cập' });
    return next();
  }, express.static(path.join(uploadRoot, 'media'), {
    setHeaders: (res) => res.set('Cache-Control', 'no-store')
  }));
}
console.log(`Chế độ lưu trữ file: ${storage.mode === 'r2' ? 'Cloudflare R2' : 'ổ đĩa cục bộ (local)'}`);
console.log(`Chế độ cơ sở dữ liệu: ${db.mode === 'postgres' ? 'PostgreSQL' : 'file JSON (local)'}`);

app.use('/api/auth', require('./routes/auth'));
app.use('/api/courses', require('./routes/courses'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/enrollments', require('./routes/enrollments'));
app.use('/api/levels', require('./routes/levels'));
app.use('/api/lessons', require('./routes/lessons'));
app.use('/api/topics', require('./routes/topics'));
app.use('/api/words', require('./routes/words'));
app.use('/api/grammar', require('./routes/grammar'));
app.use('/api/sentences', require('./routes/sentences'));
app.use('/api/characters', require('./routes/characters'));
app.use('/api/hanzi-data', require('./routes/hanziData'));
app.use('/api/word-notes', require('./routes/wordNotes'));
app.use('/api/dialogues', require('./routes/dialogues'));
app.use('/api/speaking', require('./routes/speaking'));
app.use('/api/fill', require('./routes/fillExercises'));
app.use('/api/exam-papers', require('./routes/examPapers'));
app.use('/api/exercises', require('./routes/exercises'));
app.use('/api/flashcards', require('./routes/flashcards'));
app.use('/api/progress', require('./routes/progress'));
app.use('/api/stats', require('./routes/stats'));
app.use('/api/images', require('./routes/images'));
app.use('/api/slides', require('./routes/slides'));
app.use('/api/songs', require('./routes/songs'));
app.use('/api/videos', require('./routes/videos'));
app.use('/api/instructors', require('./routes/instructors'));
app.use('/api/users', require('./routes/users'));
app.use('/api/html-pages', require('./routes/htmlPages'));
app.use('/api/classroom', require('./routes/classroom'));
app.use('/api/tuition', require('./routes/tuition'));
app.use('/api/course-tests', require('./routes/courseTests'));
app.use('/api/mock-exams', require('./routes/mockExams'));
app.use('/api/test-results', require('./routes/testResults'));
app.use('/api/lesson-documents', require('./routes/lessonDocuments'));
app.use('/api/media', require('./routes/media'));
app.use('/api/library', require('./routes/library'));
app.use('/api/settings', require('./routes/settings'));
app.use('/api/homepage', require('./routes/homepage'));
app.use('/api/seo', require('./routes/seo'));
app.use('/api/posts', require('./routes/posts'));
app.use('/api/rooms', require('./routes/onlineRooms'));
app.use('/api/site-pages', require('./routes/sitePages'));
app.use('/api/consultations', require('./routes/consultations'));
app.use('/api/tutoring', require('./routes/tutoring'));
app.use('/api/leads', require('./routes/leads'));
app.use('/api/backup', require('./routes/backup'));

app.get('/api/health', (req, res) => res.json({ ok: true, db: db.mode, storage: storage.mode }));

app.use((req, res) => res.status(404).json({ error: 'Không tìm thấy endpoint' }));
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({ error: 'File quá lớn, vượt giới hạn cho phép. Vui lòng nén nhỏ lại rồi thử lại.' });
    }
    return res.status(400).json({ error: 'Tải file lên thất bại: ' + err.message });
  }
  console.error(err);
  res.status(500).json({ error: 'Lỗi hệ thống' });
});

/**
 * Khởi động tuần tự: tạo bảng (nếu chạy Postgres) -> seed dữ liệu mẫu (chỉ khi
 * DB trống) -> các migration nội bộ -> mới mở cổng lắng nghe. Nếu bước nào lỗi
 * (vd. sai DATABASE_URL) thì dừng hẳn tiến trình thay vì mở cổng với 1 backend
 * không kết nối được dữ liệu.
 */
async function start() {
  try {
    await db.ensureSchema();
    await seedIfEmpty();
    await runMigrations();
    await applyDefaultCovers();
    await shrinkLevelCovers().catch((e) => console.error('[migrate] thu nhỏ ảnh bìa khoá lỗi:', e.message));
    await relogoLevelCovers().catch((e) => console.error('[migrate] đổi logo ảnh bìa khoá lỗi:', e.message));
    await fixMisplacedExam().catch((e) => console.error('[migrate] chuyển phòng đề thi lỗi:', e.message));
    await moveCnnWriting().catch((e) => console.error('[migrate] chuyển bài luyện viết CNN lỗi:', e.message));
    // Trước khi nạp bài viết: các bài viết Easy Steps link tới từng bài đã tách.
    await require('./services/splitUnits').splitEasySteps().catch((e) => console.error('[migrate] tách bài Easy Steps lỗi:', e.message));
    await seedGrammarFolders().catch((e) => console.error('[migrate] tạo thư mục ngữ pháp lỗi:', e.message));
    await seedWorkbooks().catch((e) => console.error('[migrate] tạo sách bài tập HSK 4, 5 lỗi:', e.message));
    await seedBoyaCourses().catch((e) => console.error('[migrate] tạo mục sách Boyal lỗi:', e.message));
    await seedVietnameseCourse().catch((e) => console.error('[migrate] tạo mục sách tiếng Việt lỗi:', e.message));
    await seedStarterPosts().catch((e) => console.error('[migrate] nạp bài viết mở đầu lỗi:', e.message));
    await seedTutoringPosts().catch((e) => console.error('[migrate] nạp bài viết gia sư lỗi:', e.message));
    await seedTutoringAreaPosts().catch((e) => console.error('[migrate] nạp bài gia sư theo khu vực lỗi:', e.message));
    await seedDailyPosts().catch((e) => console.error('[migrate] nạp bài viết hằng ngày lỗi:', e.message));
    await require('./services/splitUnits').renameEasySteps().catch((e) => console.error('[migrate] đổi tên bài Easy Steps lỗi:', e.message));
    await applyPostEdits().catch((e) => console.error('[migrate] chèn thêm đoạn vào bài viết lỗi:', e.message));
  } catch (e) {
    console.error('Khởi động thất bại (không thể chuẩn bị dữ liệu):', e);
    process.exit(1);
  }
  await lockExamSets().catch((e) => console.error('[migrate] khoá bộ đề lỗi:', e.message));
  await seedHskk6Exam().catch((e) => console.error('[migrate] nạp đề HSKK 6 lỗi:', e.message));
  await seedHsk6Set().catch((e) => console.error('[migrate] nạp bộ đề HSK 6 lỗi:', e.message));
  await seedHsk34Set().catch((e) => console.error('[migrate] nạp bộ đề HSK 3, HSK 4 lỗi:', e.message));
  await require('./services/reviewKit').fixPinyin().catch((e) => console.error('[migrate] sửa phiên âm đề HSK 3 số 2 lỗi:', e.message));
  await seedHskk6Lessons().catch((e) => console.error('[migrate] tạo bài hướng dẫn HSKK 6 lỗi:', e.message));
  app.listen(PORT, () => console.log(`Backend học tiếng Trung chạy tại http://localhost:${PORT}`));
  // Mail báo điểm + nhắc học khi nghỉ 3 ngày.
  require('./services/notifier').start();
  // Đơn gia sư tự động: quá hạn thanh toán, quá giờ nhận lớp, hỏi thăm sau buổi thử.
  require('./services/tutorBooking').start();
  // Dọn bản cũ của các file HTML đã được thay.
  const cleanOld = () => require('./services/pageVersions').cleanOldFiles().catch((e) => console.error('Dọn file HTML cũ lỗi:', e.message));
  setInterval(cleanOld, 24 * 3600 * 1000).unref();
  // File bài học nạp sẵn: tải ở nền, lỗi đã được ghi log bên trong.
  require('./services/hsk1Swap').swapHsk1Files()
    .then(cleanOld) // sau khi swapHsk1Files trả lại chỗ trống: ổ đĩa thiếu chỗ thì bản cũ của mọi bài bị bỏ
    .then(() => require('./services/lessonFiles').installLessonFiles())
    .then(renameBoyal).catch((e) => console.error('[migrate] đổi tên sách Boyal lỗi:', e.message));
  fillLessonSeo().then(refreshLessonSeo).catch((e) => console.error('[migrate] viết mô tả bài học lỗi:', e.message))
    .then(fillLessonCovers).then(redrawLessonCovers).catch((e) => console.error('[migrate] ảnh bìa bài học lỗi:', e.message))
    .then(require('./services/splitUnits').redrawSplitCovers).catch((e) => console.error('[migrate] ảnh bìa Easy Steps lỗi:', e.message))
    .then(renameDeLesson).catch((e) => console.error('[migrate] đổi tên bài 的 地 得 lỗi:', e.message))
    .then(retitleExamLessons).catch((e) => console.error('[migrate] đổi tên bộ đề thi vào 10, THPT lỗi:', e.message))
    .then(rewriteExamPrep).catch((e) => console.error('[migrate] viết lại bài ôn thi vào 10, THPT lỗi:', e.message))
    .then(renameHsk4Lessons).catch((e) => console.error('[migrate] đổi tên bài HSK 4 lỗi:', e.message))
    .then(fixGarbledTitles).catch((e) => console.error('[migrate] sửa tên file bị lỗi chữ lỗi:', e.message))
    .then(updateDeLessonIntro).catch((e) => console.error('[migrate] sửa giới thiệu bài 的 地 得 lỗi:', e.message))
    .then(reorderGrammarHsk2).catch((e) => console.error('[migrate] xếp lại ngữ pháp HSK 2 lỗi:', e.message));
}

start();
