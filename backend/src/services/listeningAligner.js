/**
 * Tự tách file nghe của đề: (1) chép lời cả file kèm mốc thời gian (OpenAI whisper-1, segment),
 * (2) AI ghép từng đoạn lời với từng câu hỏi phần Nghe -> mỗi câu có mốc bắt đầu/kết thúc để
 * "nghe từng câu", lời nghe riêng của câu, và lời phân tích vì sao đáp án đúng / các đáp án khác sai.
 * Đề chưa có đáp án thì AI suy ra đáp án từ lời nghe.
 *
 * Cần OPENAI_API_KEY. File nghe tối đa 25MB (giới hạn của OpenAI).
 * Biến tuỳ chọn: OPENAI_ALIGN_MODEL (mặc định gpt-4o), OPENAI_BASE_URL.
 */
const { readStored, chatJson, isConfigured } = require('./aiSpeakGrader');

const API = (process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1').replace(/\/$/, '');
const MAX_BYTES = 25 * 1024 * 1024;

async function transcribeSegments(audio) {
  const form = new FormData();
  form.append('file', new Blob([audio.buffer], { type: audio.mime }), `de-nghe${audio.ext || '.mp3'}`);
  form.append('model', 'whisper-1');
  form.append('language', 'zh');
  form.append('response_format', 'verbose_json');
  form.append('timestamp_granularities[]', 'segment');
  const res = await fetch(`${API}/audio/transcriptions`, { method: 'POST', headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}` }, body: form });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error?.message || `Chép lời file nghe lỗi (${res.status})`);
  return {
    duration: Number(data.duration) || 0,
    segments: (data.segments || []).map((s) => ({ start: Math.round(s.start * 10) / 10, end: Math.round(s.end * 10) / 10, text: String(s.text || '').trim() })).filter((s) => s.text)
  };
}

const SYSTEM = `Bạn là giáo viên luyện thi HSK. Có lời chép của file nghe đề thi (từng đoạn kèm mốc giây [bắt đầu-kết thúc]) và danh sách câu hỏi phần Nghe (đã đánh số theo thứ tự trong đề).
Nhiệm vụ: với MỖI câu hỏi, tìm đoạn audio thuộc về câu đó (thường bắt đầu bằng số câu như "第1题" / "1." hoặc theo thứ tự), rồi trả về:
- "start", "end": giây bắt đầu và kết thúc đoạn nghe của câu (bao gồm cả câu hỏi đọc trong audio nếu có),
- "transcript": lời nghe của câu (chữ Hán nguyên văn, sửa lỗi chép lời hiển nhiên; hội thoại thì xuống dòng theo người nói "男：" / "女："),
- "answer": đáp án đúng suy ra từ lời nghe (key như "A"/"B"/"C", hoặc "true"/"false" với câu đúng/sai); nếu đề đã có đáp án thì giữ đúng đáp án đó,
- "explanation": phân tích bằng tiếng Việt: trích câu then chốt trong lời nghe (chữ Hán + nghĩa), vì sao đáp án đúng, và vì sao từng đáp án còn lại sai (ngắn gọn, mỗi ý 1 dòng).
Đồng thời trả lời nghe đầy đủ của từng phần.
Trả về JSON: {"sections": [{"index": số thứ tự phần như được cho, "transcript": "lời nghe cả phần"}], "questions": [{"id": "...", "start": số, "end": số, "transcript": "...", "answer": "...", "explanation": "..."}]}
Không bỏ câu nào; không chắc mốc thời gian thì vẫn ước lượng hợp lý theo thứ tự.`;

const optText = (q, sec) => {
  if (q.type === 'judge') return '(Đúng/Sai)';
  const opts = q.options && q.options.length ? q.options : (sec.sharedOptions || []);
  return opts.map((o) => `${o.key}. ${o.text || '(tranh)'}`).join('  ');
};

/**
 * sections: các phần của đề (đã cleanSections). audioUrl: file nghe cả bài.
 * Trả { sections: mới (đã gắn audioUrl, transcript, mốc từng câu), aligned: số câu, duration } hoặc ném lỗi.
 */
async function alignListening({ sections, audioUrl }) {
  if (!isConfigured()) throw new Error('Chưa đặt OPENAI_API_KEY trên máy chủ (Railway) nên chưa tự tách file nghe được.');
  const audio = await readStored(audioUrl);
  if (!audio) throw new Error('Không đọc được file nghe đã tải lên.');
  if (audio.buffer.length > MAX_BYTES) throw new Error('File nghe lớn hơn 25MB nên AI chưa tách được. Hãy nén file (mp3 64kbps) rồi bấm "Tự tách file nghe" lại.');
  const listen = sections.map((s, i) => ({ s, i })).filter(({ s }) => s.skill === 'nghe');
  if (!listen.length) throw new Error('Đề chưa có phần Nghe.');
  const { segments, duration } = await transcribeSegments(audio);
  if (!segments.length) throw new Error('AI không nghe được lời nào trong file.');
  let n = 0;
  const qLines = [];
  sections.forEach((s, i) => (s.questions || []).forEach((q) => {
    n += 1;
    if (s.skill !== 'nghe') return;
    qLines.push(`[phần ${i}] id=${q.id} · Câu ${n}${q.prompt ? `: ${q.prompt}` : ''} · ${optText(q, s)}${q.answer ? ` · đáp án đề: ${q.answer}` : ''}`);
  }));
  const text = [
    `Các phần Nghe: ${listen.map(({ s, i }) => `[phần ${i}] ${s.title}${s.instruction ? ` (${s.instruction})` : ''}`).join('; ')}`,
    `Câu hỏi:\n${qLines.join('\n')}`,
    `Lời chép file nghe (${Math.round(duration)} giây):\n${segments.map((g) => `[${g.start}-${g.end}] ${g.text}`).join('\n').slice(0, 60000)}`
  ].join('\n\n');
  const out = await chatJson({ model: process.env.OPENAI_ALIGN_MODEL || 'gpt-4o', system: SYSTEM, content: [{ type: 'text', text }], maxTokens: 16000 });
  const byId = new Map((Array.isArray(out.questions) ? out.questions : []).map((x) => [String(x && x.id), x]));
  const secText = new Map((Array.isArray(out.sections) ? out.sections : []).map((x) => [Number(x && x.index), String((x && x.transcript) || '')]));
  let aligned = 0;
  const next = sections.map((s, i) => {
    if (s.skill !== 'nghe') return s;
    return {
      ...s,
      audioUrl: s.audioUrl || audioUrl,
      transcript: s.transcript || secText.get(i) || '',
      questions: s.questions.map((q) => {
        const r = byId.get(q.id);
        if (!r) return q;
        const start = Number(r.start); const end = Number(r.end);
        const ok = Number.isFinite(start) && Number.isFinite(end) && end > start;
        if (ok) aligned += 1;
        const keys = q.type === 'judge' ? ['true', 'false'] : (q.options && q.options.length ? q.options : (s.sharedOptions || [])).map((o) => o.key);
        const ans = String(r.answer || '');
        return {
          ...q,
          ...(ok ? { audioStart: Math.max(0, start), audioEnd: Math.min(end, duration || end) } : {}),
          transcript: q.transcript || String(r.transcript || ''),
          answer: q.answer || (keys.includes(ans) ? ans : q.answer),
          explanation: q.explanation && q.explanation.length > 60 ? q.explanation : String(r.explanation || q.explanation || '')
        };
      })
    };
  });
  return { sections: next, aligned, duration };
}

module.exports = { alignListening };
