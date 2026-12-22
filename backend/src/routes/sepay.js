const express = require('express');
const crypto = require('crypto');
const booking = require('../services/tutorBooking');
const asyncHandler = require('../utils/asyncHandler');

/**
 * SePay gọi vào đây mỗi khi tài khoản ngân hàng có tiền về (https://developer.sepay.vn/vi/sepay-webhooks).
 * Xác thực bằng 1 trong 2 biến môi trường: SEPAY_WEBHOOK_SECRET (HMAC-SHA256, nên dùng) hoặc SEPAY_API_KEY.
 * Khai báo cả 2 thì chỉ nhận HMAC. Chưa khai báo thì từ chối mọi lời gọi.
 */
const router = express.Router();
const MAX_SKEW_S = 300;

function same(a, b) {
  const x = Buffer.from(String(a));
  const y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

function verified(req) {
  const secret = process.env.SEPAY_WEBHOOK_SECRET;
  if (secret) {
    const time = req.get('x-sepay-timestamp') || '';
    if (!/^\d+$/.test(time) || Math.abs(Date.now() / 1000 - Number(time)) > MAX_SKEW_S) return false;
    const hash = crypto.createHmac('sha256', secret).update(`${time}.`).update(req.body).digest('hex');
    return same(req.get('x-sepay-signature') || '', `sha256=${hash}`);
  }
  const key = process.env.SEPAY_API_KEY;
  return !!key && same(req.get('authorization') || '', `Apikey ${key}`);
}

// Chữ ký tính trên nội dung gốc nên nhận dạng thô, không qua express.json.
router.post('/', express.raw({ type: () => true, limit: '100kb' }), asyncHandler(async (req, res) => {
  if (!Buffer.isBuffer(req.body) || !verified(req)) return res.status(401).json({ success: false });
  let tx;
  try { tx = JSON.parse(req.body.toString('utf8')); } catch (e) { return res.status(400).json({ success: false }); }
  if (tx && typeof tx === 'object') await booking.receive(tx);
  // SePay chỉ coi là xong khi nhận đúng nội dung này, nếu không sẽ gửi lại.
  res.json({ success: true });
}));

module.exports = router;
