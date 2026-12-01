const fs = require('fs');
const path = require('path');
const { Readable } = require('stream');

/** Đoạn script ghi kết quả, nối vào cuối file bài thi lúc phục vụ - file gốc trên ổ đĩa không bị sửa. */
const CLIENT = fs.readFileSync(path.join(__dirname, 'resultCapture.client.js'), 'utf8').replace(/<\/script/gi, '<\\/script');
const TAIL = `\n<script>${CLIENT}</script>\n`;
const PROXY_MAX = 60 * 1024 * 1024;

/** Gửi dần (file có thể rất nặng, không giữ hết trong RAM) rồi nối script. */
function streamHtml(res, stream) {
  return new Promise((resolve) => {
    res.set({ 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store, private' });
    stream.on('error', (e) => { console.error('Gửi file bài thi lỗi:', e.message); res.destroy(); resolve(); });
    stream.on('end', () => { res.end(TAIL); resolve(); });
    res.on('close', () => { stream.destroy(); resolve(); });
    stream.pipe(res, { end: false });
  });
}

/** Đề cũ nằm ở địa chỉ công khai của Cloudflare R2. Chỉ nhận đúng máy chủ R2 để không thành cổng tải hộ địa chỉ bất kỳ. */
function isR2Url(url) {
  try {
    const u = new URL(url);
    const own = process.env.R2_MEDIA_PUBLIC_URL ? new URL(process.env.R2_MEDIA_PUBLIC_URL).hostname : null;
    return u.protocol === 'https:' && (u.hostname.endsWith('.r2.dev') || u.hostname === own);
  } catch (e) {
    return false;
  }
}

/** false = không lấy được (hoặc quá nặng) -> route tự chuyển hướng sang địa chỉ gốc, học sinh vẫn làm bài được. */
async function proxyHtml(res, url) {
  if (!isR2Url(url)) return false;
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), 20000);
  try {
    const upstream = await fetch(url, { signal: abort.signal, redirect: 'error', headers: { 'accept-encoding': 'identity' } });
    const size = Number(upstream.headers.get('content-length'));
    if (!upstream.ok || !size || size > PROXY_MAX) { abort.abort(); return false; }
    clearTimeout(timer);
    await streamHtml(res, Readable.fromWeb(upstream.body));
    return true;
  } catch (e) {
    return res.headersSent;
  } finally {
    clearTimeout(timer);
  }
}

module.exports = { streamHtml, proxyHtml };
