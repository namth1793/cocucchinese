const fs = require('fs');
const path = require('path');

/**
 * Phần chữa đề (từ mới, ngữ pháp, dịch câu hỏi, giải thích từng đáp án) của các đề có sẵn: data/hsk6Set/teach/<id đề>.json.
 *   sections[id]  = { title, titleVi, words, grammar }      từ mới + ngữ pháp của 1 bài nghe / bài đọc
 *   questions[id] = { question, why, options: [{ key, text }], sample } (bài nghe ngắn 1 câu có luôn words, grammar)
 *   grammar, compare = ngữ pháp trọng tâm và cặp từ dễ nhầm của cả đề
 * Để ngoài bản ghi đề nên sửa nội dung chữa đề không đụng tới đề admin đã chỉnh.
 */
const DIR = path.join(__dirname, '..', 'data', 'hsk6Set');
const IDS = new Set(fs.readdirSync(path.join(DIR, 'teach')).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5)));

const hasTeach = (exam) => IDS.has(exam.id);
const shape = (q) => JSON.stringify([q.prompt || '', q.answer || '', (q.options || []).map((o) => [o.key, o.text || ''])]);
const byQuestion = (exam) => new Map((exam.sections || []).flatMap((s) => (s.questions || []).map((q) => [q.id, { s, q }])));

/** Nội dung chữa đề. Câu nào admin đã sửa khác bản gốc thì bỏ lời giải câu đó, tránh giải thích lệch đáp án. */
function teachOf(exam) {
  if (!hasTeach(exam)) return null;
  const teach = require(path.join(DIR, 'teach', `${exam.id}.json`));
  const original = byQuestion(require(path.join(DIR, `${exam.id}.json`)));
  const questions = {};
  byQuestion(exam).forEach(({ s, q }, id) => {
    const o = original.get(id);
    if (!o || !teach.questions[id]) return;
    const same = shape(q) === shape(o.q) && shape({ options: s.sharedOptions }) === shape({ options: o.s.sharedOptions });
    if (same) questions[id] = teach.questions[id];
  });
  return { ...teach, questions };
}

module.exports = { hasTeach, teachOf };
