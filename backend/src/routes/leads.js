const express = require('express');
const { requireAuth, requirePerm } = require('../middleware/auth');
const asyncHandler = require('../utils/asyncHandler');
const leads = require('../services/leads');

/** Báo khách mới cho quản trị chính và quản trị phụ có quyền "Xem đăng ký tư vấn" (services/leads.js). */
const router = express.Router();
router.use(requireAuth, requirePerm('consultations'));

router.get('/new', asyncHandler(async (req, res) => {
  res.set('Cache-Control', 'no-store');
  res.json({ items: await leads.listNew(req.user) });
}));

router.get('/push', asyncHandler(async (req, res) => res.json({ publicKey: await leads.publicKey() })));

router.post('/push', asyncHandler(async (req, res) => {
  if (!(await leads.subscribe(req.user.id, req.body))) return res.status(400).json({ error: 'Trình duyệt này không nhận được thông báo' });
  res.status(201).json({ ok: true });
}));

router.post('/push/test', asyncHandler(async (req, res) => {
  res.json({ sent: await leads.test(req.user.id, String(req.body?.endpoint || '')) });
}));

router.post('/push/off', asyncHandler(async (req, res) => {
  await leads.unsubscribe(String(req.body?.endpoint || ''));
  res.json({ ok: true });
}));

module.exports = router;
