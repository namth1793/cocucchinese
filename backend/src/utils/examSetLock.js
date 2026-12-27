const fs = require('fs');
const path = require('path');

/**
 * Bộ đề: 1 file HTML chứa nhiều đề (đề vào 10 CNN, đề viết CNN, đề THPT). lesson.freeExams = số đề xem miễn phí,
 * để trống = mở hết. Người chưa được mở khoá chỉ nhận nội dung của các đề miễn phí: đề còn lại chỉ còn tên,
 * câu hỏi và đáp án bị bỏ khỏi file ngay ở máy chủ nên xem mã nguồn trang cũng không thấy.
 * lesson.freeExamIds (không bắt buộc): chỉ định đề nào miễn phí; thiếu thì lấy từ đầu danh sách.
 */
const CLIENT = fs.readFileSync(path.join(__dirname, 'examSetLock.client.js'), 'utf8').replace(/<\/script/gi, '<\\/script');

const limitOf = (lesson) => (lesson && Number.isInteger(lesson.freeExams) && lesson.freeExams >= 0 ? lesson.freeExams : null);

/** JSON an toàn khi nằm trong <script>. */
const toJson = (value) => JSON.stringify(value).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');

/** Vị trí ngay sau mảng / đối tượng JSON bắt đầu ở `start`; -1 nếu không khép lại. */
function jsonEnd(text, start) {
  let depth = 0;
  let inString = false;
  for (let i = start; i < text.length; i += 1) {
    const c = text[i];
    if (inString) {
      if (c === '\\') i += 1;
      else if (c === '"') inString = false;
    } else if (c === '"') inString = true;
    else if (c === '[' || c === '{') depth += 1;
    else if (c === ']' || c === '}') {
      depth -= 1;
      if (depth === 0) return i + 1;
    }
  }
  return -1;
}

/** Thay khối JSON đứng ngay sau `marker` bằng kết quả của edit(dữ liệu). null = file không có khối đó. */
function editJson(html, marker, edit) {
  const m = marker.exec(html);
  if (!m) return null;
  const start = m.index + m[0].length;
  const end = jsonEnd(html, start);
  if (end < 0) return null;
  return html.slice(0, start) + toJson(edit(JSON.parse(html.slice(start, end)))) + html.slice(end);
}

const jsonScript = (id) => new RegExp(`<script\\b[^>]*\\bid="${id}"[^>]*>\\s*(?=[[{])`);

/** kept: đề học viên đã làm từ trước khi bộ đề bị khoá, vẫn để mở cho riêng người đó. */
function pickFree(ids, { limit, ids: wanted, kept }) {
  const first = (Array.isArray(wanted) ? wanted : []).map(String).filter((id) => ids.includes(id));
  const free = [...new Set([...first, ...ids])].slice(0, limit);
  return new Set([...free, ...(Array.isArray(kept) ? kept : []).map(String).filter((id) => ids.includes(id))]);
}

/** Khuôn đề trắc nghiệm: <script id="D"> là danh sách đề, <script id="G"> (nếu có) là các bộ luyện lấy câu từ đề. */
function lockPapers(html, rule) {
  let info = null;
  let out = editJson(html, jsonScript('D'), (papers) => {
    const free = pickFree(papers.map((p) => String(p.id)), rule);
    const locked = papers.filter((p) => !free.has(String(p.id)));
    info = { kind: 'papers', total: papers.length, free: [...free], locked: locked.map((p) => ({ id: String(p.id), name: p.ma ? `${p.ten} (mã ${p.ma})` : p.ten })) };
    const bare = (p) => ({
      ...p, items: [],
      ...(p.w !== undefined ? { w: '🔒 Cần mở khoá' } : {}),
      ...(p.g !== undefined ? { g: { cach: 'Mở khoá bộ đề để xem dàn ý và bài mẫu của đề này.', y: [], tu: '' } } : {})
    });
    // Đề miễn phí lên đầu để học viên thấy ngay.
    return [...papers.filter((p) => free.has(String(p.id))), ...locked.map(bare)];
  });
  if (!out) return null;
  const free = new Set(info.free);
  out = editJson(out, jsonScript('G'), (groups) => {
    const left = groups.map((g) => ({
      ...g,
      bo: (g.bo || []).map(([name, refs]) => [name, refs.filter(([id]) => free.has(String(id)))]).filter(([, refs]) => refs.length)
    }));
    info.emptyDrills = left.filter((g) => !g.bo.length).map((g) => g.id); // dạng bài không có câu nào trong các đề miễn phí
    return left;
  }) || out;
  return { html: out, info };
}

/** Khuôn đề viết: const DATA = [đề...], const PD = { pics: [đề nhìn tranh...] }. */
const EMPTY_IMG = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 4 3'%3E%3Crect width='4' height='3' fill='%23e5e7eb'/%3E%3C/svg%3E";
const blank = (value) => (Array.isArray(value) ? [] : typeof value === 'string' ? '' : value);
/** Giữ các trường dùng cho danh sách, phần còn lại để rỗng cùng kiểu để file vẫn chạy. */
const keepOnly = (item, keys) => Object.fromEntries(Object.entries(item).map(([k, v]) => [k, keys.includes(k) ? v : blank(v)]));

function lockWriting(html, rule) {
  let info = null;
  let out = editJson(html, /\bconst DATA\s*=\s*(?=\[)/, (topics) => {
    const free = pickFree(topics.map((t) => String(t.n)), rule);
    const locked = topics.filter((t) => !free.has(String(t.n)));
    info = { kind: 'writing', total: topics.length, free: [...free], locked: locked.map((t) => ({ id: String(t.n), name: `Đề “${(t.short && t.short[1]) || t.n}”` })) };
    return topics.map((t) => (free.has(String(t.n)) ? t : keepOnly(t, ['n', 'g', 'typ', 'short'])));
  });
  if (!out) return null;
  out = editJson(out, /\bconst PD\s*=\s*(?=\{)/, (pd) => ({
    ...pd, pics: (pd.pics || []).map((p) => ({ ...keepOnly(p, ['t', 'g', 'zh']), img: EMPTY_IMG }))
  })) || out;
  return { html: out, info };
}

/** Các đề học viên đã làm dở hoặc làm xong, đọc từ dữ liệu file tự lưu (services/frameState.js). */
function startedExams(data) {
  const ids = new Set();
  const parse = (v) => { try { return JSON.parse(v); } catch (e) { return null; } };
  for (const [key, raw] of Object.entries(data || {})) {
    const paper = /^hsk360-(?:cnn|thpt):e:(.+)$/.exec(key);
    const essay = /^cnn_w(\d+)$/.exec(key);
    const value = paper || essay || key === 'cnn_prog' ? parse(raw) : null;
    if (!value) continue;
    if (paper && (value.done || value.w || Object.keys(value.a || {}).length)) ids.add(paper[1]);
    if (essay) ids.add(essay[1]);
    if (key === 'cnn_prog') Object.keys(value).forEach((n) => ids.add(n));
  }
  return [...ids];
}

/**
 * rule = { limit, ids, kept }. Trả { html, head }: file đã bỏ nội dung các đề khoá + script chèn đầu file (báo khoá khi bấm vào đề).
 * null = không nhận ra khuôn file: nơi gọi không được gửi file nguyên bản cho người chưa mở khoá.
 */
function lockExamSet(html, rule) {
  const done = lockPapers(html, rule) || lockWriting(html, rule);
  if (!done) return null;
  return { html: done.html, info: done.info, head: `<script>${CLIENT.replace('__LOCK__', () => toJson(done.info))}</script>` };
}

module.exports = { limitOf, startedExams, lockExamSet };
