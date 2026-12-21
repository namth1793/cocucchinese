/**
 * Viết bản nháp bài giới thiệu sách (kiểu các bài "giới thiệu + tải sách" của các trang dạy tiếng Trung):
 * mở bài, thông tin sách, tổng quan, nội dung, dành cho ai, ưu điểm, cách học, tải sách, kết bài.
 *
 * - Có OPENAI_API_KEY: AI đọc chữ + ảnh vài trang đầu (trình duyệt của admin đã trích sẵn) rồi viết bài.
 * - Chưa có khoá: dựng bài theo khung có sẵn từ thông tin sách + mục lục dò được, chỗ cần viết thêm có ghi chú.
 * Bài luôn lưu dạng NHÁP, admin sửa rồi mới đăng.
 *
 * Biến môi trường: OPENAI_API_KEY, OPENAI_WRITE_MODEL (mặc định gpt-4o-mini), OPENAI_BASE_URL (tuỳ chọn).
 */
const API = (process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1').replace(/\/$/, '');
const isConfigured = () => !!process.env.OPENAI_API_KEY;
const CATEGORIES = ['Sách HSK', 'Sách giao tiếp', 'Sách cho trẻ em'];

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const SYSTEM = `Bạn là biên tập viên của trung tâm tiếng Trung HSK360 (hsk360.com.vn). Viết bài giới thiệu một cuốn sách / tài liệu học tiếng Trung để đăng blog, chuẩn SEO, giọng thân thiện, dễ đọc, bằng tiếng Việt.
Dựa vào thông tin, chữ trích từ các trang đầu và ảnh các trang đầu được gửi kèm.
Bố cục bài (HTML, chỉ dùng thẻ h2, h3, p, ul, ol, li, strong, em, table, tr, th, td, a; KHÔNG dùng h1, KHÔNG markdown):
1. Mở bài 1–2 đoạn: sách là gì, giúp người học điều gì (có từ khoá chính trong câu đầu).
2. <h2>Thông tin sách</h2>: bảng 2 cột (Tên sách, Tác giả / Nhà xuất bản, Loại sách, Trình độ phù hợp, Số trang / số bài, Định dạng).
3. <h2>Tổng quan về sách</h2>
4. <h2>Nội dung sách gồm những gì?</h2>: liệt kê các phần / bài / chủ đề chính đọc được từ mục lục.
5. <h2>Sách dành cho ai?</h2> (danh sách)
6. <h2>Điểm nổi bật</h2> (danh sách)
7. <h2>Cách học hiệu quả với sách</h2> (danh sách đánh số, mẹo cụ thể)
8. Nếu thông tin có dòng "Chỉ đọc thử": <h2>Đọc thử sách</h2> mời đọc thử các trang đầu tại <a href="/tai-lieu">trang Tài liệu của HSK360</a> (KHÔNG nói tải miễn phí cả cuốn). Nếu không: <h2>Tải sách miễn phí</h2> mời tải tại <a href="/tai-lieu">trang Tài liệu miễn phí của HSK360</a>.
9. Kết bài 1 đoạn ngắn khuyến khích người đọc học đều với sách (KHÔNG quảng cáo khoá học).
QUAN TRỌNG: Không bịa thông tin không có trong tài liệu (tác giả, nhà xuất bản, năm, số trang, số bài...). Chỗ nào chưa biết thì ghi "[cần bổ sung]" để admin điền. Giữ nguyên chữ Hán khi trích, có thể kèm pinyin / nghĩa.
Trả về JSON: {"category": "một trong: Sách HSK (giáo trình / ôn thi HSK, HSKK), Sách giao tiếp, Sách cho trẻ em (YCT, thiếu nhi) - hoặc rỗng nếu không chắc", "title": "tiêu đề bài hấp dẫn, có tên sách (≤ 90 ký tự)", "seoTitle": "≤ 60 ký tự", "description": "mô tả SEO ≤ 155 ký tự", "focusKeyword": "từ khoá chính, thường là tên sách viết thường", "summary": "2–3 câu giới thiệu ngắn để hiện ở thẻ sách", "html": "nội dung bài"}`;

/** Dò các dòng giống mục lục (第一课, Bài 1, Unit 2, Chương 3...) trong chữ trích được. */
function tocLines(text) {
  const seen = new Set();
  return String(text || '').split(/\n+/).map((l) => l.replace(/\s+/g, ' ').trim())
    .filter((l) => l.length >= 3 && l.length <= 90 && /^(第\s*[一二三四五六七八九十百\d]+\s*[课課章单單元部分]|bài\s*\d+|unit\s*\d+|lesson\s*\d+|chương\s*\d+|phần\s*\d+)/i.test(l))
    .filter((l) => !seen.has(l) && seen.add(l))
    .slice(0, 24);
}

/** Bài khung khi chưa có AI. */
function templateDraft({ book, info }) {
  const name = book.title;
  const todo = (s) => `<em>[cần bổ sung: ${esc(s)}]</em>`;
  const toc = tocLines(info.text);
  const pages = info.pages ? `${info.pages} ${info.kind === 'pptx' ? 'slide' : 'trang'}` : '';
  const fmt = (book.originalName || '').split('.').pop().toUpperCase() || (book.downloadUrl ? 'Link tải' : '');
  const row = (k, v) => `<tr><th>${k}</th><td>${v}</td></tr>`;
  const html = [
    `<p>Bạn đang tìm <strong>${esc(name)}</strong> để học tiếng Trung? Trong bài này, HSK360 giới thiệu chi tiết nội dung sách, sách phù hợp với ai, cách học hiệu quả và link tải miễn phí.</p>`,
    `<p>${book.description ? esc(book.description) : todo('1–2 câu sách giúp người học điều gì')}</p>`,
    '<h2>Thông tin sách</h2>',
    `<table><tbody>${row('Tên sách', esc(name))}${row('Tác giả / Nhà xuất bản', book.author ? esc(book.author) : todo('tác giả, NXB'))}${row('Loại sách', book.category ? esc(book.category) : todo('Sách HSK / Sách giao tiếp / Sách cho trẻ em'))}${row('Trình độ phù hợp', todo('VD: HSK 1–2'))}${row('Số trang / số bài', pages || todo('số trang'))}${row('Định dạng', fmt ? esc(fmt) : todo('PDF / PPT'))}</tbody></table>`,
    `<h2>Tổng quan về sách ${esc(name)}</h2>`,
    `<p>${todo('sách gồm mấy phần, cách trình bày, điểm khác so với sách khác')}</p>`,
    '<h2>Nội dung sách gồm những gì?</h2>',
    toc.length ? `<ul>${toc.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>` : `<ul><li>${todo('phần / bài 1')}</li><li>${todo('phần / bài 2')}</li><li>${todo('phần / bài 3')}</li></ul>`,
    '<h2>Sách dành cho ai?</h2>',
    `<ul><li>Người mới bắt đầu học tiếng Trung ${todo('sửa nếu sách dành cho trình độ khác')}</li><li>Người đang ôn thi HSK / YCT</li><li>Giáo viên cần thêm tài liệu dạy học</li></ul>`,
    '<h2>Điểm nổi bật</h2>',
    `<ul><li>${todo('điểm nổi bật 1')}</li><li>${todo('điểm nổi bật 2')}</li><li>${todo('điểm nổi bật 3')}</li></ul>`,
    '<h2>Cách học hiệu quả với sách</h2>',
    '<ol><li>Học đều mỗi ngày 1 bài, đọc to từ mới và câu mẫu.</li><li>Làm hết bài tập cuối bài rồi mới tra đáp án.</li><li>Ghi chép từ vựng, ôn lại sau 1 ngày, 3 ngày và 7 ngày.</li><li>Kết hợp nghe audio và luyện nói theo để nhớ lâu hơn.</li></ol>',
    ...(book.previewOnly
      ? [`<h2>Đọc thử sách ${esc(name)}</h2>`, `<p>Bạn có thể đọc thử ${book.previewCount || 10} trang đầu của sách tại <a href="/tai-lieu">trang Tài liệu của HSK360</a>.</p>`]
      : [`<h2>Tải sách ${esc(name)} miễn phí</h2>`, '<p>Bạn có thể đọc online hoặc tải sách miễn phí tại <a href="/tai-lieu">trang Tài liệu miễn phí của HSK360</a>.</p>']),
    '<p>Chúc bạn học tốt với cuốn sách này! Xem thêm các sách khác tại <a href="/tai-lieu">Tài liệu miễn phí</a>.</p>'
  ].join('\n');
  return {
    title: (book.previewOnly ? `Giới thiệu sách ${name} – Đọc thử online` : `Giới thiệu sách ${name} – Tải PDF miễn phí`).slice(0, 200),
    seoTitle: `${name} – ${book.previewOnly ? 'Đọc thử' : 'Tải miễn phí'}`.slice(0, 60),
    description: `Giới thiệu sách ${name}: nội dung, dành cho ai, cách học hiệu quả và ${book.previewOnly ? 'đọc thử các trang đầu' : 'link tải miễn phí'} tại HSK360.`.slice(0, 155),
    focusKeyword: name.toLowerCase().slice(0, 80),
    summary: '',
    html,
    ai: false
  };
}

async function aiDraft({ book, info }) {
  const lines = [
    `Tên sách: ${book.title}`,
    book.author ? `Tác giả / NXB: ${book.author}` : '',
    book.category ? `Danh mục / trình độ: ${book.category}` : '',
    book.description ? `Admin ghi giới thiệu: ${book.description}` : '',
    info.pages ? `Số ${info.kind === 'pptx' ? 'slide' : 'trang'}: ${info.pages}` : '',
    book.originalName ? `File: ${book.originalName}` : '',
    book.previewOnly ? `Chỉ đọc thử ${book.previewCount || 10} trang đầu trên web (sách có bản quyền, không cho tải).` : '',
    info.text ? `Chữ trích từ các trang đầu:\n"""${info.text}"""` : 'Không trích được chữ (sách scan) - hãy đọc từ ảnh.'
  ].filter(Boolean).join('\n');
  const content = [{ type: 'text', text: lines }];
  info.images.forEach((url) => content.push({ type: 'image_url', image_url: { url, detail: 'low' } }));
  const res = await fetch(`${API}/chat/completions`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: process.env.OPENAI_WRITE_MODEL || 'gpt-4o-mini',
      response_format: { type: 'json_object' }, temperature: 0.6, max_tokens: 4000,
      messages: [{ role: 'system', content: SYSTEM }, { role: 'user', content }]
    })
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error?.message || `AI viết bài lỗi (${res.status})`);
  let out;
  try { out = JSON.parse(data.choices?.[0]?.message?.content || '{}'); } catch { out = {}; }
  if (!out.html) throw new Error('AI không trả về nội dung bài');
  return {
    title: String(out.title || `Giới thiệu sách ${book.title}`),
    seoTitle: String(out.seoTitle || ''), description: String(out.description || ''),
    focusKeyword: String(out.focusKeyword || book.title.toLowerCase()),
    summary: String(out.summary || ''), html: String(out.html), ai: true,
    category: CATEGORIES.includes(out.category) ? out.category : ''
  };
}

/** Chuẩn hoá dữ liệu trình duyệt gửi lên: chữ (≤ 15k ký tự) + tối đa 4 ảnh JPEG/PNG dạng data URL. */
function cleanInfo(body) {
  const b = body || {};
  const images = (Array.isArray(b.images) ? b.images : [])
    .filter((u) => typeof u === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(u) && u.length < 1_200_000)
    .slice(0, 4);
  const pages = Number(b.pages);
  return {
    text: String(b.text || '').slice(0, 15000),
    images,
    pages: Number.isFinite(pages) && pages > 0 ? Math.round(pages) : 0,
    kind: ['pdf', 'pptx', 'image'].includes(b.kind) ? b.kind : ''
  };
}

/**
 * Trả { title, seoTitle, description, focusKeyword, summary, html, ai, aiError? }.
 * AI lỗi (hết tiền, mạng...) thì vẫn trả bài khung để admin không mất công.
 */
async function writeIntro({ book, body }) {
  const info = cleanInfo(body);
  if (!isConfigured()) return templateDraft({ book, info });
  try {
    return await aiDraft({ book, info });
  } catch (e) {
    console.error('[book-intro]', e.message);
    return { ...templateDraft({ book, info }), aiError: e.message };
  }
}

module.exports = { writeIntro, isConfigured, tocLines };
