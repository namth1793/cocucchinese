/**
 * Viết sẵn "Mô tả ngắn" (thẻ mô tả trên Google) và "Nội dung / giới thiệu" cho 1 bài học.
 *
 * Nguồn chữ là NỘI DUNG THẬT của file HTML trong bài: từ vựng, mục tiêu, ngữ pháp dò được trong file.
 * - Chưa có OPENAI_API_KEY: ghép câu theo khung từ dữ liệu đó.
 * - Có khoá: AI tìm các trang đang đứng top cùng chủ đề để tham khảo ý người học hay tìm, rồi viết mới
 *   (không chép). AI lỗi thì quay về cách trên.
 *
 * Chữ admin tự viết luôn được giữ: chỉ điền ô trống / ô chép lại y tên bài, hoặc ô do máy viết mà tên bài
 * vừa đổi (nhận ra nhờ lesson.autoSeo).
 *
 * Biến môi trường: OPENAI_API_KEY, OPENAI_WRITE_MODEL (mặc định gpt-4o-mini), OPENAI_BASE_URL (tuỳ chọn).
 */
const crypto = require('crypto');
const db = require('../db');
const storage = require('../storage');

const API = (process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1').replace(/\/$/, '');
const isConfigured = () => !!process.env.OPENAI_API_KEY;
const AI_TIMEOUT = 45000;
const MAX_TEXT = 3_000_000; // chữ còn lại của 1 file sau khi bỏ ảnh / âm thanh nhúng
const DESC_MAX = 158;

const squash = (s) => String(s || '').replace(/\s+/g, ' ').trim();
const hash = (s) => crypto.createHash('sha1').update(String(s || '')).digest('hex').slice(0, 16);

/* ---------- Đọc file bài học ---------- */

const isB64 = (c) => (c >= 65 && c <= 90) || (c >= 97 && c <= 122) || (c >= 47 && c <= 57) || c === 43 || c === 61;

/** Đọc file HTML, bỏ ngay các đoạn base64 dài (ảnh, âm thanh) để không giữ hàng chục MB trong bộ nhớ. */
async function readLessonText(stream) {
  let out = '';
  let tail = '';
  stream.setEncoding('utf8');
  for await (const chunk of stream) {
    const s = tail + chunk;
    // Giữ lại đoạn cuối có thể là base64 đang dở; phần base64 đã dài thì cắt bớt, chỉ cần nhớ là "đang dở".
    // (Dò lùi từng ký tự: dùng regex neo cuối chuỗi ở đây sẽ rất chậm với file vài chục MB.)
    let cut = s.length;
    while (cut > 0 && isB64(s.charCodeAt(cut - 1))) cut -= 1;
    const run = s.slice(cut);
    out += s.slice(0, cut).replace(/[A-Za-z0-9+/=]{300,}/g, '');
    tail = run.length > 600 ? run.slice(0, 600) : run;
    if (out.length > MAX_TEXT) { stream.destroy(); break; }
  }
  return tail.length < 300 ? out + tail : out;
}

const PINYIN = /^[a-zA-Zāáǎàēéěèīíǐìōóǒòūúǔùüǖǘǚǜńňǹ'’·\- ]{1,40}$/;
const TONE = /[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/;
// Nhãn từ loại / ghi chú nằm xen giữa pinyin và nghĩa trong một số file: không phải nghĩa của từ.
const POS_TAGS = 'dt|đgt|tt|pht|đt|st|sl|lt|gt|lit|trt|thn|tht|cn|adj|adv|đại|phó|trợ|số|lượng|liên|giới|thán|năng nguyện|cụm|từ|tr|đtnn|[a-z]\\d*';
const POS = new RegExp(`^[\\s./,;·()-]*(?:(?:${POS_TAGS})(?:[\\s./,;·()-]+|$))+$|^(danh|động|tính|phó|đại|số|lượng|trợ|liên|giới|thán|phương vị|năng nguyện|hư) từ|^(cụm (từ|hỏi|hay|động|danh)|từ mới|từ ghép|nét |bộ |tên riêng$|ngữ khí|ngữ tố|hậu tố)`, 'i');
const STR = `"((?:[^"\\\\\\n]|\\\\.){0,160})"|'((?:[^'\\\\\\n]|\\\\.){0,160})'`;

/** Nghĩa ngắn gọn: bỏ phần trong ngoặc và các nghĩa phụ. */
function shortMeaning(vi) {
  const s = squash(String(vi).replace(/\\n|\\t/g, ' ').replace(/<[^>]*>/g, '').replace(/\([^)]*\)/g, '')).split(/\s*[;,/=→:]\s*/)[0].replace(/^[.…\s]+|[.!…]+$/g, '');
  return s.trim();
}

/** Dò các bộ "chữ Hán, pinyin, nghĩa" (dạng object hoặc mảng), mục tiêu bài và tên điểm ngữ pháp trong file. */
function extractFacts(raw) {
  const text = String(raw || '').replace(/\\"/g, '"').replace(/\\\//g, '/');
  const vocab = [];
  const seen = new Set();
  const head = /["']([\u4e00-\u9fff]{1,6})["']\s*,\s*(?:["']?\w+["']?\s*:\s*)?["']([^"'\n]{1,40})["']\s*,/g;
  const str = new RegExp(STR, 'g');
  for (let m = head.exec(text); m && vocab.length < 80; m = head.exec(text)) {
    const [, zh, py] = m;
    // Tên bài khoá (zt / vt) không phải từ mới.
    if (/["']zt["']\s*:\s*$/.test(text.slice(Math.max(0, m.index - 12), m.index))) continue;
    if (seen.has(zh) || /^[横竖撇捺提钩折]$/.test(zh) || !PINYIN.test(py) || (!TONE.test(py) && zh.length > 1)) continue;
    str.lastIndex = 0;
    const next = text.slice(head.lastIndex, head.lastIndex + 260).split(/[}\]]/)[0];
    // Bỏ tên khoá JSON ("vi":) rồi lấy chuỗi đầu tiên trông như nghĩa tiếng Việt.
    const values = [...next.replace(/["']\w+["']\s*:/g, '').matchAll(str)].map((x) => x[1] ?? x[2] ?? '').slice(0, 5);
    const vi = values.map((v) => (POS.test(v.trim()) || /HSK|YCT|cấp \d|danh sách/i.test(v) || /^[^\p{L}]*$/u.test(v) || /^\s*[\u4e00-\u9fff]/.test(v) ? '' : shortMeaning(v)))
      .find((v) => v && v.length <= 32 && !/[\u4e00-\u9fff<>{}\\]/.test(v) && !/^[a-z]+_|\d{3,}|\.(png|jpe?g|mp3|webp)/i.test(v) && !(TONE_ONLY.test(v)));
    if (!vi) continue;
    seen.add(zh);
    vocab.push({ zh, py: squash(py), vi });
  }

  const goals = [];
  for (const m of text.matchAll(/["']?\bobj["']?\s*:\s*\[([^\]]{5,1500})\]/g)) {
    for (const s of m[1].matchAll(str)) {
      const g = squash((s[1] ?? s[2] ?? '').split(' — ').pop()).replace(/[.;]+$/, '');
      if (g.length >= 8 && g.length <= 170 && !goals.includes(g)) goals.push(g);
    }
  }
  const grammar = [];
  const gi = text.search(/["']?\bgram["']?\s*:\s*\[/);
  if (gi >= 0) {
    for (const m of text.slice(gi, gi + 60000).matchAll(/["']id["']\s*:\s*["']g\d+["']\s*,\s*["']t["']\s*:\s*"([^"\n]{3,140})"/g)) {
      const g = squash(m[1].replace(/<[^>]*>/g, ''));
      if (!grammar.includes(g)) grammar.push(g);
    }
  }
  // Tên từng phần của bài: "Bài khóa 1 · 在机场 Ở sân bay" -> "ở sân bay", cho biết bài nói về chuyện gì.
  const scenes = [];
  for (const m of text.matchAll(/["']?\blt["']?\s*:\s*"([^"\n]{8,120})"/g)) {
    if (!/[·—]/.test(m[1])) continue;
    const v = squash(m[1].split(/\s[·—]\s/).pop().replace(/<[^>]*>|\([^)]*\)/g, '').replace(/[\u4e00-\u9fff，。？！、0-9]+/g, ' ')).replace(/^[\s:：.,+-]+|[\s:：.,+-]+$/g, '');
    if (v.length < 6 || v.length > 60 || !v.includes(' ') || /[?:+]|^hội thoại|HSK|YCT|bài mẫu|theo sách|mở rộng|bài thi/i.test(v)) continue;
    if (!scenes.some((x) => plain(x).includes(plain(v)) || plain(v).includes(plain(x)))) scenes.push(v);
  }
  return { vocab, goals: goals.slice(0, 6), grammar: grammar.slice(0, 6), scenes: scenes.slice(0, 4) };
}
// Chuỗi chỉ gồm âm tiết pinyin (VD câu ví dụ) thì không phải nghĩa tiếng Việt.
const TONE_ONLY = /[ǎěǐǒǔǖǘǚǜāēīōū]/;

/* ---------- Tên bài ---------- */

const plain = (s) => squash(s).toLowerCase().normalize('NFC').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
/** Lõi của tên / mô tả: bỏ "Bài 3:", "Học tiếng Trung (theo) chủ đề". */
const core = (s) => plain(s).replace(/^(bài|unit|lesson) \d+ ?/, '').replace(/^(học )?(tiếng trung )?(theo )?(chủ đề )?/, '').trim();

/** Mô tả bỏ trống, hoặc chỉ chép lại tên bài (cả tên hoặc nửa tiếng Việt) thì coi như chưa viết. */
function isPlaceholder(text, title) {
  const c = core(text);
  if (!c) return true;
  return [title, ...String(title || '').split(/\s*[-–—]\s+|\s+[-–—]\s*/)].some((t) => core(t) === c);
}

/** "Bài 2: 我叫李文 - Tôi tên là Lý Văn" -> { no: 2, zh, vi } */
function parseTitle(title) {
  let s = squash(title).replace(/_+/g, ' ');
  const no = (s.match(/^(?:bài|unit|lesson)\s*(\d+)/i) || [])[1] || '';
  s = s.replace(/^(?:bài|unit|lesson)\s*\d+\s*[:：.\-–]?\s*/i, '');
  const zh = (s.match(/[“"']?[\u4e00-\u9fff][\u4e00-\u9fff，。？！、“”"]*(?:和[“"]?[\u4e00-\u9fff]+[”"]?)?/) || [''])[0].replace(/[。]$/, '').trim();
  let vi = squash(zh ? s.replace(zh, '') : s).replace(/^[\s.。:：\-–—]+|[\s.:\-–—]+$/g, '').replace(/\s+([?!.,])/g, '$1');
  vi = vi.replace(/^học tiếng trung:?\s*/i, '').replace(/^(theo )?chủ đề\s*/i, '');
  const topic = /chủ đề/i.test(title);
  return { no, zh, vi: squash(vi), topic };
}

/* ---------- Ghép câu (không cần AI) ---------- */

/** Từ minh hoạ: ưu tiên từ 2 chữ trở lên, nghĩa ngắn; thiếu thì lấy thêm chữ đơn. */
function sampleWords(vocab, n) {
  const good = vocab.filter((w) => w.zh.length >= 2 && w.vi.length <= 20);
  const rest = vocab.filter((w) => !good.includes(w));
  const pick = [...good, ...rest].slice(0, n);
  return vocab.filter((w) => pick.includes(w));
}

const lowerFirst = (s) => (/^\p{Lu}[\p{Ll}\s]/u.test(s) ? s[0].toLowerCase() + s.slice(1) : s);
/** Ghép các ý cho tới khi chạm giới hạn, không cắt giữa ý. */
function joinWithin(items, room) {
  let out = '';
  items.forEach((x) => {
    const next = out ? `${out}, ${x}` : x;
    if (next.length <= room) out = next;
  });
  return out;
}

/**
 * Hai dòng mở đầu: từ khoá + tên bài (thẻ H1), rồi tóm tắt bài dạy gì. Không liệt kê từ mới.
 * Dùng cho cả mô tả trên Google lẫn đoạn đầu phần giới thiệu.
 */
function composeLead({ title, course, t, exam, facts }) {
  const byTopic = !course || /chủ đề/i.test(course);
  if (exam) {
    const where = byTopic || plain(title).includes(plain(course)) ? '' : ` (${course})`;
    return `${squash(title)}${where}: làm bài tiếng Trung online theo từng phần, nộp bài là biết điểm và xem lại câu sai để ôn đúng chỗ còn yếu.`;
  }
  const opener = byTopic ? 'Học tiếng Trung' : /tiếng trung/i.test(course) ? course : `Học tiếng Trung ${course}`;
  const start = (name) => (t.topic
    ? `Học tiếng Trung chủ đề ${lowerFirst(name)}${byTopic ? '' : ` (${course})`}`
    : `${opener}${t.no ? ` bài ${t.no}` : ''}${name ? ` ${name}` : ''}`);
  const both = t.zh && t.vi ? `${t.zh} - ${t.vi}` : t.zh || t.vi || (t.no ? '' : squash(title));
  let head = start(both);
  if (head.length > 100 && t.zh && t.vi) head = start(t.vi);
  const room = DESC_MAX - head.length - 3; // ": " và dấu chấm

  // Ý chính của bài, theo thứ tự đáng tin: mục tiêu, tình huống trong bài khoá, điểm ngữ pháp.
  const goals = facts.goals.map((g) => lowerFirst(g.split(/[;；]/)[0].replace(/^(Nghe hiểu, đọc hiểu và|Nghe hiểu và|Nắm được|Hiểu và biết)\s+/i, '').replace(/^(sử dụng|dùng) được\s+/i, 'cách dùng ')));
  const scenes = (facts.scenes || []).map(lowerFirst);
  const grammar = facts.grammar.map((g) => lowerFirst(g.split(/\s*[:：]\s*/)[0]));
  const options = [
    joinWithin(goals, room),
    scenes.length ? `hội thoại ${joinWithin(scenes, room - 10)}` : '',
    grammar.length ? `ngữ pháp về ${joinWithin(grammar, room - 12)}` : '',
    t.topic ? 'cách gọi tên, hỏi đáp và nói thành câu trong tình huống hằng ngày, có bài tập để luyện ngay trên web' : '',
    'học mẫu câu, luyện nghe nói và làm bài tập tương tác ngay trên web, xem được kết quả sau khi làm',
    'học mẫu câu và làm bài tập ngay trên web',
    'có bài tập tương tác'
  ].filter((x) => x.length >= 20 && x.length <= room);
  if (!options.length) return head;
  let lead = `${head}${/[?？!！]$/.test(head) ? ' ' : ': '}${options[0]}${/…$/.test(options[0]) ? '' : '.'}`;
  const more = [' Có bài tập tương tác, làm xong biết điểm ngay.', ' Có bài tập tương tác ngay trên web.'];
  if (lead.length < 125 && !/bài tập/.test(lead)) lead += more.find((x) => lead.length + x.length <= DESC_MAX) || '';
  return lead;
}

function composeDraft({ title, courseName, facts }) {
  const t = parseTitle(title);
  // Câu tiêu đề của bài đôi khi cũng nằm trong danh sách từ: bỏ đi cho khỏi lặp.
  const words = sampleWords(facts.vocab.filter((w) => !t.zh || !(w.zh.length > 3 && plain(t.zh).includes(w.zh))).filter((w) => w.zh.length < 6), 8);
  const course = squash(courseName);
  const exam = /(?<!chủ )đề (số|thi)|kiểm tra/i.test(`${title} ${/^đề thi/i.test(course) ? course : ''}`);
  const lead = composeLead({ title, course, t, exam, facts });

  // Giới thiệu đầu trang bài: 2 dòng tóm tắt trước, chi tiết sau, từ vựng để cuối.
  const lines = [lead];
  if (!exam && facts.goals.length) lines.push(`Sau bài này bạn sẽ:\n${facts.goals.slice(0, 4).map((g) => `• ${g}`).join('\n')}`);
  if (facts.grammar.length) lines.push(`Ngữ pháp trong bài:\n${facts.grammar.slice(0, 4).map((g) => `• ${g}`).join('\n')}`);
  if (words.length >= 3) lines.push(`Một số từ trong bài: ${words.map((w) => `${w.zh} (${w.py}) ${w.vi}`).join(', ')}.`);
  return { description: lead, content: lines.join('\n\n'), ai: false };
}

/* ---------- AI (khi có OPENAI_API_KEY) ---------- */

const SYSTEM = `Bạn là biên tập viên SEO của HSK360 (hsk360.com.vn), trang học tiếng Trung cho người Việt.
Việc cần làm: tìm trên web các trang tiếng Việt đang đứng đầu cho chủ đề của bài học, xem người học quan tâm điều gì, rồi VIẾT MỚI phần mô tả cho bài học của HSK360.
Quy tắc:
- Tuyệt đối không chép câu của trang khác, không nhắc tên trang khác, không chèn link hay chú thích nguồn.
- Chỉ nói những gì có trong "Dữ liệu bài học". Không bịa số từ, âm thanh, video, chứng chỉ, khuyến mãi.
- Giữ nguyên tên bài, không đề nghị đổi tên.
- Viết tự nhiên, thân thiện, đúng chính tả, không nhồi từ khoá.
Chỉ trả về một JSON, không kèm chữ nào khác:
{"description":"2 câu, tổng 120-155 ký tự: chứa từ khoá chính, bám sát tên bài và tóm tắt nội dung chính bài dạy. Không liệt kê từ mới","content":"văn bản thường. Đoạn đầu là đúng 2 câu của description, sau đó 2-3 câu nói rõ hơn học xong làm được gì, có thể thêm danh sách ngắn bắt đầu bằng •, xuống dòng bằng \\n"}`;

function parseJson(text) {
  const s = String(text || '');
  const a = s.indexOf('{');
  const b = s.lastIndexOf('}');
  if (a < 0 || b <= a) throw new Error('AI không trả về JSON');
  return JSON.parse(s.slice(a, b + 1));
}

async function aiDraft({ title, courseName, facts }) {
  const input = [
    `Tên bài: ${title}`,
    courseName ? `Khoá: ${courseName}` : '',
    'Dữ liệu bài học:',
    facts.vocab.length ? `- Từ vựng: ${facts.vocab.slice(0, 40).map((w) => `${w.zh} ${w.py} ${w.vi}`).join('; ')}` : '- Từ vựng: không dò được',
    facts.scenes.length ? `- Các phần trong bài: ${facts.scenes.join('; ')}` : '',
    facts.goals.length ? `- Mục tiêu: ${facts.goals.join('; ')}` : '',
    facts.grammar.length ? `- Ngữ pháp: ${facts.grammar.join('; ')}` : '',
    '- Có bài tập tương tác làm ngay trên web'
  ].filter(Boolean).join('\n');
  const res = await fetch(`${API}/responses`, {
    method: 'POST',
    signal: AbortSignal.timeout(AI_TIMEOUT),
    headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: process.env.OPENAI_WRITE_MODEL || 'gpt-4o-mini',
      instructions: SYSTEM,
      input,
      tools: [{ type: 'web_search', user_location: { type: 'approximate', country: 'VN' } }],
      tool_choice: 'required',
      max_output_tokens: 1500
    })
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error?.message || `AI viết mô tả lỗi (${res.status})`);
  const text = (data.output || []).filter((o) => o.type === 'message')
    .flatMap((o) => o.content || []).filter((c) => c.type === 'output_text').map((c) => c.text).join('');
  const out = parseJson(text);
  // Phòng khi AI vẫn chèn chú thích nguồn dạng ([tên](link)).
  const clean = (s) => String(s || '').replace(/\s*\(?\[[^\]]*\]\(https?:[^)]*\)\)?/g, '').replace(/https?:\/\/\S+/g, '').trim();
  const description = squash(clean(out.description)).slice(0, 200);
  const content = clean(out.content).slice(0, 3000);
  if (description.length < 40 || content.length < 60) throw new Error('AI viết quá ngắn');
  return { description, content, ai: true };
}

/* ---------- Dùng cho 1 bài trong hệ thống ---------- */

async function lessonFacts(lesson) {
  const pages = (await db.findWhere('htmlPages', (p) => p.lessonId === lesson.id && p.fileKey && p.published !== false))
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  const facts = { vocab: [], goals: [], grammar: [], scenes: [] };
  const add = (key, items, id) => items.forEach((x) => { if (!facts[key].some((y) => id(y) === id(x))) facts[key].push(x); });
  for (const page of pages.slice(0, 3)) {
    try {
      const file = await storage.openHtmlPage(page.id, page.fileKey);
      if (!file) continue;
      const f = extractFacts(await readLessonText(file));
      add('vocab', f.vocab, (w) => w.zh);
      add('goals', f.goals, (g) => g);
      add('grammar', f.grammar, (g) => g);
      add('scenes', f.scenes, (g) => g);
    } catch (e) {
      console.error('[lesson-seo] đọc file bài học lỗi:', e.message);
    }
  }
  return { facts, hasHtml: pages.length > 0 };
}

/**
 * Viết nháp cho 1 bài, không lưu. Bài chưa có file HTML, hoặc tên mới chỉ là "Bài 5" mà file không dò
 * được từ nào, thì chưa biết bài dạy gì: trả null, để trống chứ không viết cho có.
 */
async function writeDraft(lesson, title = lesson.title) {
  const level = await db.find('levels', lesson.levelId);
  // Bài dạy tiếng Việt: mẫu câu ở đây toàn nói về học tiếng Trung, để admin tự viết.
  if (level && level.type === 'VIET') return null;
  const { facts, hasHtml } = await lessonFacts(lesson);
  const t = parseTitle(title);
  if (!hasHtml || (!facts.vocab.length && !t.zh && !t.vi)) return null;
  const args = { title: squash(title), courseName: (level && level.name) || '', facts };
  if (isConfigured()) {
    try {
      return await aiDraft(args);
    } catch (e) {
      console.error('[lesson-seo] AI lỗi, dùng bản ghép từ nội dung bài:', e.message);
    }
  }
  return composeDraft(args);
}

/** Ô nào cần máy viết: ô trống / chép tên bài, hoặc ô máy đã viết mà tên bài đã đổi. */
function fieldsToFill(lesson) {
  const auto = lesson.autoSeo || {};
  const renamed = !!auto.title && auto.title !== squash(lesson.title);
  const mine = (key) => renamed && auto[key] && auto[key] === hash(lesson[key]);
  return {
    description: isPlaceholder(lesson.description, lesson.title) || mine('description'),
    content: !squash(lesson.content) || mine('content')
  };
}

/** Điền các ô còn thiếu rồi lưu. Trả về bài học mới nhất. */
async function autofill(lessonId) {
  const lesson = await db.find('lessons', lessonId);
  if (!lesson || !squash(lesson.title)) return lesson;
  const need = fieldsToFill(lesson);
  if (!need.description && !need.content) return lesson;
  const draft = await writeDraft(lesson);
  if (!draft) return lesson;
  // Trong lúc viết, admin có thể đã tự sửa bài: chỉ ghi vào ô vẫn còn như lúc bắt đầu.
  const now = await db.find('lessons', lessonId);
  if (!now || now.title !== lesson.title) return now;
  const patch = {};
  ['description', 'content'].forEach((k) => {
    if (need[k] && draft[k] && (now[k] || '') === (lesson[k] || '')) patch[k] = draft[k];
  });
  if (!Object.keys(patch).length) return now;
  const autoSeo = { ...(now.autoSeo || {}), title: squash(now.title) };
  Object.keys(patch).forEach((k) => { autoSeo[k] = hash(patch[k]); });
  return db.update('lessons', lessonId, { ...patch, autoSeo });
}

module.exports = { autofill, writeDraft, extractFacts, composeDraft, isPlaceholder, fieldsToFill, readLessonText, hash, isConfigured };
