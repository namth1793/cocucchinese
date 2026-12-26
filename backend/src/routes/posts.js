const express = require('express');
const sanitizeHtml = require('sanitize-html');
const db = require('../db');
const storage = require('../storage');
const { requireAuth, requireRole } = require('../middleware/auth');
const { mediaUpload } = require('../middleware/upload');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

/**
 * Bài viết "Kho kiến thức" (chuẩn SEO): admin / giáo viên soạn ở /admin/posts, công khai ở /bai-viet/:slug.
 * Nội dung là HTML từ trình soạn thảo - máy chủ lọc chỉ giữ thẻ an toàn (chặn script, onclick, javascript:...).
 * Thẻ SEO (tiêu đề, mô tả, ảnh, dữ liệu cấu trúc Article) do Netlify Edge Function og-meta.js chèn vào HTML.
 */
const staff = [requireAuth, requireRole('admin', 'teacher')];
const MAX_CONTENT = 300000;

const clean = (v, max) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);

/** "Học tiếng Trung: 5 mẹo!" -> "hoc-tieng-trung-5-meo" (bỏ dấu tiếng Việt, đ -> d). */
function slugify(s) {
  return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 90);
}

async function uniqueSlug(base, selfId) {
  const root = slugify(base) || 'bai-viet';
  const taken = new Set((await db.all('posts')).filter((p) => p.id !== selfId).map((p) => p.slug));
  let slug = root;
  for (let i = 2; taken.has(slug); i += 1) slug = `${root}-${i}`;
  return slug;
}

const SAFE = {
  allowedTags: ['p', 'h2', 'h3', 'h4', 'strong', 'b', 'em', 'i', 'u', 's', 'ul', 'ol', 'li', 'a', 'img', 'blockquote',
    'br', 'hr', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'figure', 'figcaption', 'span', 'div'],
  allowedAttributes: {
    a: ['href', 'target', 'rel', 'title'],
    img: ['src', 'alt', 'width', 'height', 'loading'],
    th: ['colspan', 'rowspan'], td: ['colspan', 'rowspan'],
    span: ['lang'], p: ['lang'], ol: ['start']
  },
  allowedSchemes: ['http', 'https', 'mailto', 'tel'],
  allowProtocolRelative: false,
  transformTags: {
    a: (tag, attribs) => {
      const external = /^https?:\/\//i.test(attribs.href || '');
      return { tagName: 'a', attribs: { ...attribs, ...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {}) } };
    },
    img: (tag, attribs) => ({ tagName: 'img', attribs: { ...attribs, loading: 'lazy' } }),
    h1: 'h2' // H1 dành cho tiêu đề bài, trong nội dung đổi thành H2
  }
};

function fields(body) {
  const status = body.status === 'published' ? 'published' : 'draft';
  return {
    title: clean(body.title, 200),
    seoTitle: clean(body.seoTitle, 80),
    description: clean(body.description, 200),
    focusKeyword: clean(body.focusKeyword, 80),
    category: clean(body.category, 60),
    coverUrl: /^(https?:\/\/|\/)[^\s"'<>]*$/i.test(String(body.coverUrl || '')) ? String(body.coverUrl).slice(0, 500) : '',
    coverAlt: clean(body.coverAlt, 200),
    author: clean(body.author, 80),
    content: sanitizeHtml(String(body.content || '').slice(0, MAX_CONTENT), SAFE),
    // Thứ tự trong chuyên mục (Bài 1, Bài 2...) - dùng cho chuyên mục kiểu "danh sách đánh số".
    order: Number.isFinite(Number(body.order)) && body.order !== '' && body.order !== null ? Math.max(0, Math.round(Number(body.order))) : null,
    status
  };
}

const listItem = (p) => ({
  id: p.id, slug: p.slug, title: p.title, description: p.description, category: p.category, order: p.order ?? null,
  coverUrl: p.coverUrl, coverAlt: p.coverAlt, author: p.author, publishedAt: p.publishedAt, updatedAt: p.updatedAt
});
const byNewest = (a, b) => String(b.publishedAt || b.createdAt).localeCompare(String(a.publishedAt || a.createdAt));
/** Trong 1 chuyên mục: bài có số thứ tự xếp trước (Bài 1, 2...), còn lại mới nhất trước. */
const bySeries = (a, b) => (a.order ?? 1e9) - (b.order ?? 1e9) || byNewest(a, b);

// ---------- Chuyên mục (ảnh banner, mô tả, kiểu hiển thị) - lưu 1 bản ghi settings 'postCategories' ----------
async function loadCategories() {
  const doc = await db.find('settings', 'postCategories');
  return Array.isArray(doc && doc.value) ? doc.value : [];
}
const URL_OK = (u) => /^(https?:\/\/|\/)[^\s"'<>]*$/i.test(String(u || ''));
function cleanCategories(list) {
  const seen = new Set();
  return (Array.isArray(list) ? list : []).map((c) => ({
    name: clean(c && c.name, 60),
    description: clean(c && c.description, 300),
    imageUrl: URL_OK(c && c.imageUrl) ? String(c.imageUrl).slice(0, 500) : '',
    numbered: !!(c && c.numbered)
  })).filter((c) => c.name && !seen.has(c.name) && seen.add(c.name))
    .slice(0, 40).map((c) => ({ ...c, slug: slugify(c.name) }));
}

/** Chuyên mục công khai: đã khai báo (có ảnh/mô tả) + chuyên mục chỉ có trong bài viết, kèm số bài. */
async function publicCategories() {
  const declared = await loadCategories();
  const posts = await db.findWhere('posts', (p) => p.status === 'published');
  const count = (name) => posts.filter((p) => p.category === name).length;
  const out = declared.map((c) => ({ ...c, count: count(c.name) }));
  [...new Set(posts.map((p) => p.category).filter(Boolean))].forEach((name) => {
    if (!out.some((c) => c.name === name)) out.push({ name, slug: slugify(name), description: '', imageUrl: '', numbered: false, count: count(name) });
  });
  return out.filter((c) => c.count > 0);
}

// ---------- Công khai ----------
router.get('/categories', asyncHandler(async (req, res) => {
  res.json(await publicCategories());
}));

// 1 chuyên mục: thông tin + bài (chuyên mục đánh số: xếp Bài 1, 2...).
router.get('/categories/:slug', asyncHandler(async (req, res) => {
  const cat = (await publicCategories()).find((c) => c.slug === req.params.slug);
  if (!cat) return res.status(404).json({ error: 'Không tìm thấy chuyên mục' });
  const items = (await db.findWhere('posts', (p) => p.status === 'published' && p.category === cat.name)).sort(bySeries);
  res.json({ ...cat, items: items.map(listItem) });
}));

router.get('/', asyncHandler(async (req, res) => {
  const cat = req.query.category ? String(req.query.category) : '';
  const limit = Math.min(Number(req.query.limit) || 200, 200);
  const all = (await db.findWhere('posts', (p) => p.status === 'published')).sort(byNewest);
  const categories = [...new Set(all.map((p) => p.category).filter(Boolean))];
  res.json({ items: all.filter((p) => !cat || p.category === cat).slice(0, limit).map(listItem), categories });
}));

router.get('/by-slug/:slug', asyncHandler(async (req, res) => {
  const post = (await db.findWhere('posts', (p) => p.slug === req.params.slug && p.status === 'published'))[0];
  if (!post) return res.status(404).json({ error: 'Không tìm thấy bài viết' });
  db.update('posts', post.id, { views: (post.views || 0) + 1 }).catch(() => {});
  const others = (await db.findWhere('posts', (p) => p.status === 'published' && p.id !== post.id)).sort(byNewest);
  const sameCat = others.filter((p) => post.category && p.category === post.category);
  const related = [...sameCat, ...others.filter((p) => !post.category || p.category !== post.category)].slice(0, 5);
  // Cột bên: các bài cùng chuyên mục (kể cả bài đang đọc, đúng thứ tự) + bài mới ở chuyên mục khác.
  const series = [post, ...sameCat].sort(bySeries).slice(0, 60);
  const latest = others.filter((p) => p.category !== post.category).slice(0, 8);
  const cat = post.category ? (await publicCategories()).find((c) => c.name === post.category) : null;
  res.json({
    ...listItem(post), seoTitle: post.seoTitle, focusKeyword: post.focusKeyword, content: post.content,
    categoryInfo: cat ? { name: cat.name, slug: cat.slug, numbered: cat.numbered } : null,
    related: related.map(listItem), series: series.map(listItem), latest: latest.map(listItem)
  });
}));

// ---------- Quản trị (admin + giáo viên) ----------
router.get('/admin/categories', ...staff, asyncHandler(async (req, res) => {
  res.json(await loadCategories());
}));

router.put('/admin/categories', ...staff, asyncHandler(async (req, res) => {
  const value = cleanCategories(req.body && req.body.items);
  if (await db.find('settings', 'postCategories')) await db.update('settings', 'postCategories', { value });
  else await db.insert('settings', { id: 'postCategories', value });
  await db.logActivity(req.user.id, 'post_categories_update', { count: value.length });
  res.json(value);
}));

router.get('/admin/list', ...staff, asyncHandler(async (req, res) => {
  const all = (await db.all('posts')).sort((a, b) => String(b.updatedAt || b.createdAt).localeCompare(String(a.updatedAt || a.createdAt)));
  res.json(all.map((p) => ({ ...listItem(p), status: p.status, focusKeyword: p.focusKeyword, seoScore: p.seoScore ?? null, views: p.views || 0 })));
}));

router.get('/admin/:id', ...staff, asyncHandler(async (req, res) => {
  const post = await db.find('posts', req.params.id);
  if (!post) return res.status(404).json({ error: 'Không tìm thấy bài viết' });
  res.json(post);
}));

router.post('/', ...staff, asyncHandler(async (req, res) => {
  const f = fields(req.body || {});
  if (!f.title) return res.status(400).json({ error: 'Bài viết cần có tiêu đề' });
  const slug = await uniqueSlug(req.body.slug || f.title);
  const now = new Date().toISOString();
  const post = await db.insert('posts', {
    ...f, slug, author: f.author || req.user.name || '', seoScore: Number(req.body.seoScore) || null,
    publishedAt: f.status === 'published' ? now : null, createdBy: req.user.id, views: 0
  });
  await db.logActivity(req.user.id, 'post_create', { postId: post.id });
  res.status(201).json(post);
}));

router.put('/:id', ...staff, asyncHandler(async (req, res) => {
  const post = await db.find('posts', req.params.id);
  if (!post) return res.status(404).json({ error: 'Không tìm thấy bài viết' });
  const f = fields(req.body || {});
  if (!f.title) return res.status(400).json({ error: 'Bài viết cần có tiêu đề' });
  const slug = req.body.slug && slugify(req.body.slug) !== post.slug ? await uniqueSlug(req.body.slug, post.id) : post.slug;
  const updated = await db.update('posts', post.id, {
    ...f, slug, seoScore: Number(req.body.seoScore) || null,
    publishedAt: f.status === 'published' ? post.publishedAt || new Date().toISOString() : post.publishedAt || null
  });
  await db.logActivity(req.user.id, 'post_update', { postId: post.id });
  res.json(updated);
}));

router.delete('/:id', ...staff, asyncHandler(async (req, res) => {
  const post = await db.find('posts', req.params.id);
  if (!post) return res.status(404).json({ error: 'Không tìm thấy bài viết' });
  await db.remove('posts', post.id);
  await db.logActivity(req.user.id, 'post_delete', { postId: post.id, title: post.title });
  res.json({ success: true });
}));

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
// Ảnh trong bài / ảnh đại diện: lưu chung chỗ ảnh công khai (xem được khi chưa đăng nhập).
router.post('/image', ...staff, mediaUpload.single('file'), asyncHandler(async (req, res) => {
  if (!req.file || !IMAGE_TYPES.includes(req.file.mimetype)) return res.status(400).json({ error: 'Chỉ nhận ảnh JPG, PNG, WEBP hoặc GIF' });
  const { url } = await storage.saveCover(req.file.buffer, req.file.originalname, req.file.mimetype);
  res.status(201).json({ url });
}));

module.exports = router;
module.exports.SAFE = SAFE;
module.exports.fields = fields;
module.exports.uniqueSlug = uniqueSlug;
module.exports.cleanCategories = cleanCategories;
module.exports.slugify = slugify;
