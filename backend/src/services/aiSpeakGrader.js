const fs = require('fs');
const path = require('path');

/**
 * AI chấm câu nói HSKK bằng OpenAI: (1) chuyển ghi âm thành chữ, (2) so với đề / câu mẫu / tranh để
 * cho điểm và nhận xét tiếng Việt. Chỉ chạy khi giáo viên bấm "AI chấm" (tốn phí theo lần dùng).
 *
 * Biến môi trường:
 *   OPENAI_API_KEY             bắt buộc - khoá API OpenAI (platform.openai.com)
 *   OPENAI_TRANSCRIBE_MODEL    mặc định gpt-4o-mini-transcribe
 *   OPENAI_GRADE_MODEL         mặc định gpt-4o-mini
 *   OPENAI_BASE_URL            (tuỳ chọn) đổi địa chỉ API, mặc định https://api.openai.com/v1
 */
const API = (process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1').replace(/\/$/, '');
const UPLOAD_ROOT = process.env.UPLOAD_DIR || path.join(__dirname, '..', '..', 'uploads');
const MEDIA_PREFIX = '/uploads/media/';

const isConfigured = () => !!process.env.OPENAI_API_KEY;
const headers = () => ({ Authorization: `Bearer ${process.env.OPENAI_API_KEY}` });

const MIME = { '.webm': 'audio/webm', '.ogg': 'audio/ogg', '.mp4': 'audio/mp4', '.m4a': 'audio/mp4', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.aac': 'audio/aac', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif' };

/** Đọc file đã lưu (ổ đĩa máy chủ hoặc R2 qua URL công khai). */
async function readStored(url) {
  if (typeof url !== 'string' || !url) return null;
  const ext = path.extname(url.split('?')[0]).toLowerCase();
  if (url.startsWith(MEDIA_PREFIX)) {
    const file = path.join(UPLOAD_ROOT, 'media', path.basename(url));
    if (!fs.existsSync(file)) return null;
    return { buffer: fs.readFileSync(file), ext, mime: MIME[ext] || 'application/octet-stream' };
  }
  if (/^https?:\/\//i.test(url)) {
    const res = await fetch(url);
    if (!res.ok) return null;
    return { buffer: Buffer.from(await res.arrayBuffer()), ext, mime: res.headers.get('content-type') || MIME[ext] || 'application/octet-stream' };
  }
  return null;
}

async function transcribe(audio) {
  const form = new FormData();
  form.append('file', new Blob([audio.buffer], { type: audio.mime }), `ghi-am${audio.ext || '.webm'}`);
  form.append('model', process.env.OPENAI_TRANSCRIBE_MODEL || 'gpt-4o-mini-transcribe');
  form.append('language', 'zh');
  const res = await fetch(`${API}/audio/transcriptions`, { method: 'POST', headers: headers(), body: form });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error?.message || `Chuyển giọng nói thành chữ lỗi (${res.status})`);
  return String(data.text || '').trim();
}

const SYSTEM = `Bạn là giám khảo kỳ thi nói tiếng Trung HSKK. Chấm bài nói của học viên người Việt dựa trên
bản chép lời (do máy nghe lại nên có thể sai nhẹ chữ đồng âm - đừng trừ điểm vì lỗi chép lời rõ ràng).
Tiêu chí: đúng yêu cầu đề, đủ ý, từ vựng và ngữ pháp, độ dài phù hợp thời gian nói.
Với dạng nghe và nhắc lại: so với câu mẫu, nhắc đúng càng nhiều chữ càng cao điểm.
Không nói gì / lạc đề hoàn toàn: 0 điểm.
Trả về JSON đúng dạng: {"points": số từ 0 đến điểm tối đa (cho phép .5), "comment": "nhận xét ngắn 1-3 câu bằng tiếng Việt, chỉ ra lỗi cụ thể và gợi ý câu đúng bằng chữ Hán"}`;

/** Bỏ các dòng pinyin / bản dịch đi kèm chữ Hán. */
const plain = (text) => String(text).split('\n').filter((l) => !/^\[(py|vi)\]/.test(l)).join('\n');

async function judge({ question, section, transcript, maxPoints, image }) {
  const lines = [
    `Phần thi: ${section.title}${section.instruction ? ` - yêu cầu: ${section.instruction}` : ''}`,
    question.prompt ? `Đề / câu hỏi: ${question.prompt}` : '',
    question.answer ? `Câu mẫu / nội dung cần nói: ${question.answer}` : '',
    question.transcript ? `Bài nghe học viên phải thuật lại: ${plain(question.transcript)}` : '',
    question.criteria ? `Tiêu chí chấm (số sau dấu | là điểm tối đa): ${question.criteria}` : '',
    question.explanation ? `Gợi ý chấm của giáo viên: ${question.explanation}` : '',
    image ? 'Kèm theo là bức tranh học viên phải nhìn để nói.' : '',
    `Thời gian nói tối đa: ${question.speakSeconds || 30} giây. Điểm tối đa: ${maxPoints}.`,
    `Bản chép lời bài nói của học viên: """${transcript || '(không nghe được gì)'}"""`
  ].filter(Boolean).join('\n');
  const content = [{ type: 'text', text: lines }];
  if (image) content.push({ type: 'image_url', image_url: { url: `data:${image.mime};base64,${image.buffer.toString('base64')}` } });
  const res = await fetch(`${API}/chat/completions`, {
    method: 'POST',
    headers: { ...headers(), 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: process.env.OPENAI_GRADE_MODEL || 'gpt-4o-mini',
      response_format: { type: 'json_object' },
      temperature: 0.2,
      messages: [{ role: 'system', content: SYSTEM }, { role: 'user', content }]
    })
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error?.message || `AI chấm lỗi (${res.status})`);
  let out;
  try { out = JSON.parse(data.choices?.[0]?.message?.content || '{}'); } catch { out = {}; }
  const n = Number(out.points);
  const points = Number.isFinite(n) ? Math.max(0, Math.min(maxPoints, Math.round(n * 2) / 2)) : 0;
  return { points, comment: String(out.comment || '').slice(0, 1000) };
}

/** Chấm 1 câu nói. Trả { points, comment, transcript }. */
async function gradeSpeak({ question, section, recordingUrl }) {
  const maxPoints = question.points || 1;
  if (!recordingUrl) return { points: 0, comment: 'Học viên không ghi âm câu này.', transcript: '' };
  const audio = await readStored(recordingUrl);
  if (!audio) throw new Error('Không đọc được file ghi âm');
  const transcript = await transcribe(audio);
  const image = question.imageUrl ? await readStored(question.imageUrl).catch(() => null) : null;
  const r = await judge({ question, section, transcript, maxPoints, image: image && image.mime.startsWith('image/') ? image : null });
  return { ...r, transcript };
}

async function chatJson({ model, system, content, maxTokens }) {
  const res = await fetch(`${API}/chat/completions`, {
    method: 'POST',
    headers: { ...headers(), 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model, response_format: { type: 'json_object' }, temperature: 0.2,
      ...(maxTokens ? { max_tokens: maxTokens } : {}),
      messages: [{ role: 'system', content: system }, { role: 'user', content }]
    })
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error?.message || `AI lỗi (${res.status})`);
  try { return JSON.parse(data.choices?.[0]?.message?.content || '{}'); } catch { return {}; }
}

const WRITING_SYSTEM = `Bạn là giám khảo phần Viết kỳ thi HSK. Chấm bài viết tiếng Trung của học viên người Việt.
Dựa vào đề, yêu cầu số chữ, tiêu chí chấm và bài mẫu (nếu có). Tiêu chí chung: đúng yêu cầu/thể thức, đủ ý,
từ vựng - ngữ pháp - chữ Hán đúng, mạch lạc, đủ số chữ. Bỏ trống hoặc lạc đề hoàn toàn: 0 điểm.
Trả về JSON: {"points": số từ 0 đến điểm tối đa (cho phép .5), "comment": "nhận xét 2-4 câu bằng tiếng Việt, nêu lỗi cụ thể và sửa lại bằng chữ Hán"}`;

/** Chấm 1 câu viết (tự luận). */
async function gradeWriting({ question, section, text }) {
  const maxPoints = question.points || 1;
  const body = String(text || '').trim();
  if (!body) return { points: 0, comment: 'Học viên chưa viết bài.' };
  const count = (body.match(/[\u3400-\u9fff]/g) || []).length;
  const lines = [
    `Phần thi: ${section.title}${section.instruction ? ` - yêu cầu: ${section.instruction}` : ''}`,
    question.prompt ? `Đề bài: ${question.prompt}` : '',
    question.minChars ? `Số chữ yêu cầu tối thiểu: ${question.minChars}. Bài của học viên có ${count} chữ Hán.` : `Bài của học viên có ${count} chữ Hán.`,
    question.criteria ? `Tiêu chí chấm: ${question.criteria}` : '',
    question.sampleAnswer ? `Bài mẫu tham khảo: ${question.sampleAnswer}` : '',
    `Điểm tối đa: ${maxPoints}.`,
    `Bài viết của học viên: """${body.slice(0, 6000)}"""`
  ].filter(Boolean).join('\n');
  const out = await chatJson({ model: process.env.OPENAI_GRADE_MODEL || 'gpt-4o-mini', system: WRITING_SYSTEM, content: [{ type: 'text', text: lines }] });
  const n = Number(out.points);
  return { points: Number.isFinite(n) ? Math.max(0, Math.min(maxPoints, Math.round(n * 2) / 2)) : 0, comment: String(out.comment || '').slice(0, 1500) };
}

const IMPORT_SYSTEM = `Bạn chuyển đề thi HSK / HSKK bản giấy (file PDF hoặc ảnh chụp) thành dữ liệu bài thi trên web.
Đọc kỹ toàn bộ đề, giữ NGUYÊN VĂN chữ Hán (không dịch, không sửa). Nếu có trang đáp án / lời nghe thì dùng để điền.
Trả về JSON: {"title": "...", "durationMinutes": số, "sections": [ ... ]}
Mỗi section (một phần thi; với phần Đọc có bài đọc dài dùng chung cho nhiều câu thì MỖI bài đọc là một section riêng, title kiểu "Phần 3 · Câu 77–80"):
{"title": "...", "skill": "nghe" | "doc" | "viet" | "noi", "instruction": "yêu cầu bằng chữ Hán như trong đề",
 "passage": "bài đọc dùng chung (nếu có, nguyên văn)", "transcript": "lời nghe của phần (nếu đề có)",
 "questions": [ {
   "type": "choice" | "judge" | "text" | "speak",
   "prompt": "nội dung câu hỏi nguyên văn (để trống nếu câu chỉ có tranh / chỉ nghe)",
   "options": [{"key": "A", "text": "..."}],   // chỉ với choice; đáp án là tranh thì để text rỗng
   "answer": "A" | "true" | "false" | "đáp án điền",   // để rỗng nếu không biết
   "explanation": "phân tích bằng tiếng Việt (nếu biết đáp án): trích câu then chốt (chữ Hán + nghĩa), vì sao đáp án đúng, vì sao từng đáp án còn lại sai - mỗi ý 1 dòng",
   "needsImage": true nếu câu / đáp án là tranh (admin sẽ tự gắn ảnh),
   "minChars": số chữ tối thiểu (bài viết), "sampleAnswer": "bài mẫu (nếu có)", "hints": "gợi ý làm bài (tiếng Việt)", "criteria": "tiêu chí chấm (tiếng Việt)",
   "points": 1
 } ] }
Quy ước: câu đúng/sai (✓/✗, 对/错) dùng type "judge" với answer "true"/"false". Bài viết tự luận dùng "text", answer để rỗng.
Câu sắp xếp từ thành câu / điền chữ có một đáp án đúng: "text" với answer là câu đúng (nhiều cách viết ngăn bằng |).
Phần nói HSKK dùng "speak", answer là câu mẫu cần nhắc lại (nếu có). Đánh số câu theo đúng thứ tự trong đề, KHÔNG bỏ câu nào.`;

/** Đọc đề giấy (PDF / ảnh) -> cấu trúc đề. files: [{ buffer, mime, name }] */
async function extractExam({ files, note }) {
  const content = [{ type: 'text', text: `Chuyển đề sau thành JSON.${note ? ` Ghi chú của giáo viên: ${note}` : ''}` }];
  files.forEach((f) => {
    const b64 = f.buffer.toString('base64');
    if (f.mime === 'application/pdf') content.push({ type: 'file', file: { filename: f.name || 'de-thi.pdf', file_data: `data:application/pdf;base64,${b64}` } });
    else content.push({ type: 'image_url', image_url: { url: `data:${f.mime};base64,${b64}` } });
  });
  return chatJson({ model: process.env.OPENAI_IMPORT_MODEL || 'gpt-4o', system: IMPORT_SYSTEM, content, maxTokens: 16000 });
}

module.exports = { isConfigured, gradeSpeak, gradeWriting, extractExam, readStored, chatJson };
