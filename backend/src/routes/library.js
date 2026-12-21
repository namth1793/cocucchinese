const express = require('express');
const fs = require('fs');
const path = require('path');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const { requireAuth, requireRole, JWT_SECRET } = require('../middleware/auth');
const { sourceFileUpload, mediaUpload } = require('../middleware/upload');
const storage = require('../storage');
const db = require('../db');
const asyncHandler = require('../utils/asyncHandler');
const bookIntro = require('../services/bookIntroWriter');
const posts = require('./posts');

const router = express.Router();

// Kho tài liệu: nơi admin/giáo viên cất file sách (giáo trình, sách bài tập, đề...) dùng chung,
// không gắn với bài học nào. Sách được đánh dấu showOnHome hiện công khai ở mục "Kho tài liệu"
// trên trang chủ (ảnh bìa + giới thiệu + link tải); sách còn lại chỉ nhân sự xem được.
// Sách tải lên trước khi có tính năng này không có showOnHome -> mặc định vẫn nội bộ.
const MAX_MB = 500;
const IMAGE_EXTS = ['.jpg', '.jpeg', '.png', '.webp'];
const EXTS = [...IMAGE_EXTS, '.pdf', '.epub', '.mobi', '.azw3', '.djvu', '.doc', '.docx', '.ppt', '.pptx', '.xls', '.xlsx', '.txt', '.zip', '.rar', '.7z', '.mp3', '.m4a', '.wav', '.mp4'];
const staff = [requireAuth, requireRole('admin', 'teacher')];

const COVER_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

const clean = (v, max) => String(v ?? '').trim().slice(0, max);
/** Link tải ngoài (Google Drive...) - chỉ nhận http(s), chặn javascript:... */
const cleanUrl = (v) => {
  const url = clean(v, 1000);
  return /^https?:\/\/\S+$/i.test(url) ? url : '';
};
const bool = (v) => v === true || v === 'true' || v === '1' || v === 'on';
function fields(body) {
  return {
    title: clean(body.title, 200),
    author: clean(body.author, 160),
    category: clean(body.category, 80),
    note: clean(body.note, 1000),
    description: clean(body.description, 4000),
    downloadUrl: cleanUrl(body.downloadUrl),
    showOnHome: bool(body.showOnHome),
    // Tài liệu "xịn": khách phải để lại tên + số Zalo/điện thoại mới tải hoặc đọc được (thành 1 yêu cầu tư vấn).
    needContact: bool(body.needContact),
    // Sách có bản quyền (giáo trình NXB...): chỉ cho đọc thử vài trang đầu trên web, không cho tải / đọc cả cuốn.
    previewOnly: bool(body.previewOnly),
    previewCount: Math.min(30, Math.max(1, Math.round(Number(body.previewCount)) || 10))
  };
}

const isPublic = (book) => book.showOnHome === true && (book.fileUrl || book.downloadUrl || (book.previewUrls || []).length > 0);

/** Thông tin công khai - không lộ fileUrl gốc / người tải lên; tải qua /:id/download. */
const publicBook = (b, introSlug) => ({
  id: b.id, title: b.title, author: b.author || '', category: b.category || '',
  description: b.description || '', coverUrl: b.coverUrl || null,
  fileType: b.fileUrl ? path.extname(b.originalName || '').slice(1).toUpperCase() : '',
  size: b.fileUrl ? b.size || 0 : 0,
  external: !b.fileUrl && !!b.downloadUrl,
  needContact: b.needContact === true,
  previewOnly: b.previewOnly === true,
  previewUrls: b.previewOnly === true ? (b.previewUrls || []) : [],
  // Bài giới thiệu sách (Kho kiến thức) - chỉ khi bài đã đăng.
  introSlug: introSlug || null
});

// Trang chủ: sách admin cho hiện công khai. Không cần đăng nhập. Khai báo trước '/:id...'.
router.get('/public', asyncHandler(async (req, res) => {
  const items = (await db.all('libraryBooks')).filter(isPublic);
  items.sort((a, b) => (a.order ?? 0) - (b.order ?? 0) || String(b.createdAt).localeCompare(String(a.createdAt)));
  const slugs = new Map((await db.findWhere('posts', (p) => p.status === 'published')).map((p) => [p.id, p.slug]));
  res.json(items.map((b) => publicBook(b, b.introPostId && slugs.get(b.introPostId))));
}));

// Link tải sách cho học viên/khách: chỉ sách đang công khai. Ưu tiên file đã tải lên, không có thì link ngoài.
// Tài liệu cần để lại liên hệ: nhận tên + SĐT -> lưu thành yêu cầu tư vấn (admin thấy ở mục Tư vấn)
// -> trả mã tải dùng 2 giờ. Giới hạn số lần gửi theo IP như form tư vấn.
const contactLimit = rateLimit({ windowMs: 15 * 60 * 1000, max: 10, message: { error: 'Bạn gửi quá nhiều lần, vui lòng thử lại sau ít phút.' } });
const PHONE_RE = /^\+?[0-9 .-]{8,20}$/;
router.post('/:id/request', contactLimit, asyncHandler(async (req, res) => {
  const book = await db.find('libraryBooks', req.params.id);
  if (!book || !isPublic(book)) return res.status(404).json({ error: 'Không tìm thấy tài liệu' });
  const name = clean(req.body?.name, 100);
  const phone = clean(req.body?.phone, 20);
  if (!name) return res.status(400).json({ error: 'Vui lòng nhập họ tên' });
  if (!PHONE_RE.test(phone)) return res.status(400).json({ error: 'Số điện thoại / Zalo không hợp lệ' });
  await db.insert('consultations', {
    name, phone, email: '', contactVia: 'zalo', interest: 'Tài liệu miễn phí',
    message: `Tải tài liệu: ${book.title}`.slice(0, 1000), status: 'new', note: ''
  });
  const token = jwt.sign({ book: book.id, kind: 'lib' }, JWT_SECRET, { expiresIn: '2h' });
  res.status(201).json({ token });
}));

router.get('/:id/download', asyncHandler(async (req, res) => {
  const book = await db.find('libraryBooks', req.params.id);
  if (!book || !isPublic(book)) return res.status(404).json({ error: 'Không tìm thấy tài liệu' });
  if (book.previewOnly) return res.status(403).json({ error: 'Sách này chỉ cho đọc thử trên web, không tải về được' });
  if (book.needContact) {
    let ok = false;
    try { const p = jwt.verify(String(req.query.ma || ''), JWT_SECRET); ok = p.kind === 'lib' && p.book === book.id; } catch { ok = false; }
    if (!ok) return res.status(403).json({ error: 'Vui lòng để lại tên và số Zalo để nhận tài liệu này' });
  }
  if (!req.query.xem) db.update('libraryBooks', book.id, { downloads: (book.downloads || 0) + 1 }).catch(() => {});
  if (!book.fileUrl) return res.redirect(book.downloadUrl);
  if (/^https?:/i.test(book.fileUrl)) return res.redirect(book.fileUrl);
  // Chế độ lưu cục bộ: /uploads/media cần đăng nhập nên phát file trực tiếp ở đây.
  const uploadRoot = process.env.UPLOAD_DIR || path.join(__dirname, '..', '..', 'uploads');
  const file = path.join(uploadRoot, 'media', path.basename(book.fileUrl));
  if (!fs.existsSync(file)) return res.status(404).json({ error: 'File sách không còn trên máy chủ' });
  // ?xem=1: mở đọc ngay trên trình duyệt (PDF) thay vì tải về - giống các trang tài liệu miễn phí khác.
  if (req.query.xem && /\.pdf$/i.test(file)) {
    // CSP chung (object-src 'none') có thể chặn trình xem PDF có sẵn của trình duyệt: bỏ cho riêng file PDF này.
    res.removeHeader('Content-Security-Policy');
    res.setHeader('Content-Disposition', `inline; filename*=UTF-8''${encodeURIComponent(book.originalName || path.basename(file))}`);
    return res.type('pdf').sendFile(file);
  }
  res.download(file, book.originalName || path.basename(file));
}));

// File gốc cho nhân sự (trình duyệt admin đọc lại sách cũ để lấy ảnh bìa / cho AI đọc).
// Đi qua máy chủ để không vướng CORS/CSP khi file nằm trên R2.
router.get('/:id/file', ...staff, asyncHandler(async (req, res) => {
  const book = await db.find('libraryBooks', req.params.id);
  if (!book || !book.fileUrl) return res.status(404).json({ error: 'Sách không có file' });
  if (/^https?:/i.test(book.fileUrl)) {
    const r = await fetch(book.fileUrl);
    if (!r.ok || !r.body) return res.status(502).json({ error: 'Không đọc được file trên kho lưu trữ' });
    res.type(r.headers.get('content-type') || 'application/octet-stream');
    return require('stream').Readable.fromWeb(r.body).pipe(res);
  }
  const uploadRoot = process.env.UPLOAD_DIR || path.join(__dirname, '..', '..', 'uploads');
  const file = path.join(uploadRoot, 'media', path.basename(book.fileUrl));
  if (!fs.existsSync(file)) return res.status(404).json({ error: 'File sách không còn trên máy chủ' });
  res.sendFile(file);
}));

router.get('/', ...staff, asyncHandler(async (req, res) => {
  const items = await db.all('libraryBooks');
  items.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  res.json(items);
}));

router.post('/', ...staff, sourceFileUpload.single('file'), asyncHandler(async (req, res) => {
  const cleanup = () => req.file && fs.unlink(req.file.path, () => {});
  // Không có file thì phải có link tải ngoài (VD: sách quá nặng để trên Google Drive).
  if (!req.file) {
    const data = fields(req.body);
    if (!data.downloadUrl) return res.status(400).json({ error: 'Vui lòng chọn file sách hoặc nhập link tải sách' });
    if (!data.title) return res.status(400).json({ error: 'Tên sách không được để trống' });
    const book = await db.insert('libraryBooks', { ...data, uploadedBy: req.user.id, uploadedByName: req.user.name || '' });
    await db.logActivity(req.user.id, 'upload_library_book', { bookId: book.id, link: data.downloadUrl });
    return res.status(201).json(book);
  }
  // multer đọc tên file theo latin1 -> đổi lại UTF-8 để giữ dấu tiếng Việt / chữ Hán.
  const originalName = Buffer.from(req.file.originalname, 'latin1').toString('utf8');
  const ext = path.extname(originalName).toLowerCase();
  if (!EXTS.includes(ext)) { cleanup(); return res.status(400).json({ error: 'Chỉ nhận file sách: PDF, ảnh chụp sách, EPUB, MOBI, Word, PowerPoint, Excel, TXT, ZIP/RAR, audio' }); }
  if (req.file.size > MAX_MB * 1024 * 1024) { cleanup(); return res.status(413).json({ error: `File quá lớn (tối đa ${MAX_MB}MB)` }); }
  try {
    const { url } = await storage.saveFile(req.file.path, originalName, req.file.mimetype);
    const data = fields(req.body);
    const book = await db.insert('libraryBooks', {
      ...data,
      title: data.title || path.basename(originalName, ext),
      fileUrl: url, originalName, size: req.file.size, mimetype: req.file.mimetype,
      uploadedBy: req.user.id, uploadedByName: req.user.name || ''
    });
    await db.logActivity(req.user.id, 'upload_library_book', { bookId: book.id, name: originalName });
    res.status(201).json(book);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Tải file lên thất bại' });
  } finally {
    cleanup();
  }
}));

router.put('/:id', ...staff, asyncHandler(async (req, res) => {
  const book = await db.find('libraryBooks', req.params.id);
  if (!book) return res.status(404).json({ error: 'Không tìm thấy tài liệu' });
  const data = fields(req.body);
  if (!data.title) return res.status(400).json({ error: 'Tên sách không được để trống' });
  res.json(await db.update('libraryBooks', book.id, data));
}));

// Ảnh bìa sách - lưu ngay khi chọn file, phục vụ công khai (trang chủ) giống bìa khoá học.
router.post('/:id/cover', ...staff, mediaUpload.single('file'), asyncHandler(async (req, res) => {
  const book = await db.find('libraryBooks', req.params.id);
  if (!book) return res.status(404).json({ error: 'Không tìm thấy tài liệu' });
  if (!req.file) return res.status(400).json({ error: 'Thiếu file ảnh' });
  if (!COVER_TYPES.includes(req.file.mimetype)) return res.status(400).json({ error: 'Chỉ nhận ảnh JPG, PNG, WEBP hoặc GIF' });
  try {
    const { url } = await storage.saveCover(req.file.buffer, req.file.originalname, req.file.mimetype);
    res.json(await db.update('libraryBooks', book.id, { coverUrl: url }));
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Tải ảnh bìa lên thất bại' });
  }
}));

// Trang đọc thử (ảnh các trang đầu do trình duyệt admin dựng từ file sách) - thay toàn bộ bộ ảnh cũ.
router.post('/:id/preview', ...staff, mediaUpload.array('files', 30), asyncHandler(async (req, res) => {
  const book = await db.find('libraryBooks', req.params.id);
  if (!book) return res.status(404).json({ error: 'Không tìm thấy tài liệu' });
  const files = (req.files || []).filter((f) => COVER_TYPES.includes(f.mimetype));
  if (!files.length) return res.status(400).json({ error: 'Thiếu ảnh trang đọc thử' });
  const urls = [];
  for (const f of files) urls.push((await storage.saveCover(f.buffer, f.originalname || 'trang.jpg', f.mimetype)).url);
  res.json(await db.update('libraryBooks', book.id, { previewUrls: urls }));
}));

router.delete('/:id/cover', ...staff, asyncHandler(async (req, res) => {
  const updated = await db.update('libraryBooks', req.params.id, { coverUrl: null });
  if (!updated) return res.status(404).json({ error: 'Không tìm thấy tài liệu' });
  res.json(updated);
}));

// Viết bài giới thiệu sách -> bài viết ở "Viết bài" (Kho kiến thức), ảnh bìa sách làm ảnh đại diện.
// AI viết trọn bài -> ĐĂNG LUÔN (yêu cầu của chủ web 21/12). Chỉ có bài khung (chưa có khoá AI / AI lỗi) -> để NHÁP,
// tránh khách đọc thấy chỗ "[cần bổ sung]".
// Trình duyệt admin gửi kèm chữ + ảnh vài trang đầu đã trích từ file (PDF/PPTX/ảnh) để AI đọc.
// Đã có bài: chỉ viết lại khi gửi replace=true và bài vẫn là nháp (bài đã đăng thì sửa tay, không ghi đè).
router.post('/:id/intro', ...staff, asyncHandler(async (req, res) => {
  const book = await db.find('libraryBooks', req.params.id);
  if (!book) return res.status(404).json({ error: 'Không tìm thấy tài liệu' });
  const old = book.introPostId ? await db.find('posts', book.introPostId) : null;
  if (old && old.status === 'published') return res.status(409).json({ error: 'Bài giới thiệu đã đăng - vào mục Viết bài để sửa trực tiếp.', postId: old.id });
  if (old && !req.body?.replace) return res.status(409).json({ error: 'Sách này đã có bài giới thiệu (bản nháp).', postId: old.id });
  const draft = await bookIntro.writeIntro({ book, body: req.body });
  const f = posts.fields({
    title: draft.title, seoTitle: draft.seoTitle, description: draft.description, focusKeyword: draft.focusKeyword,
    category: (old && old.category) || 'Giới thiệu sách', coverUrl: book.coverUrl || '', coverAlt: `Bìa sách ${book.title}`,
    author: req.user.name || '', content: draft.html, status: draft.ai ? 'published' : 'draft'
  });
  const publishedAt = draft.ai ? new Date().toISOString() : null;
  let post;
  if (old) post = await db.update('posts', old.id, { ...f, publishedAt, fromBookId: book.id });
  else {
    post = await db.insert('posts', {
      ...f, slug: await posts.uniqueSlug(f.focusKeyword || book.title), seoScore: null, publishedAt,
      createdBy: req.user.id, views: 0, fromBookId: book.id
    });
  }
  const patch = { introPostId: post.id };
  if (!book.description && draft.summary) patch.description = draft.summary.slice(0, 4000);
  if (!book.category && draft.category) patch.category = draft.category; // AI đoán danh mục khi admin để trống
  const updated = await db.update('libraryBooks', book.id, patch);
  await db.logActivity(req.user.id, 'library_book_intro', { bookId: book.id, postId: post.id, ai: draft.ai });
  res.json({ book: updated, postId: post.id, published: post.status === 'published', slug: post.slug, ai: draft.ai, aiError: draft.aiError || null, aiConfigured: bookIntro.isConfigured() });
}));

router.delete('/:id', ...staff, asyncHandler(async (req, res) => {
  const book = await db.find('libraryBooks', req.params.id);
  if (!book) return res.status(404).json({ error: 'Không tìm thấy tài liệu' });
  await db.remove('libraryBooks', book.id);
  await db.logActivity(req.user.id, 'delete_library_book', { bookId: book.id, name: book.originalName });
  res.json({ success: true });
}));

module.exports = router;
