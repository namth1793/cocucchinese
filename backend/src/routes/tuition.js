const express = require('express');
const zlib = require('zlib');
const crypto = require('crypto');
const db = require('../db');
const { requireAuth, requireRole } = require('../middleware/auth');
const { mediaUpload } = require('../middleware/upload');
const asyncHandler = require('../utils/asyncHandler');

/**
 * Trang học phí: mỗi khoá 1 file HTML do admin tự soạn (giới thiệu khoá, học phí, nút thanh toán).
 * Admin tải lên, nhận 1 đường dẫn công khai để gửi phụ huynh. Tải bản mới thì thay nội dung,
 * đường dẫn giữ nguyên. Nội dung lưu trong DB (gzip + base64) để không mất khi máy chủ deploy lại.
 * Danh sách ở collection tuitionPages (không kèm nội dung), nội dung ở tuitionPageFiles.
 */
const router = express.Router();
const adminOnly = [requireAuth, requireRole('admin')];

const newSlug = () => crypto.randomBytes(6).toString('base64url');

const present = (p, levels) => ({
  id: p.id, levelId: p.levelId, courseName: levels.get(p.levelId) || '(khoá đã xoá)',
  slug: p.slug, fileName: p.fileName, size: p.size, updatedAt: p.updatedAt || p.createdAt
});
const levelNames = async () => new Map((await db.all('levels')).map((l) => [l.id, l.name]));

router.get('/', adminOnly, asyncHandler(async (req, res) => {
  const levels = await levelNames();
  res.json((await db.all('tuitionPages')).map((p) => present(p, levels)));
}));

// Tải lên (hoặc thay) file học phí của 1 khoá.
router.put('/level/:levelId', adminOnly, mediaUpload.single('file'), asyncHandler(async (req, res) => {
  const level = await db.find('levels', req.params.levelId);
  if (!level) return res.status(404).json({ error: 'Không tìm thấy khoá học' });
  if (!req.file) return res.status(400).json({ error: 'Vui lòng chọn file HTML' });
  // multer đọc tên file theo latin1 - đổi lại UTF-8 để giữ dấu tiếng Việt.
  const fileName = Buffer.from(req.file.originalname, 'latin1').toString('utf8');
  if (!/\.html?$/i.test(fileName)) return res.status(400).json({ error: 'Chỉ nhận file .html hoặc .htm' });
  if (!/<(!doctype html|html|body)[\s>]/i.test(req.file.buffer.toString('utf8'))) {
    return res.status(400).json({ error: 'File không phải trang HTML hợp lệ (hoặc chưa lưu dạng UTF-8).' });
  }
  const data = zlib.gzipSync(req.file.buffer).toString('base64');
  const now = new Date().toISOString();
  const meta = { fileName, size: req.file.size, updatedAt: now, updatedBy: req.user.id };
  const existing = (await db.findWhere('tuitionPages', (p) => p.levelId === level.id))[0];
  let page;
  if (existing) {
    page = await db.update('tuitionPages', existing.id, meta);
    if (await db.find('tuitionPageFiles', existing.id)) await db.update('tuitionPageFiles', existing.id, { data });
    else await db.insert('tuitionPageFiles', { id: existing.id, data });
  } else {
    page = await db.insert('tuitionPages', { levelId: level.id, slug: newSlug(), ...meta });
    await db.insert('tuitionPageFiles', { id: page.id, data });
  }
  await db.logActivity(req.user.id, 'upload_tuition_page', { levelId: level.id, fileName });
  res.json(present(page, await levelNames()));
}));

router.delete('/:id', adminOnly, asyncHandler(async (req, res) => {
  const page = await db.find('tuitionPages', req.params.id);
  if (!page) return res.status(404).json({ error: 'Không tìm thấy' });
  await db.remove('tuitionPageFiles', page.id);
  await db.remove('tuitionPages', page.id);
  await db.logActivity(req.user.id, 'delete_tuition_page', { levelId: page.levelId });
  res.json({ success: true });
}));

// Tải về bản đang dùng (để admin sửa tiếp).
router.get('/:id/file', adminOnly, asyncHandler(async (req, res) => {
  const page = await db.find('tuitionPages', req.params.id);
  const file = page && await db.find('tuitionPageFiles', page.id);
  if (!file) return res.status(404).json({ error: 'Không tìm thấy' });
  res.set({ 'Cache-Control': 'no-store', 'Content-Disposition': `attachment; filename="hoc-phi.html"` });
  res.type('html').send(zlib.gunzipSync(Buffer.from(file.data, 'base64')));
}));

// --- Công khai: phụ huynh mở bằng đường dẫn admin gửi -----------------------
router.get('/public/:slug', asyncHandler(async (req, res) => {
  const page = (await db.findWhere('tuitionPages', (p) => p.slug === String(req.params.slug)))[0];
  const file = page && await db.find('tuitionPageFiles', page.id);
  if (!file) return res.status(404).send('Trang học phí không tồn tại hoặc đã bị gỡ.');
  // File tự chứa cần script/style của chính nó: bỏ CSP mặc định, chỉ giới hạn trang được nhúng.
  const frontend = (process.env.FRONTEND_URL || '').split(',').map((s) => s.trim()).filter(Boolean);
  res.removeHeader('X-Frame-Options');
  res.set({
    'Content-Security-Policy': `frame-ancestors 'self' ${frontend.length ? frontend.join(' ') : '*'}`,
    'Cache-Control': 'no-cache',
    'X-Robots-Tag': 'noindex, nofollow'
  });
  res.type('html').send(zlib.gunzipSync(Buffer.from(file.data, 'base64')));
}));

module.exports = router;
