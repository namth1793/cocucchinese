const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const { Readable } = require('stream');
const { COPY_GUARD } = require('./copyGuard');

/** Đoạn script ghi kết quả, nối vào cuối file bài thi lúc phục vụ - file gốc trên ổ đĩa không bị sửa. */
const CLIENT = fs.readFileSync(path.join(__dirname, 'resultCapture.client.js'), 'utf8').replace(/<\/script/gi, '<\\/script');
// Làm tiếp bài đang dở khi lỡ thoát ra (xem resume.client.js).
const RESUME = fs.readFileSync(path.join(__dirname, 'resume.client.js'), 'utf8').replace(/<\/script/gi, '<\\/script');
// Giữ bài cho khuôn trộn câu ngẫu nhiên (xem tabReplay.client.js).
const TABS = fs.readFileSync(path.join(__dirname, 'tabReplay.client.js'), 'utf8').replace(/<\/script/gi, '<\\/script');
// Tự chỉnh file chưa vừa điện thoại / iPad (xem autoFit.client.js).
const FIT = fs.readFileSync(path.join(__dirname, 'autoFit.client.js'), 'utf8').replace(/<\/script/gi, '<\\/script');
// Gõ đúng chữ Hán vào ô pinyin cũng tính đúng (xem hanziAnswer.client.js).
const HANZI = fs.readFileSync(path.join(__dirname, 'hanziAnswer.client.js'), 'utf8').replace(/<\/script/gi, '<\\/script');
// Câu dịch khác đáp án mẫu nhưng cùng nghĩa, đúng ngữ pháp cũng tính đúng (xem sameMeaning.client.js, flexAnswer.client.js).
const SAME = fs.readFileSync(path.join(__dirname, 'sameMeaning.client.js'), 'utf8').replace(/<\/script/gi, '<\\/script');
const MORE = fs.readFileSync(path.join(__dirname, 'moreAnswers.client.js'), 'utf8').replace(/<\/script/gi, '<\\/script');
const FLEX = fs.readFileSync(path.join(__dirname, 'flexAnswer.client.js'), 'utf8').replace(/<\/script/gi, '<\\/script');
// Sửa phần Kiểm tra của khuôn Easy Steps (xem lessonTest.client.js).
const LESSON_TEST = fs.readFileSync(path.join(__dirname, 'lessonTest.client.js'), 'utf8').replace(/<\/script/gi, '<\\/script');
// Phần Luyện nói / Mẫu câu của khuôn bài chủ đề rộng hết màn hình, có trình chiếu (xem speakWide.client.js).
const WIDE = fs.readFileSync(path.join(__dirname, 'speakWide.client.js'), 'utf8').replace(/<\/script/gi, '<\\/script');
// Trình chiếu từng mục, thanh đầu trang gọn trên điện thoại cho khuôn HSK 4 (xem hsk4Show.client.js).
const SHOW = fs.readFileSync(path.join(__dirname, 'hsk4Show.client.js'), 'utf8').replace(/<\/script/gi, '<\\/script');
// Chữ nhỏ chạy từng nét, từ đồng nghĩa, từ hay nhầm ở thẻ từ mới của khuôn HSK 4 (xem hsk4Words.client.js).
const STROKES = fs.readFileSync(path.join(__dirname, 'hsk4Words.client.js'), 'utf8').replace(/<\/script/gi, '<\\/script');
// Nét chữ chạy, bộ thủ, cách nhớ, tự viết ở thẻ từ mới của bài HSK 2 (xem hsk2Words.client.js).
const HSK2 = fs.readFileSync(path.join(__dirname, 'hsk2Words.client.js'), 'utf8').replace(/<\/script/gi, '<\\/script');
// Bài HSK 2: Luyện tập làm liền một mạch, chấm theo kỹ năng Nghe, Dịch, Đọc (xem hsk2Practice.client.js).
const PRACTICE = fs.readFileSync(path.join(__dirname, 'hsk2Practice.client.js'), 'utf8').replace(/<\/script/gi, '<\\/script');
const EXTRA = fs.readFileSync(path.join(__dirname, 'hsk2Extra.client.js'), 'utf8').replace(/<\/script/gi, '<\\/script');
// Bài khóa HSK 4 chữ to, từ sáng lên theo giọng đọc (xem hsk4Read.client.js).
const READ = fs.readFileSync(path.join(__dirname, 'hsk4Read.client.js'), 'utf8').replace(/<\/script/gi, '<\\/script');
// Bài HSK 2: Trình chiếu phần Luyện tập cho giáo viên, chỉ trên máy tính (xem hsk2Show.client.js).
const TEACH = fs.readFileSync(path.join(__dirname, 'hsk2Show.client.js'), 'utf8').replace(/<\/script/gi, '<\\/script');
// Bài HSK 2: bỏ thanh Điểm / ngày / sao, gọn lại trên điện thoại (xem hsk2Tidy.client.js).
const TIDY = fs.readFileSync(path.join(__dirname, 'hsk2Tidy.client.js'), 'utf8').replace(/<\/script/gi, '<\\/script');
// Điện thoại: bớt các nút không cần (xem phoneTidy.client.js).
const PHONE = fs.readFileSync(path.join(__dirname, 'phoneTidy.client.js'), 'utf8').replace(/<\/script/gi, '<\\/script');
// Ẩn các câu ghi nguồn giọng đọc, video, hình (xem hideCredits.client.js).
const CREDITS = fs.readFileSync(path.join(__dirname, 'hideCredits.client.js'), 'utf8').replace(/<\/script/gi, '<\\/script');
// Một logo cho cả web: thay logo cũ trong file, thêm vào file chưa có (xem brandLogo.client.js). Chèn ĐẦU file để không thấy logo cũ nháy lên.
const LOGO = `<script>${fs.readFileSync(path.join(__dirname, 'brandLogo.client.js'), 'utf8')
  .replace('__MARK__', () => `data:image/webp;base64,${fs.readFileSync(path.join(__dirname, 'logoMark.webp')).toString('base64')}`)}</script>`;
// LOOK: các script sửa cách trình bày. File ở mục "Ôn đề trước khi thi" giữ nguyên như bản tải lên nên không chèn phần này.
const LOOK = `\n<script>${FIT}</script>\n<script>${WIDE}</script>\n<script>${SHOW}</script>\n<script>${STROKES}</script>\n<script>${HSK2}</script>\n<script>${EXTRA}</script>\n<script>${PRACTICE}</script>\n<script>${READ}</script>\n<script>${PHONE}</script>\n<script>${TIDY}</script>\n<script>${TEACH}</script>\n<script>${LESSON_TEST}</script>\n<script>${CREDITS}</script>`;
const TAIL = `\n<script>${HANZI}</script>\n<script>${MORE}</script>\n<script>${SAME}</script>\n<script>${FLEX}</script>\n<script>${CLIENT}</script>\n<script>${TABS}</script>\n<script>${RESUME}</script>\n`;
/** Chèn ĐẦU mọi file: trình duyệt gọi các bộ lắng nghe `hashchange` theo thứ tự đăng ký, mà tabReplay.client.js
 * cần đặt hạt giống trước khi file dựng thẻ, nên phải đăng ký trước script của file. */
const HOOK = "<script>addEventListener('hashchange',function(){if(window.__hskBeforeTab)window.__hskBeforeTab()})</script>";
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
 * Nơi ghi nội dung: nén gzip nếu trình duyệt nhận được (ảnh/âm thanh base64 trong file giảm khoảng 1/4 dung lượng).
 * Mức 1 vì mức cao hơn tốn CPU mà gần như không nhỏ thêm.
 */
function openOutput(res) {
  res.vary('Accept-Encoding');
  if (!res.req.acceptsEncodings('gzip')) return res;
  res.set('Content-Encoding', 'gzip');
  const gzip = zlib.createGzip({ level: 1 });
  gzip.on('error', (e) => { console.error('Nén file HTML lỗi:', e.message); res.destroy(); });
  res.on('close', () => gzip.destroy());
  gzip.pipe(res);
  return gzip;
}

/**
 * Gửi dần (file có thể rất nặng, không giữ hết trong RAM) rồi nối script nhận điểm ở cuối.
 * head: đoạn HTML chèn vào đầu file (vd. kho lưu dữ liệu của học viên), có thể bỏ trống.
 * tail: đoạn nối vào cuối file, trước phần chấm điểm.
 * asIs: giữ nguyên giao diện của file, chỉ nối phần chấm điểm và giữ bài làm dở.
 */
function streamHtml(res, stream, head, { asIs = false, tail = '' } = {}) {
  return new Promise((resolve) => {
    res.set({ 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store, private' });
    const out = openOutput(res);
    const top = COPY_GUARD + HOOK + LOGO + (head || '');
    let pending = []; // gom phần đầu file cho tới khi tìm được chỗ chèn
    const flushHead = (force) => {
      const buf = Buffer.concat(pending);
      const at = insertAt(buf, force || buf.length >= HEAD_SCAN_MAX);
      if (at < 0) return false;
      pending = null;
      out.write(Buffer.concat([buf.subarray(0, at), Buffer.from(top, 'utf8'), buf.subarray(at)]));
      return true;
    };
    stream.on('data', (chunk) => {
      if (pending) {
        pending.push(chunk);
        flushHead(false);
        return;
      }
      if (!out.write(chunk)) { stream.pause(); out.once('drain', () => stream.resume()); }
    });
    stream.on('error', (e) => { console.error('Gửi file bài thi lỗi:', e.message); res.destroy(); resolve(); });
    stream.on('end', () => { if (pending) flushHead(true); out.end(tail + (asIs ? TAIL : LOOK + TAIL)); resolve(); });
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

module.exports = { LOGO, streamHtml, proxyHtml, bridgeScript };
