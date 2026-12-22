/**
 * Viết bài SEO cho 1 đề thi thử trong Phòng thi ảo (giống bài giới thiệu sách):
 * "Đề thi thử HSK 3 online có đáp án – <tên đề>": thông tin đề, cấu trúc, cách làm trên HSK360, mẹo, link vào thi.
 *
 * - Có OPENAI_API_KEY: AI viết từ thông tin đề + vài câu hỏi mẫu.
 * - Chưa có khoá / AI lỗi: dựng bài đầy đủ từ chính dữ liệu đề (không có chỗ "[cần bổ sung]").
 */
const API = (process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1').replace(/\/$/, '');
const isConfigured = () => !!process.env.OPENAI_API_KEY;
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const SKILL = { nghe: 'Nghe', doc: 'Đọc', viet: 'Viết', noi: 'Nói' };

function facts({ exam, level }) {
  const label = (level && level.label) || exam.hskLabel || (exam.room === 'hskk' ? 'HSKK' : 'HSK');
  const hskk = exam.room === 'hskk';
  const html = exam.kind === 'html';
  const skills = [...new Set((exam.sections || []).map((s) => SKILL[s.skill]).filter(Boolean))];
  return { label, hskk, html, skills, examUrl: `/phong-thi/${exam.id}`, roomUrl: level ? `/phong-thi/cap/${level.id}` : '/phong-thi' };
}

function templateDraft({ exam, level }) {
  const f = facts({ exam, level });
  const row = (k, v) => `<tr><th>${k}</th><td>${v}</td></tr>`;
  const kw = `đề thi thử ${f.label}`.toLowerCase();
  const html = [
    `<p>Bạn đang ôn thi <strong>${esc(f.label)}</strong> và muốn làm thử một đề giống thi thật? <strong>${esc(exam.title)}</strong> trong Phòng thi ảo của HSK360 cho bạn làm bài ngay trên máy tính hoặc điện thoại: có đồng hồ đếm giờ, chấm điểm ngay và xem lại đáp án từng câu.</p>`,
    exam.description ? `<p>${esc(exam.description)}</p>` : '',
    '<h2>Thông tin đề thi</h2>',
    `<table><tbody>${row('Tên đề', esc(exam.title))}${row('Cấp độ', esc(f.label))}${f.html ? '' : row('Số câu', `${exam.questionCount} câu`)}${f.html ? '' : row('Thời gian làm bài', `${exam.durationMinutes} phút`)}${f.skills.length ? row('Kỹ năng', f.skills.join(', ')) : ''}${row('Học phí', exam.free ? 'Miễn phí' : 'Dành cho học viên khoá học')}</tbody></table>`,
    !f.html && (exam.sections || []).length ? `<h2>Cấu trúc đề ${esc(f.label)}</h2><ul>${exam.sections.map((s) => `<li><strong>${esc(s.title)}</strong> (${SKILL[s.skill] || ''}): ${s.count} câu</li>`).join('')}</ul>` : '',
    `<h2>Làm đề ${esc(f.label)} online như phòng thi thật</h2>`,
    '<ol>',
    `<li><strong>Kiểm tra ${f.hskk ? 'tai nghe và micro' : 'tai nghe'}</strong> trước khi vào thi, giống bước thử thiết bị ở phòng thi thật.</li>`,
    f.hskk
      ? '<li><strong>Nghe đề và ghi âm câu trả lời</strong> ngay trên trình duyệt, nghe lại giọng mình trước khi nộp.</li><li><strong>Giáo viên hoặc AI chấm bài nói</strong>, có nhận xét phát âm, ngữ pháp và độ trôi chảy.</li>'
      : '<li><strong>Thi thử tính giờ:</strong> làm hết bài rồi nộp, hệ thống chấm điểm từng kỹ năng theo thang 100.</li><li><strong>Chữa bài:</strong> làm từng câu, xem đáp án, lời nghe và lời giải ngay.</li>',
    '<li><strong>Lưu điểm từng lần thi</strong> khi đăng nhập, để thấy mình tiến bộ qua các lần làm.</li>',
    '</ol>',
    `<h2>Mẹo đạt điểm cao ${esc(f.label)}</h2>`,
    f.hskk
      ? '<ul><li>Nghe kỹ câu mẫu, nhắc lại đủ ý trước khi lo câu dài.</li><li>Nói chậm, rõ thanh điệu; ngập ngừng thì dùng 那个, 然后 để nối câu.</li><li>Nhìn tranh: nói ai, ở đâu, đang làm gì, cảm nghĩ của bạn.</li><li>Trả lời câu hỏi: mở ý, 2–3 lý do hoặc ví dụ, kết luận.</li></ul>'
      : '<ul><li>Đọc trước đáp án khi audio chưa phát để đoán nội dung sẽ nghe.</li><li>Câu khó thì đánh dấu sao, làm câu dễ trước rồi quay lại.</li><li>Học thuộc từ vựng đúng cấp độ, chú ý lượng từ và từ nối.</li><li>Phần viết: viết câu ngắn đúng ngữ pháp trước, sau đó mới thêm ý.</li></ul>',
    `<h2>Vào thi ngay</h2>`,
    `<p>👉 <a href="${f.examUrl}">Làm ${esc(exam.title)}</a>${exam.free ? ' miễn phí, không cần tài khoản' : ''}.</p>`,
    `<p>Xem thêm các đề khác trong <a href="${f.roomUrl}">phòng thi ${esc(f.label)}</a>, hoặc <a href="/courses">học thử miễn phí khoá ${esc(f.label)} của HSK360</a> để ôn bài bản cùng giáo viên.</p>`
  ].filter(Boolean).join('\n');
  return {
    title: (exam.title.toLowerCase().includes(f.label.toLowerCase()) ? `${exam.title} – Thi thử online có đáp án` : `${exam.title} – Đề thi thử ${f.label} online có đáp án`).slice(0, 200),
    seoTitle: `Đề thi thử ${f.label} online có đáp án`.slice(0, 60),
    description: `Làm ${exam.title} online như thi thật: ${f.html ? '' : `${exam.questionCount} câu, ${exam.durationMinutes} phút, `}chấm điểm ngay, xem đáp án. Miễn phí tại HSK360.`.slice(0, 155),
    focusKeyword: kw,
    html,
    ai: false
  };
}

const SYSTEM = `Bạn là biên tập viên của trung tâm tiếng Trung HSK360 (hsk360.com.vn). Viết bài blog chuẩn SEO, tiếng Việt, giọng thân thiện, giới thiệu MỘT đề thi thử trong "Phòng thi ảo" của HSK360 để người ôn thi vào làm.
Bố cục (HTML, chỉ dùng h2, h3, p, ul, ol, li, strong, em, table, tr, th, td, a; KHÔNG h1, KHÔNG markdown):
1. Mở bài 1–2 đoạn, câu đầu có từ khoá chính.
2. <h2>Thông tin đề thi</h2>: bảng (Tên đề, Cấp độ, Số câu, Thời gian, Kỹ năng, Học phí).
3. <h2>Cấu trúc đề</h2>: các phần và số câu (đúng như dữ liệu).
4. <h2>Đề gồm những dạng câu nào?</h2>: mô tả dạng câu dựa trên câu hỏi mẫu, có thể trích 2–3 câu (chữ Hán + nghĩa), KHÔNG lộ đáp án.
5. <h2>Làm đề online như phòng thi thật</h2>: kiểm tra tai nghe/micro, đồng hồ, chấm ngay, xem đáp án, lưu điểm (HSKK: ghi âm, nghe lại, giáo viên/AI chấm).
6. <h2>Mẹo đạt điểm cao</h2> (danh sách, cụ thể theo cấp độ).
7. <h2>Vào thi ngay</h2>: link <a href="{examUrl}">vào đề</a>, link <a href="{roomUrl}">phòng thi cùng cấp</a>, link <a href="/courses">khoá học</a>.
Không bịa số liệu ngoài dữ liệu được cho.
Trả về JSON: {"title": "≤ 90 ký tự, có cấp độ + 'đề thi thử'", "seoTitle": "≤ 60 ký tự", "description": "≤ 155 ký tự", "focusKeyword": "từ khoá chính viết thường", "html": "nội dung"}`;

async function aiDraft({ exam, full, level }) {
  const f = facts({ exam, level });
  const samples = [];
  (full.sections || []).forEach((s) => (s.questions || []).slice(0, 3).forEach((q) => {
    if (samples.length < 12 && q.prompt) samples.push(`[${s.title}] ${q.prompt.slice(0, 200)}${q.options && q.options.length ? ` (${q.options.map((o) => `${o.key}. ${o.text}`).join(' ')})` : ''}`);
  }));
  const lines = [
    `Tên đề: ${exam.title}`, `Cấp độ: ${f.label}`, `Phòng: ${f.hskk ? 'HSKK (thi nói)' : 'HSK'}`,
    f.html ? 'Đề dạng tương tác (file HTML).' : `Số câu: ${exam.questionCount}. Thời gian: ${exam.durationMinutes} phút.`,
    `Học phí: ${exam.free ? 'miễn phí, không cần tài khoản' : 'dành cho học viên khoá học'}`,
    exam.description ? `Mô tả: ${exam.description}` : '',
    (exam.sections || []).length ? `Các phần: ${exam.sections.map((s) => `${s.title} (${SKILL[s.skill]}, ${s.count} câu)`).join('; ')}` : '',
    samples.length ? `Câu hỏi mẫu:\n${samples.join('\n')}` : '',
    `examUrl = ${f.examUrl}; roomUrl = ${f.roomUrl}`
  ].filter(Boolean).join('\n');
  const res = await fetch(`${API}/chat/completions`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: process.env.OPENAI_WRITE_MODEL || 'gpt-4o-mini',
      response_format: { type: 'json_object' }, temperature: 0.6, max_tokens: 3500,
      messages: [{ role: 'system', content: SYSTEM }, { role: 'user', content: lines }]
    })
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error?.message || `AI viết bài lỗi (${res.status})`);
  let out;
  try { out = JSON.parse(data.choices?.[0]?.message?.content || '{}'); } catch { out = {}; }
  if (!out.html) throw new Error('AI không trả về nội dung bài');
  const base = templateDraft({ exam, level });
  return {
    title: String(out.title || base.title), seoTitle: String(out.seoTitle || base.seoTitle),
    description: String(out.description || base.description), focusKeyword: String(out.focusKeyword || base.focusKeyword),
    html: String(out.html), ai: true
  };
}

/** exam: summary của đề (có questionCount, sections[].count); full: đề đầy đủ; level: phòng cấp độ. */
async function writeIntro({ exam, full, level }) {
  if (!isConfigured()) return templateDraft({ exam, level });
  try {
    return await aiDraft({ exam, full, level });
  } catch (e) {
    console.error('[exam-intro]', e.message);
    return { ...templateDraft({ exam, level }), aiError: e.message };
  }
}

module.exports = { writeIntro, isConfigured };
