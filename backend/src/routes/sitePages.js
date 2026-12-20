const express = require('express');
const sanitizeHtml = require('sanitize-html');
const db = require('../db');
const asyncHandler = require('../utils/asyncHandler');
const { requireAuth, requireRole } = require('../middleware/auth');
const { SAFE } = require('./posts');
const TEMPLATES = require('../data/policyTemplates');

/**
 * Trang chính sách: "Chính sách bảo mật" và "Điều khoản sử dụng".
 * Chưa sửa thì dùng mẫu có sẵn (data/policyTemplates.js). {{email}} {{hotline}} {{address}} lấy từ
 * phần liên hệ ở "Trang web & liên hệ", để trống thì hiện "đang cập nhật".
 */
const router = express.Router();
const KEYS = Object.keys(TEMPLATES); // privacy, terms
const bySlug = (slug) => KEYS.find((k) => TEMPLATES[k].slug === slug);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

async function load(key) {
  const doc = await db.find('settings', `page:${key}`);
  const v = (doc && doc.value) || {};
  return { key, slug: TEMPLATES[key].slug, title: v.title || TEMPLATES[key].title, html: v.html || TEMPLATES[key].html, custom: !!v.html, updatedAt: v.updatedAt || null };
}

async function fill(html) {
  const home = await db.find('settings', 'homepage');
  const c = (home && home.value && home.value.contact) || {};
  const val = (s, link) => (s ? link(esc(s)) : '<em>đang cập nhật</em>');
  return html
    .replace(/\{\{email\}\}/g, val(c.email, (s) => `<a href="mailto:${s}">${s}</a>`))
    .replace(/\{\{hotline\}\}/g, val(c.hotline, (s) => `<a href="tel:${s.replace(/[^\d+]/g, '')}">${s}</a>`))
    .replace(/\{\{address\}\}/g, val(c.address, (s) => s));
}

router.get('/', asyncHandler(async (req, res) => {
  res.json(await Promise.all(KEYS.map(async (k) => { const p = await load(k); return { key: k, slug: p.slug, title: p.title, updatedAt: p.updatedAt }; })));
}));

router.get('/by-slug/:slug', asyncHandler(async (req, res) => {
  const key = bySlug(req.params.slug);
  if (!key) return res.status(404).json({ error: 'Không tìm thấy trang' });
  const p = await load(key);
  res.json({ slug: p.slug, title: p.title, html: await fill(p.html), updatedAt: p.updatedAt });
}));

// ---------- quản trị ----------
const admin = [requireAuth, requireRole('admin')];
router.get('/admin/:key', ...admin, asyncHandler(async (req, res) => {
  if (!KEYS.includes(req.params.key)) return res.status(404).json({ error: 'Không có trang này' });
  res.json(await load(req.params.key));
}));

router.put('/admin/:key', ...admin, asyncHandler(async (req, res) => {
  const key = req.params.key;
  if (!KEYS.includes(key)) return res.status(404).json({ error: 'Không có trang này' });
  const reset = req.body && req.body.reset === true;
  const title = String((req.body && req.body.title) || '').replace(/\s+/g, ' ').trim().slice(0, 120);
  const html = reset ? '' : sanitizeHtml(String((req.body && req.body.html) || '').slice(0, 200000), SAFE).trim();
  const value = reset ? {} : { title: title || TEMPLATES[key].title, html, updatedAt: new Date().toISOString() };
  if (await db.find('settings', `page:${key}`)) await db.update('settings', `page:${key}`, { value });
  else await db.insert('settings', { id: `page:${key}`, value });
  await db.logActivity(req.user.id, 'update_policy_page', { key, reset });
  res.json(await load(key));
}));

module.exports = router;
