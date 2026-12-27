const express = require('express');
const bcrypt = require('bcryptjs');
const rateLimit = require('express-rate-limit');
const db = require('../db');
const { requireAuth } = require('../middleware/auth');
const asyncHandler = require('../utils/asyncHandler');
const backup = require('../services/siteBackup');

const router = express.Router();
const mainOnly = [requireAuth, (req, res, next) => (req.user.isMainAdmin
  ? next() : res.status(403).json({ error: 'Chỉ quản trị chính tải được dữ liệu' }))];

/** Hỏi lại mật khẩu: bản sao có thông tin mọi học viên, máy đang mở sẵn trang quản trị thôi là chưa đủ. */
router.post('/', rateLimit({ windowMs: 15 * 60 * 1000, max: 10, standardHeaders: 'draft-7', legacyHeaders: false, message: { error: 'Thử quá nhiều lần, vui lòng đợi 15 phút' } }), mainOnly, asyncHandler(async (req, res) => {
  const user = await db.find('users', req.user.id);
  if (!user.passwordHash || !(await bcrypt.compare(String(req.body.password || ''), user.passwordHash))) {
    return res.status(400).json({ error: 'Mật khẩu không đúng' });
  }
  const plan = await backup.prepare();
  await db.logActivity(req.user.id, 'site_backup', { parts: plan.parts.length });
  res.set('Cache-Control', 'no-store').json(plan);
}));

router.post('/:planId/parts/:index', mainOnly, asyncHandler(async (req, res) => {
  const ticket = backup.ticketFor(req.params.planId, Number(req.params.index));
  if (!ticket) return res.status(410).json({ error: 'Bản sao này đã hết hạn, vui lòng bấm chuẩn bị lại' });
  res.set('Cache-Control', 'no-store').json({ ticket });
}));

router.get('/download', asyncHandler(async (req, res) => {
  const part = backup.redeem(String(req.query.ve || ''));
  if (!part) return res.status(410).type('text/plain; charset=utf-8').send('Link tải đã hết hạn. Hãy quay lại trang quản trị và bấm Tải lại.');
  await backup.send(part, res);
}));

module.exports = router;
