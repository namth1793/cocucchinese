const fs = require('fs');
const path = require('path');

/** Đoạn script chống sao chép, chèn đầu mọi file HTML gửi cho người học (xem copyGuard.client.js). */
const COPY_GUARD = `<script>${fs.readFileSync(path.join(__dirname, 'copyGuard.client.js'), 'utf8').replace(/<\/script/gi, '<\\/script')}</script>`;

const originOf = (url) => { try { return new URL(url).origin; } catch (e) { return ''; } };

/**
 * File bài học chỉ được mở trong khung của trang web. Mở thẳng địa chỉ, "mở khung trong tab mới",
 * xem mã nguồn khung hay công cụ tải file đều bị từ chối.
 * Trình duyệt tự khai nơi mở ở Sec-Fetch-Dest. Safari trước 16.4 không có header này nên xét Referer:
 * phải từ trang web, hoặc từ chính file (bài tự tải lại).
 */
function isFramed(req) {
  const dest = req.get('sec-fetch-dest');
  if (dest) return dest === 'iframe';
  const from = originOf(req.get('referer'));
  if (!from) return false;
  const sites = (process.env.FRONTEND_URL || '').split(',').map((s) => originOf(s.trim())).filter(Boolean);
  return !sites.length || sites.includes(from) || new URL(from).host === req.get('host');
}

function framedOnly(req, res, next) {
  res.vary('Sec-Fetch-Dest');
  if (!isFramed(req)) {
    return res.status(403).set('Cache-Control', 'no-store').type('html')
      .send('<!doctype html><meta charset="utf-8"><title>HSK360</title><p style="font:18px/1.6 sans-serif;padding:40px;text-align:center">Bài học này chỉ xem được trên <a href="https://hsk360.com.vn">hsk360.com.vn</a></p>');
  }
  // Mặc định của helmet là no-referrer: Safari cũ cần Referer khi bài tự tải lại.
  res.set('Referrer-Policy', 'same-origin');
  return next();
}

module.exports = { COPY_GUARD, framedOnly };
