const fs = require('fs');
const path = require('path');

/**
 * Màu của bài học HTML, đổi lúc gửi file (xem exposeState.js); file gốc và bài đang làm dở không bị đụng tới.
 * 1. Nền chung (nen.css) cho MỌI bài, kể cả bài tải lên sau này: trời mây ở đầu trang, đồi xanh ở chân trang.
 * 2. Các khuôn màu cam đào, đỏ, trắng: đổi thêm bảng màu và nút sang xanh lá như các bài mới của trung tâm.
 * CSS chèn ngay sau <title>, viết với `html body` / `html:root` để thắng các luật của file.
 */
const css = (name) => fs.readFileSync(path.join(__dirname, 'greenTheme', `${name}.css`), 'utf8');
const BACKGROUND = css('nen');
const THEMES = [
  { css: css('sgk'), match: (title, head) => /--bg:\s*#fdefe4/.test(head) },
  { css: css('viet'), match: (title) => /^Luyện viết CNN/.test(title) },
  { css: css('ngay'), match: (title) => title.startsWith('HSK360 · Ngày tháng · Giờ') },
  { css: css('motngay'), match: (title, head) => title.startsWith('MỘT NGÀY CỦA TÔI') && head.includes('html,body{background:#fff') },
  { css: css('kiemtra'), match: (title) => /^HSK360 \| (Ôn tập tương tác|Bài kiểm tra 45 phút)/.test(title) },
  { css: css('sbt3'), match: (title, head) => /--red:\s*#C0201A;[^}]*--brown:\s*#9B3A2A/.test(head) },
  { css: css('dethi'), match: (title, head) => head.includes('.sky{position:fixed') }
];
// Trang bảng giá và đăng ký, không phải bài học (tên trung tâm ở đầu có thể là tên cũ, lúc này chưa đổi).
const NOT_LESSON = / · Đăng ký & thanh toán khóa/;

/**
 * Khoá HSK1 2.0: trung tâm đang tự sửa, các file này giữ nguyên (mã file: phiên bản hiện tại).
 * Tải bản mới lên thì phiên bản tăng, bài tự theo nền chung.
 */
const KEEP = {
  'b0be1a43-a2f2-49bc-aa40-0e8e237fb0c4': 1,
  '8abd9837-2350-4013-9169-9db24cd820bf': 1,
  '8a3518dc-f2f5-4357-85a0-357268254d4c': 1,
  '7a0e5e4e-8b4b-4fdb-bd07-c3f20020e156': 3,
  '421a7153-63c8-4860-8c65-115f9bd81d71': 1,
  'c21d5639-0fb2-4160-94e2-798964193f52': 1,
  'bf52066f-49e6-457b-9de5-a2791acb7e40': 3,
  '2337ef96-dc1b-43b0-ad90-5a301ef2c47c': 1,
  '9915bc6f-22d3-44f7-a3a0-06d2113e55a3': 1,
  '08fcddd7-ee0c-4c15-9d80-a6add10605e8': 1,
  'cef1e463-38b0-4278-a738-82af56ca3a1c': 1,
  'e41d6162-a932-4ea5-9a8a-3c87542a56d4': 1,
  '7338d87e-50fe-4dc8-bd3b-e56376f38c95': 1,
  '896565f1-9787-47f8-885e-020985453d87': 1,
  '35abca43-8366-4274-b9dc-7d636ac7ef3b': 1,
  '7ebf0882-8077-4989-9879-d9025885d10e': 1,
  'bd5835b4-b0bf-4f19-b33b-444ec0226ea8': 1,
  'e70bf244-0e1d-4ff8-afd0-8cb082fe16dd': 1
};
const keepsOwnLook = (page) => !!page && (page.version || 0) <= (KEEP[page.id] || -1);

/** Đoạn CSS cho file có phần đầu `head`, hoặc '' nếu không phải bài học. */
function greenTheme(head) {
  const title = (head.match(/<title>([^<]*)<\/title>/) || [])[1];
  if (title === undefined || NOT_LESSON.test(title.trim())) return '';
  const theme = THEMES.find((t) => t.match(title.trim(), head));
  return `<style>${BACKGROUND}${theme ? theme.css : ''}</style>`;
}

module.exports = { greenTheme, keepsOwnLook };
