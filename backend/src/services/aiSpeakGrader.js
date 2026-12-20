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

async function judge({ question, section, transcript, maxPoints, image }) {
  const lines = [
    `Phần thi: ${section.title}${section.instruction ? ` - yêu cầu: ${section.instruction}` : ''}`,
    question.prompt ? `Đề / câu hỏi: ${question.prompt}` : '',
    question.answer ? `Câu mẫu / nội dung cần nói: ${question.answer}` : '',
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

module.exports = { isConfigured, gradeSpeak };
