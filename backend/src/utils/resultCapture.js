const fs = require('fs');
const path = require('path');
const { Readable } = require('stream');

/** Đoạn script ghi kết quả, nối vào cuối file bài thi lúc phục vụ - file gốc trên ổ đĩa không bị sửa. */
const CLIENT = fs.readFileSync(path.join(__dirname, 'resultCapture.client.js'), 'utf8').replace(/<\/script/gi, '<\\/script');
// Làm tiếp bài đang dở khi lỡ thoát ra (xem resume.client.js).
const RESUME = fs.readFileSync(path.join(__dirname, 'resume.client.js'), 'utf8').replace(/<\/script/gi, '<\\/script');
const TAIL = `\n<script>${CLIENT}</script>\n<script>${RESUME}</script>\n`;
const PROXY_MAX = 60 * 1024 * 1024;

/** Kho lưu thay localStorage (xem storageBridge.client.js) - chèn ĐẦU file, chạy trước script của file. */
const BRIDGE = fs.readFileSync(path.join(__dirname, 'storageBridge.client.js'), 'utf8');
function bridgeScript(state) {
  // JSON an toàn khi nằm trong <script>: không để lọt chuỗi </script> hay ký tự ngắt dòng JS.
  const json = JSON.stringify(state || null).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
  return `<script>${BRIDGE.replace(/<\/script/gi, '<\\/script').replace('var saved = __STATE__;', () => `var saved = ${json};`)}</script>`;
}

/** Tìm chỗ chèn: ngay sau <head ...>, không có thì sau <!doctype>, không có nữa thì đầu file. */
function insertAt(buf, force) {
  const text = buf.toString('latin1');
  const head = /<head(\s[^>]*)?>/i.exec(text);
  if (head) return head.index + head[0].length;
  if (!force) return -1; // chưa đọc tới <head>: đọc thêm
  const doctype = /<!doctype[^>]*>/i.exec(text);
  return doctype ? doctype.index + doctype[0].length : 0;
}
const HEAD_SCAN_MAX = 256 * 1024;

/**
 * Gửi dần (file có thể rất nặng, không giữ hết trong RAM) rồi nối script nhận điểm ở cuối.
 * head: đoạn HTML chèn vào đầu file (vd. kho lưu dữ liệu của học viên), có thể bỏ trống.
 */
function streamHtml(res, stream, head) {
  return new Promise((resolve) => {
    res.set({ 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store, private' });
    let pending = head ? [] : null; // gom phần đầu file cho tới khi tìm được chỗ chèn
    const flushHead = (force) => {
      const buf = Buffer.concat(pending);
      const at = insertAt(buf, force || buf.length >= HEAD_SCAN_MAX);
      if (at < 0) return false;
      pending = null;
      res.write(Buffer.concat([buf.subarray(0, at), Buffer.from(head, 'utf8'), buf.subarray(at)]));
      return true;
    };
    stream.on('data', (chunk) => {
      if (pending) {
        pending.push(chunk);
        flushHead(false);
        return;
      }
      if (!res.write(chunk)) { stream.pause(); res.once('drain', () => stream.resume()); }
    });
    stream.on('error', (e) => { console.error('Gửi file bài thi lỗi:', e.message); res.destroy(); resolve(); });
    stream.on('end', () => { if (pending) flushHead(true); res.end(TAIL); resolve(); });
    res.on('close', () => { stream.destroy(); resolve(); });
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

module.exports = { streamHtml, proxyHtml, bridgeScript };
