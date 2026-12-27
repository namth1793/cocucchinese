/** Khung bài viết "Học HSK 4 theo từng bài" và phần giới thiệu bài học: ghép nội dung ở hsk4Lessons.js. */
const { zh, table, list, post, vocab } = require('./bookPostKit');
const { mark, example, ol } = require('./easyStepsKit');

const split = (r) => r.split('|');
const p = (s) => `<p>${mark(s)}</p>`;

function extraBlock([title, kind, ...rest]) {
  const body = kind === 'ol' ? ol(rest[0]) : table(rest[0], rest[1].map((r) => r.map(mark)));
  return [`<h2>${title}</h2>`, body];
}

function article(book, l) {
  const at = book.lessons.indexOf(l);
  const name = `${book.name} bài ${l.n}`;
  const to = (x) => post(book.slug(x.n), `bài ${x.n}: ${mark(x.hz)} (${x.vi})`);
  const [prev, next] = [book.lessons[at - 1], book.lessons[at + 1]];
  const go = [
    next && `Sang ${to(next)}.`,
    prev && `Muốn ôn lại thì mở ${to(prev)}.`,
    `Xem đủ các bài ở <a href="${book.course}">khoá ${book.name}</a>, hoặc đọc ${post('giao-trinh-hsk-4', 'giới thiệu giáo trình HSK 4 bản 3.0')}.`
  ].filter(Boolean).join(' ');
  return [
    `<p><strong>${name}</strong> ${mark(l.lead)}</p>`,
    `<p>Muốn nghe và làm bài được chấm điểm ngay, bạn mở <a href="/lessons/${l.id}">bài học tương tác ${name}</a>, chọn phần "Bài khóa bổ sung HSK4 3.0" để học đúng nội dung của bài này.</p>`,
    `<h2>Từ vựng ${name} (3.0)</h2>`,
    vocab(l.vocab.map(split)),
    ...(l.vocabNote ? [p(l.vocabNote)] : []),
    `<p><strong>Mẹo nhớ:</strong> ${mark(l.tip)}</p>`,
    ...(l.extra ? extraBlock(l.extra) : []),
    `<h2>Ngữ pháp ${name}: 4 mẫu câu nên nắm</h2>`,
    ...l.gram.flatMap(([title, text, ex], i) => [`<h3>${i + 1}. ${mark(title)}</h3>`, p(text), list(ex.map(example))]),
    '<h2>Hội thoại mẫu</h2>',
    '<p>Đoạn này do HSK 360 tự viết theo từ vựng của bài, không chép từ sách.</p>',
    ...l.dia.map((r) => { const [who, h, py, v] = split(r); return `<p><strong>${who}:</strong> ${zh(h)}<br>${py}<br><em>${v}</em></p>`; }),
    `<h2>Bài tập ${name} có đáp án</h2>`,
    ol(l.ex.map(([q]) => q)),
    '<h3>Đáp án</h3>',
    ol(l.ex.map(([, a]) => a)),
    '<h2>Câu hỏi hay gặp</h2>',
    ...l.faq.flatMap(([q, a]) => [`<h3>${mark(q)}</h3>`, p(a)]),
    `<h3>Bài ${l.n} trong sách của tôi có tên khác?</h3>`,
    `<p>Nếu bài ${l.n} của bạn tên là ${zh(l.oldName)} thì bạn đang dùng giáo trình chuẩn HSK 4 cũ. Mở <a href="/lessons/${l.old}">bài ${l.n} khoá HSK 4 2.0</a> để học đúng sách.</p>`,
    '<h3>Học tiếp bài nào?</h3>',
    `<p>${go}</p>`
  ].join('\n');
}

/** Tên và phần giới thiệu của bài học trên web, cùng kiểu với bài 1 đến 9 của khoá. */
const lessonText = (l) => ({
  title: `Bài ${l.n}: ${l.hz} - ${l.vi}`,
  description: l.desc,
  content: `${l.desc}\n\nMột số từ trong bài: ${l.vocab.slice(0, 8).map((r) => { const [h, py, v] = split(r); return `${h} (${py}) ${v}`; }).join(', ')}.`
});

const posts = (book) => book.lessons.map((l) => {
  const name = `${book.name} bài ${l.n}`;
  return {
    slug: book.slug(l.n), cover: `${book.slug(l.n)}.jpg`, category: book.series, order: l.n,
    title: `${name} (3.0): ${l.hz} (${l.vi}) - từ vựng, ngữ pháp, bài tập`,
    seoTitle: `${name} (3.0) ${l.hz}: từ vựng, ngữ pháp, bài tập`,
    description: l.desc, focusKeyword: name, coverAlt: `${name} giáo trình 3.0: ${l.hz}, ${l.vi.toLowerCase()}`,
    content: article(book, l),
    art: { badge: `${book.name} · Giáo trình 3.0`, title: [`Bài ${l.n}: ${l.hz}`, l.short], sub: 'Từ vựng · Ngữ pháp · Bài tập', hanzi: l.big }
  };
});

module.exports = { posts, lessonText };
