/** Phần dùng chung cho các bài giới thiệu từng quyển sách (giáo trình HSK, YCT). */
const zh = (s) => `<span lang="zh">${s}</span>`;
const table = (head, rows) => `<table>
<thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead>
<tbody>
${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('\n')}
</tbody>
</table>`;
const list = (items, tag = 'ul') => `<${tag}>\n${items.map((i) => `<li>${i}</li>`).join('\n')}\n</${tag}>`;
const post = (slug, text) => `<a href="/bai-viet/${slug}">${text}</a>`;
const vocab = (rows) => table(['Chữ Hán', 'Pinyin', 'Nghĩa'], rows.map(([h, p, v]) => [zh(h), p, v]));

/** Bảng bài học: [chữ Hán, pinyin, nghĩa]. `ids` là mã bài trên web theo thứ tự, có thì gắn link vào chữ Hán. */
const lessons = (rows, { ids = [], from = 1 } = {}) => table(['Bài', 'Tên bài', 'Nghĩa'], rows.map(([h, p, v], i) => {
  const name = ids[i] ? `<a href="/lessons/${ids[i]}">${zh(h)}</a>` : zh(h);
  return [String(from + i), p ? `${name}<br>${p}` : name, v];
}));

const GIA_SU = '<a href="/gia-su-tieng-trung">gia sư tiếng Trung 1 kèm 1</a>';

module.exports = { zh, table, list, post, vocab, lessons, GIA_SU };
