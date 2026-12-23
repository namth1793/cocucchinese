const express = require('express');
const db = require('../db');
const access = require('../utils/access');
const { workbookParentId } = require('../utils/workbooks');
const { isGrammar, slugOf, readyFilter } = require('../utils/grammarFolders');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

/**
 * Dữ liệu cho sitemap.xml (Netlify Edge Function frontend/netlify/edge-functions/sitemap.js dựng XML).
 * Chỉ gồm trang công khai có nội dung xem được khi chưa đăng nhập:
 *  - trang chủ, danh sách khoá, tài liệu miễn phí;
 *  - trang từng khoá học đang hiện (không gồm sách bài tập - nằm trong trang khoá chính);
 *  - các bài học thử miễn phí của khoá đó (bài cần đăng ký không đưa lên Google - chỉ là trang mời đăng ký).
 */
router.get('/sitemap', asyncHandler(async (req, res) => {
  const levels = await db.all('levels');
  const lessons = await db.all('lessons');
  const ready = await readyFilter(levels);
  const courses = [];
  const grammar = []; // thư mục ngữ pháp có trang riêng /ngu-phap/<slug>
  const lessonUrls = [];
  for (const lv of levels) {
    if (!access.isOpenCourse(lv) || workbookParentId(lv, levels)) continue;
    const own = lessons.filter((l) => l.levelId === lv.id && l.published !== false && ready(l)).sort(access.lessonSort);
    const limit = access.isFreeCourse(lv) ? own.length : access.freeLimit(lv);
    const updated = [lv.updatedAt, ...own.map((l) => l.updatedAt)].filter(Boolean).sort().pop() || lv.createdAt || null;
    if (isGrammar(lv)) {
      if (!own.length) continue;
      grammar.push({ slug: slugOf(lv), updatedAt: updated });
    } else courses.push({ id: lv.id, updatedAt: updated });
    own.slice(0, limit === null ? own.length : limit).forEach((l) => {
      lessonUrls.push({ id: l.id, htmlOnly: l.htmlOnly === true, updatedAt: l.updatedAt || l.createdAt || null });
    });
  }
  const books = (await db.all('libraryBooks')).filter((b) => b.showOnHome === true);
  const docsUpdated = books.map((b) => b.updatedAt || b.createdAt).filter(Boolean).sort().pop() || null;
  const posts = (await db.findWhere('posts', (p) => p.status === 'published'))
    .map((p) => ({ slug: p.slug, updatedAt: p.updatedAt || p.publishedAt || null }));
  const cats = [...new Set((await db.findWhere('posts', (p) => p.status === 'published')).map((p) => p.category).filter(Boolean))]
    .map((name) => ({ slug: require('./posts').slugify(name) }));
  res.set('Cache-Control', 'public, max-age=600');
  res.json({ courses, grammar, lessons: lessonUrls, docsUpdated, posts, categories: cats });
}));

module.exports = router;
