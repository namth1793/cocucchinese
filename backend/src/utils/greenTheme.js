const fs = require('fs');
const path = require('path');

/**
 * Các khuôn bài học màu cam đào, đỏ, trắng: đổi bảng màu sang nền trời, nút xanh lá như các bài mới của trung tâm.
 * Đoạn CSS chèn ngay sau <title> lúc gửi file (xem exposeState.js), viết với `html body` / `html:root` để thắng các luật
 * của file; file gốc và bài đang làm dở không bị đụng tới. Bài mới tải lên cùng khuôn cũng tự đổi theo.
 * HSK 1 giữ màu cũ theo ý trung tâm: tiêu đề "Ôn tập HSK 1 …" (khoá HSK 1) và "Ôn tập Bài …" (khoá HSK1 2.0).
 */
const css = (name) => fs.readFileSync(path.join(__dirname, 'greenTheme', `${name}.css`), 'utf8');
const THEMES = [
  { css: css('sgk'), match: (title, head) => /--bg:\s*#fdefe4/.test(head) && !/^Ôn tập (HSK ?1(?!\d)|Bài)/.test(title) },
  { css: css('viet'), match: (title) => /^Luyện viết CNN/.test(title) },
  { css: css('ngay'), match: (title) => title.startsWith('HSK360 · Ngày tháng · Giờ') },
  { css: css('motngay'), match: (title, head) => title.startsWith('MỘT NGÀY CỦA TÔI') && head.includes('html,body{background:#fff') },
  { css: css('kiemtra'), match: (title) => /^HSK360 \| (Ôn tập tương tác|Bài kiểm tra 45 phút)/.test(title) }
];

/** Đoạn CSS cho file có phần đầu `head`, hoặc '' nếu file không thuộc khuôn nào ở trên. */
function greenTheme(head) {
  const title = (head.match(/<title>([^<]*)<\/title>/) || [])[1];
  if (title === undefined) return '';
  const theme = THEMES.find((t) => t.match(title.trim(), head));
  return theme ? `<style>${theme.css}</style>` : '';
}

module.exports = { greenTheme };
