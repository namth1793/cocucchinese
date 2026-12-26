const express = require('express');
const zlib = require('zlib');
const db = require('../db');
const { requireAuth } = require('../middleware/auth');
const access = require('../utils/access');
const asyncHandler = require('../utils/asyncHandler');
const notifier = require('../services/notifier');

/**
 * Lịch sử kết quả bài thi HTML của từng tài khoản. Điểm do file HTML tự chấm trên máy học sinh
 * (xem utils/resultCapture.client.js). Bản chụp trang kết quả nén, để riêng ở testResultFiles
 * để danh sách không phải đọc nội dung nặng.
 */
const router = express.Router();
const KEEP_PER_TEST = 20;
const MAX_SNAPSHOT = 1600000;
// html = file bài học HTML trong bài học (mục "Bài học tương tác"), test = bài kiểm tra của khoá, exam = đề thi thử.
const SOURCES = { test: 'courseTests', exam: 'examPapers', html: 'htmlPages', mock: 'mockExams' };

const UUID = /^[0-9a-f]{8}-([0-9a-f]{4}-){3}[0-9a-f]{12}$/;

const present = (r, levels) => ({
  id: r.id, source: r.source, testId: r.testId, title: r.title, part: r.part || '', levelId: r.levelId || null, lessonId: r.lessonId || null, attemptId: r.attemptId || null,
  courseName: levels.get(r.levelId) || '', score: r.score, max: r.max, hasSnapshot: !!r.hasSnapshot, createdAt: r.createdAt
});
const levelNames = async () => new Map((await db.all('levels')).map((l) => [l.id, l.name]));
const newestFirst = (a, b) => String(b.createdAt).localeCompare(String(a.createdAt));

router.use(requireAuth);

router.get('/', asyncHandler(async (req, res) => {
  const items = await db.findWhere('testResults', (r) => r.userId === req.user.id);
  const levels = await levelNames();
  res.json(items.sort(newestFirst).map((r) => present(r, levels)));
}));

router.post('/', asyncHandler(async (req, res) => {
  const { source, testId, snapshot } = req.body;
  const collection = Object.prototype.hasOwnProperty.call(SOURCES, source) ? SOURCES[source] : null;
  const test = collection && await db.find(collection, String(testId || ''));
  if (!test) return res.status(404).json({ error: 'Không tìm thấy bài thi' });
  if (!(await access.canAccessItem(req.user, test))) return access.deny(res);
  // Máy học viên gửi lại điểm chưa chắc đã lưu (frontend/src/utils/resultQueue.js): đã có thì trả về bản cũ, không ghi 2 lần.
  const clientId = UUID.test(String(req.body.clientId || '')) ? req.body.clientId : null;
  const existing = clientId ? await db.find('testResults', clientId) : null;
  if (existing) {
    if (existing.userId !== req.user.id) return res.status(409).json({ error: 'Kết quả không hợp lệ' });
    return res.json(present(existing, await levelNames()));
  }
  const valid = (n) => typeof n === 'number' && Number.isFinite(n) && n >= 0 && n <= 100000;
  const score = valid(req.body.score) ? req.body.score : null;
  const max = score !== null && valid(req.body.max) && req.body.max > 0 ? req.body.max : null;
  const html = typeof snapshot === 'string' && snapshot.length <= MAX_SNAPSHOT ? snapshot : '';
  if (score === null && !html) return res.status(400).json({ error: 'Chưa có kết quả để lưu' });

  // Bài học HTML không tự ghi khoá học: lấy từ bài học chứa nó, tiêu đề ghép "tên bài · tên phần".
  const lesson = test.lessonId ? await db.find('lessons', test.lessonId) : null;
  // part: phần trong file đang làm (VD "Luyện tập · 1 · Nghe – chọn"), do script nhận điểm gửi kèm.
  const part = typeof req.body.part === 'string' ? req.body.part.replace(/\s+/g, ' ').trim().slice(0, 120) : '';
  const title = source === 'html'
    ? [lesson && lesson.title, test.title].filter(Boolean).join(' · ')
    : [test.group, test.title].filter(Boolean).join(' · ');
  const item = await db.insert('testResults', {
    ...(clientId ? { id: clientId } : {}),
    userId: req.user.id, source, testId: test.id, levelId: test.levelId || (lesson && lesson.levelId) || null,
    lessonId: test.lessonId || null, title, part, score, max, hasSnapshot: !!html,
    // Mục của file (test / practice): lộ trình dùng để phân biệt với kết quả lưu từ trước (không có trường này).
    ...(['test', 'practice'].includes(req.body.stage) ? { stage: req.body.stage } : {}),
    // Mail báo điểm (gom các bài làm liền nhau, xem services/notifier.js).
    ...notifier.markResultForEmail(await db.find('users', req.user.id), { score })
  });
  if (html) await db.insert('testResultFiles', { id: item.id, data: zlib.gzipSync(html).toString('base64') });

  const mine = (await db.findWhere('testResults', (r) => r.userId === req.user.id && r.testId === test.id)).sort(newestFirst);
  // Giữ thêm lần làm đầu tiên: điều kiện luyện đề của lộ trình chỉ tính điểm lần đầu.
  for (const old of mine.slice(KEEP_PER_TEST, -1)) {
    await db.remove('testResultFiles', old.id);
    await db.remove('testResults', old.id);
  }
  res.status(201).json(present(item, await levelNames()));
}));

// Chỉ chủ nhân kết quả mở được bài của mình.
router.get('/:id', asyncHandler(async (req, res) => {
  const item = await db.find('testResults', req.params.id);
  if (!item || item.userId !== req.user.id) return res.status(404).json({ error: 'Không tìm thấy kết quả' });
  const file = item.hasSnapshot ? await db.find('testResultFiles', item.id) : null;
  res.json({
    ...present(item, await levelNames()),
    snapshot: file ? zlib.gunzipSync(Buffer.from(file.data, 'base64')).toString('utf8') : ''
  });
}));

module.exports = router;
