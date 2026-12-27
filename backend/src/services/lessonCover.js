/**
 * Tự vẽ ảnh bìa 16:9 cho bài học, từ chính file HTML của bài (không cần dịch vụ ngoài).
 *
 * Nửa trái: khoá + số bài, tên bài, chữ Hán + pinyin, 3 ý chính, dải đỏ "BÀI HỌC TƯƠNG TÁC".
 * Nửa phải: hình trong bài kèm thẻ từ; bài không có hình thì vẽ khung "Từ mới trong bài".
 *
 * Ảnh do người dùng tải lên luôn được giữ. Ảnh máy vẽ nhận ra nhờ lesson.coverAuto === lesson.coverUrl;
 * lesson.coverOff = admin đã xoá ảnh, không tự vẽ lại cho tới khi bấm "Tạo ảnh tự động".
 */
const path = require('path');
const db = require('../db');
const storage = require('../storage');
const seo = require('./lessonSeoWriter');
const { workbookParentId } = require('../utils/workbooks');

const KIT = path.join(__dirname, '..', '..', 'seed-assets', 'lesson-cover-kit');
const W = 1200;
const H = 675;
const NUM = "N9, SC";
const TXT = "N7, SC";

/** Thư viện vẽ là file nhị phân theo từng máy chủ: chỉ nạp khi cần để web vẫn chạy nếu nó hỏng. */
let kit = null;
async function loadKit() {
  if (kit) return kit;
  const canvas = require('@napi-rs/canvas');
  [['nunito-700.ttf', 'N7'], ['nunito-900.ttf', 'N9'], ['noto-sc-700.ttf', 'SC'], ['ma-shan-zheng.ttf', 'MA']]
    .forEach(([file, name]) => canvas.GlobalFonts.registerFromPath(path.join(KIT, file), name));
  const icons = {};
  for (const k of ['book', 'hand', 'ear', 'speak', 'cards', 'trophy', 'write', 'pencil']) icons[k] = await canvas.loadImage(path.join(KIT, `i-${k}.png`));
  kit = { ...canvas, icons, teacher: await canvas.loadImage(path.join(KIT, 'teacher.webp')) };
  return kit;
}

/* ---------- Đọc file bài học ---------- */

const MAX_IMAGE = 2_500_000; // độ dài base64 của 1 hình
const MAX_IMAGES = 60;
const isImage = (b64) => {
  if (b64.startsWith('/9j/') || b64.startsWith('iVBOR')) return true;
  return b64.startsWith('UklG') && Buffer.from(b64.slice(0, 16), 'base64').toString('latin1', 8, 12) === 'WEBP';
};

/** Đọc file, thay mỗi hình nhúng bằng dấu @@IMGn@@ và bỏ âm thanh, để không giữ cả chục MB trong bộ nhớ. */
async function readPage(stream) {
  const images = [];
  let text = '';
  let run = [];
  let runLen = 0;
  let size = 0;
  const flush = () => {
    if (!runLen) return;
    const s = run.join('');
    if (runLen < 300) text += s;
    else if (runLen <= MAX_IMAGE && images.length < MAX_IMAGES && isImage(s)) {
      text += `@@IMG${images.length}@@`;
      images.push(s);
    }
    run = [];
    runLen = 0;
  };
  stream.setEncoding('utf8');
  for await (const chunk of stream) {
    for (const m of chunk.matchAll(/([A-Za-z0-9+/=]+)|([^A-Za-z0-9+/=]+)/g)) {
      if (m[1]) {
        // Đoạn quá dài (âm thanh, video) chỉ cần nhớ độ dài.
        if (runLen <= MAX_IMAGE) run.push(m[1]);
        runLen += m[1].length;
      } else {
        flush();
        text += m[2];
      }
    }
    size += chunk.length;
    if (text.length > 4_000_000 || size > 80_000_000) { stream.destroy(); break; }
  }
  flush();
  return { text: text.replace(/\\"/g, '"').replace(/\\\//g, '/'), images };
}

const HAN = /[\u4e00-\u9fff]/;
const bare = (py) => py.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]/g, '');
const goodWord = (w) => !/^(tính|danh|động|phó|đại|số|lượng|trợ|liên|giới)$/i.test(w.vi) && w.vi.length <= 24 && !/[?·:]|\bvideo\b|^off$|^từ trong/i.test(w.vi) && w.zh.length <= 5;

/** Hình trong bài: { data, word } - word là từ vựng ứng với hình (biết được qua tên hình trong file), hoặc null. */
function findPictures({ text, images }, vocab) {
  const byZh = new Map(vocab.map((w) => [w.zh, w]));
  const byPy = new Map();
  vocab.forEach((w) => { const k = bare(w.py); byPy.set(k, byPy.has(k) ? null : w); });
  const posters = [...text.matchAll(/<script[^>]*\bid="pst"[^>]*>[\s\S]*?<\/script>/g)].map((m) => [m.index, m.index + m[0].length]);
  const seen = new Set();
  const pics = [];
  images.forEach((data, i) => {
    const tag = `@@IMG${i}@@`;
    const at = text.indexOf(tag);
    const print = `${data.length}:${data.slice(400, 460)}`;
    if (at < 0 || seen.has(print) || posters.some(([a, b]) => at > a && at < b)) return;
    seen.add(print);
    const before = text.slice(Math.max(0, at - 220), at);
    const near = before.slice(before.lastIndexOf('<') + 1);
    const after = text.slice(at + tag.length, at + tag.length + 90).split('>')[0];
    if (/logo|brand/i.test(near) || /alt="[^"]*(HSK|Royal|logo)/i.test(near + after)) return;
    const key = (before.match(/["']?([\w\u4e00-\u9fff-]{1,30})["']?\s*:\s*\[?\s*["'][^"']{0,40}$/) || [])[1] || '';
    const alt = ((near + after).match(/\balt="([^"]{1,20})"/) || [])[1] || '';
    let word = byZh.get(key) || byZh.get(alt) || (key.length > 2 && byPy.get(key.toLowerCase())) || null;
    if (!word && key.length > 2 && !HAN.test(key)) {
      // Từ trỏ tới hình bằng tên: {'飞机':'plane'}, {"hz":"飞机", ..., "img":"plane"} hoặc ["飞机","fēijī","máy bay","plane"]:
      // lấy từ đứng gần nhất phía trước tên hình, không có thì từ đầu tiên phía sau.
      const words = (s) => [...s.matchAll(/["']([\u4e00-\u9fff]{1,5})["']/g)].map((m) => m[1]);
      for (const m of text.matchAll(new RegExp(`([\\[{][^\\[\\]{}]{0,400})["']${key}["']([^\\[\\]{}]{0,200})`, 'g'))) {
        const zh = words(m[1]).pop() || words(m[2])[0];
        // Từ không rõ nghĩa thì bỏ chú thích, không gán nhầm sang từ khác.
        if (zh) { word = byZh.get(zh) || null; break; }
      }
    }
    pics.push({ data, word });
  });
  return pics;
}

/** Ảnh chụp thật chiếm kín khung; bảng / trang sách quét thì phần lớn là nền trắng: không dùng khi không có chú thích. */
async function openPicture(k, pic) {
  try {
    const img = await k.loadImage(Buffer.from(pic.data, 'base64'));
    const ratio = img.width / img.height;
    if (img.width < 90 || img.height < 90 || ratio < 0.45 || ratio > 2.1) return null;
    const c = k.createCanvas(24, 24);
    const x = c.getContext('2d');
    x.drawImage(img, 0, 0, 24, 24);
    const px = x.getImageData(0, 0, 24, 24).data;
    let blank = 0;
    for (let i = 0; i < px.length; i += 4) if (px[i + 3] < 30 || (px[i] > 243 && px[i + 1] > 243 && px[i + 2] > 243)) blank += 1;
    return { img, word: pic.word, full: blank / 576 < 0.3 };
  } catch (e) {
    return null;
  }
}

/** Tính năng có thật trong file: chỉ ghi lên ảnh những gì dò thấy. */
function findFeatures(text) {
  return [
    ['ear', 'Nghe', /speechSynthesis|new Audio\(|<audio|audio\/(mpeg|mp3|ogg|wav)/i],
    ['speak', 'Luyện nói', /SpeechRecognition|getUserMedia|MediaRecorder/],
    ['cards', 'Thẻ ghi nhớ', /flash-?card|thẻ ghi nhớ|thẻ từ/i],
    ['write', 'Tập viết', /HanziWriter|tập viết|luyện viết/i],
    ['trophy', 'Chấm điểm', /\bscore\b|chấm điểm|kiểm tra đáp án|nộp bài|\bđiểm:/i]
  ].filter(([, , re]) => re.test(text)).slice(0, 4).map(([icon, label]) => ({ icon, label }));
}

/* ---------- Chữ trên ảnh ---------- */

/** "Bài 2: 我叫李文 - Tôi tên là Lý Văn" -> { no, zh, vi, topic } */
function parseTitle(title) {
  let s = String(title || '').replace(/_+/g, ' ').replace(/\s+/g, ' ').trim();
  const m = s.match(/^(bài|unit|lesson)\s*(\d+)\s*[:：.\-–]?\s*/i);
  const no = m ? `${m[1].toUpperCase()} ${m[2]}` : '';
  if (m) s = s.slice(m[0].length);
  // File gộp nhiều bài ("Lesson 1: 国家 - Quốc gia Lesson 2: ..."): lấy phần đầu làm tên.
  s = s.replace(/^lesson\s*\d+\s*[:：.\-–]?\s*/i, '').split(/\s+lesson\s*\d+\s*[:：]/i)[0];
  // Số thứ tự kiểu "爱好（三）：舞蹈" không phải tên bài.
  s = s.replace(/（[一二三四五六七八九十]）[:：]/g, '，').replace(/（[一二三四五六七八九十]）/g, '');
  const topic = /chủ đề/i.test(s);
  const zh = (s.match(/[“"]?[\u4e00-\u9fff][\u4e00-\u9fff，,。？！、…“”"\s]*/) || [''])[0].replace(/[\s,，。"]+$/, '').trim();
  const vi = (zh ? s.replace(zh, ' ') : s).replace(/\s+/g, ' ')
    .replace(/^[\s.,。:：\-–—]+|[\s.,。:：\-–—]+$/g, '').replace(/\s+([?!.,])/g, '$1')
    .replace(/^học tiếng trung:?\s*/i, '').replace(/^(theo )?chủ đề:?\s*/i, '').trim();
  return { no, zh, vi, topic };
}

// Từ hỏi, đại từ, liên từ: chỉ chọn làm từ chính khi không còn từ nào khác.
const DULL = new Set('什么 怎么 怎么样 可以 我们 你们 他们 她们 咱们 这儿 那儿 哪儿 这里 那里 哪里 这个 那个 哪个 多少 没有 因为 所以 但是 虽然 还是 不是 一个 一下 已经 如果 可是 而且 或者 为了 这样 那么 这么 的时候'.split(' '));
const tokens = (s) => String(s).toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);

/** Từ chính in lớn màu đỏ: từ dài nhất có trong câu tên bài; tên chỉ có tiếng Việt thì tìm từ có nghĩa trùng với tên. */
function mainWord(t, vocab) {
  const fits = vocab.filter((w) => w.zh.length <= 4);
  if (t.zh) {
    const score = (w) => (DULL.has(w.zh) ? 0 : w.zh.length);
    return fits.filter((w) => w.zh.length >= 2 && t.zh.includes(w.zh))
      .sort((a, b) => score(b) - score(a) || t.zh.indexOf(b.zh) - t.zh.indexOf(a.zh))[0] || null;
  }
  const name = ` ${tokens(t.vi).join(' ')} `;
  const same = fits.filter((w) => name.includes(` ${tokens(w.vi).join(' ')} `));
  const score = (w) => tokens(w.vi).length * 2 + Math.min(w.zh.length, 2) - (DULL.has(w.zh) || /^(anh|bạn|cô|tôi|có|là|ở|đã|đến)$/i.test(w.vi) ? 5 : 0);
  if (same.length) return same.sort((a, b) => score(b) - score(a))[0];
  return fits.find((w) => w.zh.length >= 2 && !DULL.has(w.zh)) || fits[0] || null;
}

const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
const clean = (s) => cap(String(s || '').replace(/["“”‘’]/g, '').replace(/\s+/g, ' ').replace(/[.;:,\s]+$/, '').trim());

function bullets({ facts, words, workbook, photos, features }) {
  const fit = (s) => s.length >= 8 && s.length <= 38;
  const first = [
    ...facts.goals.map((g) => clean(g.replace(/^(Nghe hiểu, đọc hiểu và|Nghe hiểu và|Nghe hiểu|Nắm được|Hiểu và biết)\s+/i, ''))),
    ...facts.scenes.filter((s) => !/^(và|bài)\s/i.test(s)).map((s) => (/^truyện/i.test(s) ? cap(s) : `Hội thoại: ${s}`)),
    ...facts.grammar.map((g) => clean(`Ngữ pháp: ${g.split(/\s*:\s+|\s\(/)[0]}`))
  ].find(fit);
  return [
    first,
    words.length >= 3 && !workbook ? 'Có pinyin & nghĩa tiếng Việt' : '',
    workbook ? 'Bài tập theo từng phần của sách' : '',
    photos ? 'Hình ảnh minh hoạ dễ hiểu' : '',
    features.some((f) => f.icon === 'trophy') ? 'Làm bài xong biết điểm ngay' : '',
    'Học và làm bài ngay trên web'
  ].filter(Boolean).slice(0, 3);
}

/* ---------- Vẽ ---------- */

function rounded(x, l, t, w, h, r) { x.beginPath(); x.roundRect(l, t, w, h, r); }
function shadow(x, blur, dy, color = 'rgba(0,0,0,.18)') { x.shadowBlur = blur; x.shadowOffsetY = dy; x.shadowColor = color; }
const noShadow = (x) => shadow(x, 0, 0, 'transparent');

/** Cỡ chữ lớn nhất (từ `size` xuống `min`) mà dòng chữ vẫn lọt bề ngang. */
function fitFont(x, text, family, size, min, room) {
  let s = size;
  do { x.font = `${s}px ${family}`; s -= 1; } while (x.measureText(text).width > room && s >= min);
  return s + 1;
}
/** Cắt bớt cho vừa khi đã ở cỡ nhỏ nhất. */
function clip(x, text, room) {
  if (x.measureText(text).width <= room) return text;
  let s = text;
  while (s.length > 1 && x.measureText(`${s}…`).width > room) s = s.slice(0, -1);
  return `${s.trimEnd()}…`;
}
function wrap(x, text, room) {
  const lines = [];
  text.split(' ').forEach((w) => {
    const last = lines[lines.length - 1];
    if (last !== undefined && x.measureText(`${last} ${w}`).width <= room) lines[lines.length - 1] = `${last} ${w}`;
    else lines.push(w);
  });
  if (lines.length !== 2) return lines;
  // Hai dòng dài gần bằng nhau, không để rơi một chữ lẻ xuống dòng dưới.
  const words = text.split(' ');
  let best = lines;
  const longest = (pair) => Math.max(...pair.map((l) => x.measureText(l).width));
  for (let i = 1; i < words.length; i += 1) {
    const pair = [words.slice(0, i).join(' '), words.slice(i).join(' ')];
    if (longest(pair) < longest(best)) best = pair;
  }
  return best;
}
/** Tên bài: tối đa 2 dòng; dài quá thì nhỏ chữ, vẫn dài thì 3 dòng. */
function titleLines(x, text, room) {
  for (const [size, max] of [[47, 2], [42, 2], [37, 2], [33, 3], [29, 3]]) {
    x.font = `${size}px ${NUM}`;
    const lines = wrap(x, text, room);
    if (lines.length <= max && lines.every((l) => x.measureText(l).width <= room)) return { size, lines };
  }
  const lines = wrap(x, text, room).slice(0, 3);
  lines[2] = clip(x, `${lines[2]} …`, room);
  return { size: 29, lines };
}

function drawBackground(k, x) {
  x.fillStyle = '#eaf8f7';
  x.fillRect(0, 0, W, H);
  [['M0 0H330C330 70 250 60 190 78S110 210 60 250 20 280 0 285Z', '#c4ebe5'],
    ['M0 460C60 460 40 560 90 590S230 610 255 675H0Z', '#c4ebe5'],
    ['M690 0H1200V675H610C600 560 690 540 700 440S790 230 740 150 700 60 690 0Z', '#fdf0d2'],
    ['M1000 0H1200V260C1170 200 1090 190 1060 130S1010 60 1000 0Z', '#fde2a5']
  ].forEach(([d, color]) => { x.fillStyle = color; x.fill(new k.Path2D(d)); });
}

function drawLeft(k, x, d) {
  const L = 62;
  const room = 520;
  x.textBaseline = 'alphabetic';
  x.textAlign = 'left';
  // Khoá + số bài
  const pillSize = fitFont(x, d.pill, NUM, 23, 16, room - 90);
  const pill = clip(x, d.pill, room - 90);
  const pw = x.measureText(pill).width + 84;
  shadow(x, 12, 4, 'rgba(0,0,0,.13)');
  x.fillStyle = '#fff'; rounded(x, L, 48, pw, 50, 25); x.fill();
  noShadow(x);
  x.fillStyle = '#fdc873'; rounded(x, L + 3, 51, pw - 6, 44, 22); x.fill();
  x.drawImage(k.icons.book, L + 20, 59, 28, 28);
  x.fillStyle = '#111';
  x.fillText(pill, L + 58, 73 + pillSize * 0.36);
  // Tên bài
  let y = 112;
  const title = titleLines(x, d.title, room);
  x.font = `${title.size}px ${NUM}`;
  title.lines.forEach((line) => { x.fillText(line, L, y + title.size); y += title.size * 1.2; });
  // Chữ Hán + pinyin
  x.fillStyle = '#dc4b36';
  if (d.zh) {
    const big = d.zh.length <= 3 ? 90 : 66;
    const gap = 16;
    const pinyin = d.py ? `(${d.py})` : '';
    let size = big + 1;
    let pySize = 0;
    let used;
    do {
      size -= 2;
      pySize = Math.max(22, Math.round(size * (d.zh.length <= 3 ? 0.54 : 0.5)));
      x.font = `${pySize}px ${NUM}`;
      const pyWidth = pinyin ? x.measureText(pinyin).width + gap : 0;
      x.font = `${size}px MA, SC`;
      used = x.measureText(d.zh).width + pyWidth;
    } while (used > room && size > 26);
    const base = y + 6 + size * 0.95;
    const text = clip(x, d.zh, room);
    x.fillText(text, L, base);
    const zhWidth = x.measureText(text).width;
    if (pinyin && used <= room) { x.font = `${pySize}px ${NUM}`; x.fillText(pinyin, L + zhWidth + gap, base - size * 0.06); }
    y = base + size * 0.17;
  }
  x.fillStyle = '#111';
  if (d.sub) {
    const s = fitFont(x, `(${d.sub})`, TXT, 26, 18, room);
    x.fillText(clip(x, `(${d.sub})`, room), L, y + s);
    y += s * 1.3;
  }
  // Các ý chính: chừa chỗ cho dải đỏ phía dưới
  y += 14;
  const step = 37;
  const count = Math.max(0, Math.min(d.bullets.length, Math.floor((522 - y) / step)));
  d.bullets.slice(0, count).forEach((b) => {
    x.fillStyle = '#4fae86';
    x.beginPath(); x.arc(L + 13, y + 15, 13, 0, Math.PI * 2); x.fill();
    x.strokeStyle = '#fff'; x.lineWidth = 3.2; x.lineCap = 'round'; x.lineJoin = 'round';
    x.beginPath(); x.moveTo(L + 7.5, y + 15.5); x.lineTo(L + 11.5, y + 19.5); x.lineTo(L + 18.5, y + 11); x.stroke();
    x.fillStyle = '#111';
    const s = fitFont(x, b, TXT, 24, 18, room - 40);
    x.fillText(clip(x, b, room - 40), L + 38, y + 15 + s * 0.35);
    y += step;
  });
  // Dải đỏ
  shadow(x, 20, 8, 'rgba(0,0,0,.2)');
  x.fillStyle = '#fff'; rounded(x, 46, 529, 548, 112, 26); x.fill();
  noShadow(x);
  const red = x.createLinearGradient(50, 0, 590, 0);
  red.addColorStop(0, '#c9222a'); red.addColorStop(1, '#e5473a');
  x.fillStyle = red; rounded(x, 50, 533, 540, 104, 22); x.fill();
  x.drawImage(k.icons.hand, 68, 543, 34, 34);
  x.fillStyle = '#fff';
  x.font = `30px ${NUM}`;
  x.fillText('BÀI HỌC TƯƠNG TÁC', 110, 571);
  let fx = 70;
  const chips = d.features.length ? d.features : [{ icon: 'pencil', label: 'Học và làm bài ngay trên web' }];
  x.font = `16.5px ${NUM}`;
  chips.forEach((f) => {
    const w = x.measureText(f.label).width + 46;
    x.fillStyle = '#fff'; rounded(x, fx, 588, w, 32, 16); x.fill();
    x.drawImage(k.icons[f.icon], fx + 10, 594, 20, 20);
    x.fillStyle = '#a3161d';
    x.fillText(f.label, fx + 34, 610);
    fx += w + 8;
  });
}

function drawTeacher(k, x) {
  const h = 318;
  const w = h * (k.teacher.width / k.teacher.height);
  x.drawImage(k.teacher, W + 34 - w, H + 4 - h, w, h);
}

/** Ô hình: ảnh kín khung thì cắt cho đầy ô, hình vẽ nền trắng/trong thì giữ trọn hình trên nền trắng. */
function drawTile(x, pic, l, t, s, label, tall) {
  const h = tall ? s * 1.32 : s * 0.95;
  shadow(x, 14, 7);
  x.fillStyle = '#fff'; rounded(x, l, t, s, h, 26); x.fill();
  noShadow(x);
  x.save();
  rounded(x, l + 4, t + 4, s - 8, h - 8, 22); x.clip();
  const { img } = pic;
  const box = pic.full ? [l + 4, t + 4, s - 8, h - 8] : [l + 14, t + 12, s - 28, h - 24 - (label ? 14 : 0)];
  const scale = (pic.full ? Math.max : Math.min)(box[2] / img.width, box[3] / img.height);
  const [iw, ih] = [img.width * scale, img.height * scale];
  // Ảnh dọc bị cắt thì giữ phần trên (khuôn mặt).
  x.drawImage(img, box[0] + (box[2] - iw) / 2, box[1] + (box[3] - ih) * (pic.full ? 0.25 : 0.5), iw, ih);
  x.restore();
  if (!label) return;
  x.textAlign = 'center';
  x.font = '24px SC'; const a = x.measureText(label.zh).width;
  x.font = `16px ${TXT}`; const b = x.measureText(label.py).width;
  x.font = `14px ${TXT}`; const vi = clip(x, `(${cap(label.vi)})`, s + 10); const c = x.measureText(vi).width;
  const w = Math.max(a, b, c) + 24;
  const left = Math.min(l + s + 12 - w, W - 8 - w);
  const top = t + h - 40;
  shadow(x, 9, 4, 'rgba(0,0,0,.13)');
  x.fillStyle = '#fbc67a'; rounded(x, left, top, w, 74, 12); x.fill();
  noShadow(x);
  x.fillStyle = '#fff'; rounded(x, left + 2.5, top + 2.5, w - 5, 69, 10); x.fill();
  x.fillStyle = '#111';
  x.font = '24px SC'; x.fillText(label.zh, left + w / 2, top + 28);
  x.font = `16px ${TXT}`; x.fillText(label.py, left + w / 2, top + 47);
  x.font = `14px ${TXT}`; x.fillText(vi, left + w / 2, top + 64);
  x.textAlign = 'left';
}

const TILES = [[612, 64, 180], [808, 64, 180], [1004, 64, 164], [612, 352, 180], [808, 352, 180], [1004, 352, 164]];
const TILES_FOUR = [[640, 64, 220], [910, 64, 220], [640, 356, 220], [910, 356, 220]];
const TILES_TEACHER = [[612, 40, 172], [806, 40, 172], [1000, 40, 160], [612, 262, 172], [806, 262, 150]];

/** Khung "Từ mới trong bài". */
function drawWords(k, x, words, teacher) {
  const [l, w] = teacher ? [622, 318] : [634, 510];
  const t = 34;
  const h = 590;
  shadow(x, 34, 16, 'rgba(0,0,0,.2)');
  x.fillStyle = '#1d2a3a'; rounded(x, l, t, w, h, 30); x.fill();
  noShadow(x);
  x.fillStyle = '#fff';
  x.font = `${teacher ? 18 : 21}px ${NUM}`;
  const cap1 = 'TỪ MỚI TRONG BÀI';
  const cw = x.measureText(cap1).width + 32;
  x.drawImage(k.icons.book, l + (w - cw) / 2, t + 13, 24, 24);
  x.fillText(cap1, l + (w - cw) / 2 + 32, t + 33);
  const [sl, st, sw, sh] = [l + 12, t + 50, w - 24, h - 62];
  x.fillStyle = '#fff'; rounded(x, sl, st, sw, sh, 20); x.fill();
  const rows = words.slice(0, 5);
  const rh = sh / rows.length;
  const zhRoom = teacher ? 112 : 176;
  rows.forEach((v, i) => {
    const top = st + i * rh;
    const mid = top + rh / 2;
    if (i) { x.fillStyle = '#e3ebe9'; x.fillRect(sl + 16, top - 1, sw - 32, 2); }
    x.fillStyle = '#16263a';
    x.textAlign = 'center';
    const zs = fitFont(x, v.zh, 'SC', teacher ? 40 : 50, 20, zhRoom - 10);
    x.fillText(v.zh, sl + 14 + zhRoom / 2, mid + zs * 0.36);
    x.textAlign = 'left';
    const tl = sl + zhRoom + 28;
    const room = sl + sw - 12 - tl;
    x.fillStyle = '#c9222a';
    fitFont(x, v.py, TXT, teacher ? 22 : 27, 15, room);
    x.fillText(clip(x, v.py, room), tl, mid - 5);
    x.fillStyle = '#33424f';
    const vi = cap(v.vi);
    fitFont(x, vi, TXT, teacher ? 19 : 23, 14, room);
    x.fillText(clip(x, vi, room), tl, mid + 25);
  });
}

/** Bài không dò được cả hình lẫn từ mới: một thẻ lớn với chữ Hán của tên bài. */
function drawCard(x, d) {
  const text = d.zh || '学中文';
  shadow(x, 24, 10);
  x.fillStyle = '#fff'; rounded(x, 640, 60, 500, 230, 34); x.fill();
  noShadow(x);
  x.strokeStyle = '#fbc67a'; x.lineWidth = 4; rounded(x, 650, 70, 480, 210, 28); x.stroke();
  x.fillStyle = '#dc4b36';
  x.textAlign = 'center';
  const s = fitFont(x, text, 'MA, SC', 120, 30, 440);
  x.fillText(clip(x, text, 440), 890, 178 + s * 0.34);
  x.textAlign = 'left';
}

/** Chọn hình: ưu tiên hình có từ vựng đi kèm; không có thì dùng ảnh chụp trong bài (không chú thích). */
async function choosePictures(k, pics) {
  const out = [];
  const used = new Set();
  for (const p of pics.filter((q) => q.word && goodWord(q.word))) {
    if (used.has(p.word.zh)) continue;
    const o = await openPicture(k, p);
    if (o) { used.add(p.word.zh); out.push(o); }
    if (out.length >= 6) break;
  }
  if (out.length >= 4) return { pictures: out, labelled: true };
  const photos = [];
  for (const p of pics) {
    const o = await openPicture(k, p);
    if (o && o.full) photos.push(o);
    if (photos.length >= 6) break;
  }
  return photos.length >= 4 ? { pictures: photos, labelled: false } : { pictures: [], labelled: false };
}

/**
 * Vẽ ảnh bìa. page = { text, images }; words = từ mượn từ bài giáo trình tương ứng (cho sách bài tập).
 * Trả về Buffer JPEG 1200x675.
 */
async function render({ title, courseName = '', order = 0, workbook = false, page, words = [] }) {
  const k = await loadKit();
  const facts = seo.extractFacts(page.text);
  const t = parseTitle(title);
  const own = facts.vocab.filter(goodWord);
  const vocab = own.length >= 3 ? own : words.filter(goodWord);
  const { pictures, labelled } = await choosePictures(k, findPictures(page, own));
  const features = findFeatures(page.text);
  const main = mainWord(t, vocab);
  const course = courseName.replace(/\s+/g, ' ').trim();
  const topic = t.topic || /chủ đề/i.test(course);
  const zh = main ? main.zh : t.zh;
  const vi = t.vi || t.zh || t.no || String(title);
  const d = {
    pill: (topic || !course ? 'Học tiếng Trung online' : [course, t.vi || t.zh ? t.no : ''].filter(Boolean).join(' · ')).toUpperCase(),
    title: (topic ? `Chủ đề ${vi}` : vi).toUpperCase(),
    zh,
    py: main ? main.py : '',
    sub: main ? (t.zh && t.zh !== main.zh ? t.zh : cap(main.vi)) : '',
    features,
    bullets: bullets({ facts, words: vocab, workbook, photos: pictures.length > 0, features })
  };
  // Cô giáo xuất hiện xen kẽ giữa các bài cho đỡ lặp.
  const teacher = order % 2 === 0;
  const canvas = k.createCanvas(W, H);
  const x = canvas.getContext('2d');
  drawBackground(k, x);
  drawLeft(k, x, d);
  if (pictures.length) {
    const spots = (teacher ? TILES_TEACHER : pictures.length < 5 ? TILES_FOUR : TILES).slice(0, pictures.length);
    if (teacher) drawTeacher(k, x);
    // Vẽ hết ô rồi mới tới thẻ của ô sau: đi từ trên xuống nên thẻ không bị ô khác đè.
    spots.forEach(([l, top, s], i) => drawTile(x, pictures[i], l, top, s, labelled ? pictures[i].word : null, !labelled && !teacher && pictures.length > 4));
  } else if (vocab.length >= 3) {
    const list = [...vocab.filter((w) => w.zh.length >= 2), ...vocab.filter((w) => w.zh.length < 2)].slice(0, 5);
    if (teacher) drawTeacher(k, x);
    drawWords(k, x, vocab.filter((w) => list.includes(w)), teacher);
  } else {
    drawTeacher(k, x);
    drawCard(x, d);
  }
  const kind = pictures.length ? (labelled ? 'hình + từ' : 'ảnh') : vocab.length >= 3 ? 'từ mới' : 'thẻ';
  return { buffer: await canvas.encode('jpeg', 88), kind };
}

/* ---------- Dùng cho 1 bài trong hệ thống ---------- */

const isAuto = (lesson) => !!lesson.coverAuto && lesson.coverAuto === lesson.coverUrl;
/** Được phép tự vẽ: bài chưa có ảnh (và admin không chủ động xoá), hoặc ảnh đang là ảnh máy vẽ. */
const mayDraw = (lesson) => (lesson.coverUrl ? isAuto(lesson) : !lesson.coverOff);

async function openLessonPage(lessonId) {
  const pages = (await db.findWhere('htmlPages', (p) => p.lessonId === lessonId && p.fileKey && p.published !== false))
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  if (!pages.length) return null;
  const file = await storage.openHtmlPage(pages[0].id, pages[0].fileKey);
  return file ? readPage(file) : null;
}

/** Sách bài tập thường không có danh sách từ: lấy từ mới của đúng bài đó trong giáo trình. */
async function textbookWords(lesson, parentId) {
  const { no } = parseTitle(lesson.title);
  if (!no) return [];
  const twin = (await db.findWhere('lessons', (l) => l.levelId === parentId && l.published !== false && parseTitle(l.title).no === no))[0];
  const page = twin && await openLessonPage(twin.id);
  return page ? seo.extractFacts(page.text).vocab : [];
}

// Vẽ lần lượt từng bài: tải nhiều file cùng lúc không làm máy chủ hết bộ nhớ.
let queue = Promise.resolve();
function inTurn(job) {
  const run = queue.then(job);
  queue = run.catch(() => {});
  return run;
}

/**
 * Vẽ và gắn ảnh bìa cho 1 bài. Trả về bài học mới nhất, hoặc null nếu bài chưa có file HTML.
 * force: admin bấm nút, vẽ đè cả khi đã xoá ảnh trước đó (không bao giờ đè ảnh tự tải lên trừ khi force).
 */
function autoCover(lessonId, { force = false } = {}) {
  return inTurn(async () => {
    const lesson = await db.find('lessons', lessonId);
    if (!lesson || (!force && !mayDraw(lesson))) return lesson;
    const page = await openLessonPage(lesson.id);
    if (!page) return null;
    const level = await db.find('levels', lesson.levelId);
    // Mẫu bìa vẽ sẵn dành cho bài tiếng Trung: bài dạy tiếng Việt chỉ vẽ khi admin bấm nút.
    if (!force && level && level.type === 'VIET') return lesson;
    const parentId = level ? workbookParentId(level, await db.all('levels')) : null;
    const workbook = !!parentId;
    const words = workbook ? await textbookWords(lesson, parentId) : [];
    const { buffer } = await render({ title: lesson.title, courseName: level ? level.name : '', order: Number(lesson.order) || 0, workbook, page, words });
    const { url } = await storage.saveCover(buffer, 'bia-tu-dong.jpg', 'image/jpeg');
    // Trong lúc vẽ, admin có thể vừa tải ảnh của mình lên: đọc lại, ảnh của họ được giữ.
    const now = await db.find('lessons', lessonId);
    if (!now || (!force && !mayDraw(now)) || (force && now.coverUrl !== lesson.coverUrl)) return now;
    return db.update('lessons', lessonId, { coverUrl: url, coverAuto: url, coverOff: false });
  });
}

/** Chạy nền sau khi tải file / đổi tên bài; lỗi chỉ ghi log. */
const autoCoverLater = (lessonId) => { autoCover(lessonId).catch((e) => console.error('[lesson-cover]', e.message)); };

module.exports = { loadKit, autoCover, autoCoverLater, isAuto, mayDraw, render, readPage };
