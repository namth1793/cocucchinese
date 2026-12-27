/** Khung bài viết "Học Easy Steps 1 / 2 theo từng bài": ghép nội dung ở easySteps1.js, easySteps2.js thành HTML. */
const { zh, table, list, post } = require('./bookPostKit');

/** Bọc các đoạn chữ Hán trong <span lang="zh"> để trình duyệt chọn đúng phông và Google hiểu đúng ngôn ngữ. */
const HAN = /[\u3400-\u9fff\u3007](?:[\u3400-\u9fff\u3007，。？！、：…\s/]*[\u3400-\u9fff\u3007。？！…])?/g;
const mark = (s) => String(s).split(/(<[^>]*>)/).map((x) => (x.startsWith('<') ? x : x.replace(HAN, (m) => zh(m)))).join('');
const p = (s) => `<p>${mark(s)}</p>`;
const example = (row) => { const [h, py, v] = row.split('|'); return `${zh(h)}<br>${py}<br><em>${v}</em>`; };
const ol = (items) => list(items.map(mark), 'ol');

function article(book, l) {
  const at = book.lessons.indexOf(l);
  const next = book.lessons[at + 1];
  const prev = book.lessons[at - 1];
  const name = `${book.name} bài ${l.n}`;
  const to = (x) => post(book.slug(x.n), `bài ${x.n}: ${x.vi} ${mark(x.hz)}`);
  const go = [
    next ? `Sang ${to(next)}.` : book.end,
    prev ? `Muốn ôn lại thì mở ${to(prev)}.` : '',
    `Cả 15 bài của quyển này nằm trong <a href="${book.course}">khoá ${book.name}</a>.`
  ].filter(Boolean).join(' ');
  return [
    `<p><strong>${name}</strong> ${mark(l.lead)}</p>`,
    `<p>Muốn nghe và làm bài được chấm điểm ngay, bạn mở <a href="/lessons/${l.id}">bài học tương tác bài ${l.n}: ${l.vi}</a>.${l.more ? ` ${mark(l.more)}` : ''}</p>`,
    `<h2>Từ vựng ${name}</h2>`,
    table(['Chữ Hán', 'Pinyin', 'Nghĩa'], l.vocab.map((r) => { const [h, py, v] = r.split('|'); return [zh(h), py, v]; })),
    ...(l.tip ? [`<p><strong>Mẹo nhớ:</strong> ${mark(l.tip)}</p>`] : []),
    `<h2>${l.gramTitle || 'Mẫu câu và ngữ pháp cần nắm'}</h2>`,
    ...l.gram.flatMap(([title, text, ex], i) => [`<h3>${i + 1}. ${mark(title)}</h3>`, p(text), ...(ex ? [list(ex.map(example))] : [])]),
    `<h2>${l.diaTitle || 'Hội thoại mẫu'}</h2>`,
    `<p>Đoạn này do HSK 360 tự viết theo từ vựng của bài.</p>`,
    ...l.dia.map((r) => { const [who, h, py, v] = r.split('|'); return `<p><strong>${who}:</strong> ${zh(h)}<br>${py}<br><em>${v}</em></p>`; }),
    `<h2>Bài tập ${name} có đáp án</h2>`,
    ol(l.ex.map(([q]) => q)),
    '<h3>Đáp án</h3>',
    ol(l.ex.map(([, a]) => a)),
    '<h2>Câu hỏi hay gặp</h2>',
    ...l.faq.flatMap(([q, a]) => [`<h3>${mark(q)}</h3>`, p(a)]),
    '<h3>Học tiếp bài nào?</h3>',
    `<p>${go}</p>`
  ].join('\n');
}

/** Tên và phần giới thiệu của bài học trên web. `vi` là cụm từ người Việt hay gõ trên Google, `short` là tên ngắn trên ảnh bìa bài viết. */
const lessonText = (book, l) => ({
  title: `Bài ${l.n}: ${l.vi} - ${l.hz}`,
  description: l.desc,
  content: `${l.desc}\n\nMột số từ trong bài: ${l.vocab.slice(0, 8).map((r) => { const [h, py, v] = r.split('|'); return `${h} (${py}) ${v}`; }).join(', ')}.`
});
const pageTitle = (book, l) => `${book.short} bài ${l.n}: ${l.vi} ${l.hz}`;

/** Cụm từ hay tìm đứng trước; dài quá 60 chữ thì gọi tên sách ngắn, tránh bị Google cắt. */
const seoTitle = (book, l, name) => {
  const full = `${l.vi} - ${name}`;
  return full.length <= 60 ? full : `${l.vi} - ${book.short} bài ${l.n}`;
};

const posts = (book) => book.lessons.map((l) => {
  const name = `${book.name} bài ${l.n}`;
  return {
    slug: book.slug(l.n), cover: `${book.slug(l.n)}.jpg`, category: book.series, order: l.n,
    title: `${name}: ${l.vi} (${l.hz}) - từ vựng, mẫu câu, bài tập`,
    seoTitle: seoTitle(book, l, name),
    description: l.desc, focusKeyword: name, coverAlt: `${name}: ${l.hz}, ${l.short.toLowerCase()}`,
    content: article(book, l),
    art: { badge: `${book.name} · Unit ${Math.ceil(l.n / 3)}`, title: [`Bài ${l.n}`, l.short], sub: 'Từ vựng · Mẫu câu · Bài tập', hanzi: l.big }
  };
});

module.exports = { posts, lessonText, pageTitle, mark, example, ol };
