/**
 * Chấm điểm SEO bài viết (kiểu Yoast), chạy ngay trong trình duyệt khi soạn bài.
 * Mỗi mục: { ok: 'good' | 'warn' | 'bad', text, tip }. Điểm = trung bình (tốt 1, tạm 0.5, chưa 0) x 100.
 */
export function slugify(s) {
  return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 90);
}

const norm = (s) => String(s || '').toLowerCase().replace(/\s+/g, ' ').trim();
const words = (s) => norm(s).split(/[\s.,;:!?()"'“”‘’…\-–—/]+/).filter(Boolean);

function countPhrase(text, phrase) {
  const t = norm(text);
  const p = norm(phrase);
  if (!p) return 0;
  let n = 0;
  for (let i = t.indexOf(p); i !== -1; i = t.indexOf(p, i + p.length)) n += 1;
  return n;
}

export function analyzePost(post) {
  const doc = new DOMParser().parseFromString(`<div>${post.content || ''}</div>`, 'text/html');
  const root = doc.body.firstChild;
  const text = root ? root.textContent || '' : '';
  const wordCount = words(text).length;
  const kw = norm(post.focusKeyword);
  const title = post.seoTitle || post.title || '';
  const desc = post.description || '';
  const paragraphs = [...(root ? root.querySelectorAll('p') : [])].map((p) => p.textContent || '').filter((t) => t.trim());
  const firstPara = paragraphs[0] || '';
  const h2s = [...(root ? root.querySelectorAll('h2') : [])].map((h) => h.textContent || '');
  const subheads = [...(root ? root.querySelectorAll('h2, h3') : [])].map((h) => h.textContent || '');
  const imgs = [...(root ? root.querySelectorAll('img') : [])];
  const links = [...(root ? root.querySelectorAll('a[href]') : [])].map((a) => a.getAttribute('href') || '');
  const internal = links.filter((h) => h.startsWith('/') || /hsk360\.com\.vn/i.test(h));
  const kwCount = kw ? countPhrase(text, kw) : 0;
  const kwWords = kw ? words(kw).length : 0;
  const density = wordCount && kwCount ? (kwCount * kwWords * 100) / wordCount : 0;
  const longParas = paragraphs.filter((p) => words(p).length > 150).length;

  const checks = [];
  const add = (ok, text, tip) => checks.push({ ok, text, tip });

  add(kw ? 'good' : 'bad', kw ? `Từ khoá chính: "${post.focusKeyword}"` : 'Chưa nhập từ khoá chính',
    'Từ khoá là cụm từ người học hay gõ trên Google, VD "học tiếng Trung HSK 3".');
  if (kw) {
    add(norm(title).includes(kw) ? (norm(title).startsWith(kw) ? 'good' : 'good') : 'bad',
      norm(title).includes(kw) ? 'Từ khoá có trong tiêu đề' : 'Tiêu đề chưa có từ khoá', 'Đưa từ khoá vào tiêu đề, càng gần đầu càng tốt.');
    add(norm(desc).includes(kw) ? 'good' : 'bad', norm(desc).includes(kw) ? 'Từ khoá có trong mô tả' : 'Mô tả chưa có từ khoá', 'Viết mô tả có chứa từ khoá.');
    const slugKw = slugify(post.focusKeyword);
    add((post.slug || slugify(post.title)).includes(slugKw) ? 'good' : 'warn',
      (post.slug || slugify(post.title)).includes(slugKw) ? 'Từ khoá có trong đường dẫn' : 'Đường dẫn chưa có từ khoá', `VD: /bai-viet/${slugKw}`);
    add(norm(firstPara).includes(kw) ? 'good' : 'bad', norm(firstPara).includes(kw) ? 'Từ khoá có ở đoạn mở đầu' : 'Đoạn mở đầu chưa có từ khoá', 'Nhắc từ khoá ngay trong đoạn văn đầu tiên.');
    add(h2s.some((h) => norm(h).includes(kw)) ? 'good' : 'warn',
      h2s.some((h) => norm(h).includes(kw)) ? 'Từ khoá có trong tiêu đề lớn (H2)' : 'Chưa tiêu đề lớn (H2) nào có từ khoá', 'Dùng nút "Tiêu đề lớn" và cho từ khoá vào ít nhất 1 tiêu đề.');
    const dOk = density >= 0.5 && density <= 2.5;
    add(dOk ? 'good' : kwCount ? 'warn' : 'bad',
      `Từ khoá xuất hiện ${kwCount} lần (mật độ ${density.toFixed(1)}%)`, dOk ? '' : density > 2.5 ? 'Lặp từ khoá quá nhiều, Google có thể đánh giá spam.' : 'Nên có mật độ 0,5% - 2,5%.');
  }
  const tl = title.length;
  add(tl >= 30 && tl <= 60 ? 'good' : tl ? 'warn' : 'bad', `Tiêu đề dài ${tl} ký tự`, 'Đẹp nhất 30 - 60 ký tự để Google không cắt.');
  const dl = desc.length;
  add(dl >= 120 && dl <= 160 ? 'good' : dl ? 'warn' : 'bad', dl ? `Mô tả dài ${dl} ký tự` : 'Chưa có mô tả', 'Đẹp nhất 120 - 160 ký tự, tóm tắt bài và mời người đọc bấm vào.');
  add(wordCount >= 600 ? 'good' : wordCount >= 300 ? 'warn' : 'bad', `Bài dài ${wordCount} từ`, 'Bài từ 600 từ trở lên dễ lên top hơn; tối thiểu 300 từ.');
  add(subheads.length >= 2 ? 'good' : subheads.length ? 'warn' : 'bad', `Có ${subheads.length} tiêu đề phụ (H2/H3)`, 'Chia bài thành các phần có tiêu đề để dễ đọc.');
  add(post.coverUrl ? (post.coverAlt ? 'good' : 'warn') : 'bad',
    post.coverUrl ? (post.coverAlt ? 'Có ảnh đại diện và chú thích ảnh' : 'Ảnh đại diện chưa có chú thích (alt)') : 'Chưa có ảnh đại diện',
    'Ảnh đại diện hiện khi chia sẻ Facebook/Zalo và trên Google.');
  const noAlt = imgs.filter((i) => !(i.getAttribute('alt') || '').trim()).length;
  if (imgs.length) add(noAlt ? 'warn' : 'good', noAlt ? `${noAlt}/${imgs.length} ảnh trong bài chưa có chú thích` : `${imgs.length} ảnh trong bài đều có chú thích`, 'Bấm đúp vào ảnh trong khung soạn để thêm chú thích.');
  else add('warn', 'Bài chưa có ảnh minh hoạ', 'Thêm 1-2 ảnh giúp bài hấp dẫn hơn.');
  add(internal.length ? 'good' : 'warn', internal.length ? `Có ${internal.length} link tới trang khác trong web` : 'Chưa có link tới trang khác trong HSK 360',
    'Chèn link tới khoá học liên quan, VD /courses/... giúp người đọc đăng ký học.');
  add(longParas ? 'warn' : 'good', longParas ? `${longParas} đoạn văn quá dài (trên 150 từ)` : 'Đoạn văn ngắn gọn, dễ đọc', 'Chia đoạn dài thành 2-3 đoạn nhỏ.');

  const score = Math.round((checks.reduce((s, c) => s + (c.ok === 'good' ? 1 : c.ok === 'warn' ? 0.5 : 0), 0) / checks.length) * 100);
  return { checks, score, wordCount };
}

export const scoreColor = (s) => (s >= 80 ? '#15803d' : s >= 50 ? '#b45309' : '#b91c1c');
export const scoreLabel = (s) => (s >= 80 ? 'Tốt' : s >= 50 ? 'Tạm được' : 'Cần sửa');
