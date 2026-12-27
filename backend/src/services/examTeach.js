const fs = require('fs');
const path = require('path');

/**
 * Phần chữa đề (từ mới, ngữ pháp, dịch câu hỏi, giải thích từng đáp án) của các đề có sẵn: data/<bộ đề>/teach/<id đề>.json.
 *   sections[id]  = { title, titleVi, words, grammar }      từ mới + ngữ pháp của 1 bài nghe / bài đọc
 *   questions[id] = { question, why, options: [{ key, text }], sample, transcript } (bài nghe ngắn 1 câu có luôn words, grammar)
 *   grammar, compare = ngữ pháp trọng tâm và cặp từ dễ nhầm của cả đề
 * Để ngoài bản ghi đề nên sửa nội dung chữa đề không đụng tới đề admin đã chỉnh.
 */
const DATA = path.join(__dirname, '..', 'data');
const jsonIn = (dir) => fs.readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5));
const DIRS = new Map(['hsk6Set', 'hsk34Set'].flatMap((set) => jsonIn(path.join(DATA, set, 'teach')).map((id) => [id, path.join(DATA, set)])));

/**
 * Bài "Mẹo làm bài và chiến lược" học trước khi thi: data/hsk34Set/guide/<cấp>.json
 *   { title, description, course: mã khoá, exams: [id đề], tabs: [{ id, label, sub, title, lead, text, first: câu đầu của phần trong đề }] }
 */
const GUIDES = jsonIn(path.join(DATA, 'hsk34Set', 'guide')).map((f) => require(path.join(DATA, 'hsk34Set', 'guide', `${f}.json`)));
const strategyOf = (exam) => GUIDES.find((g) => g.exams.includes(exam.id)) || null;
/** Bài hướng dẫn hiện trong khoá học, mở ở đề đầu tiên của bài. */
const courseGuides = (code) => GUIDES.filter((g) => g.course === code).map((g) => ({ examId: g.exams[0], title: g.title, description: g.description }));

const hasTeach = (exam) => DIRS.has(exam.id);
const shape = (q) => JSON.stringify([q.prompt || '', q.answer || '', (q.options || []).map((o) => [o.key, o.text || ''])]);
const byQuestion = (exam) => new Map((exam.sections || []).flatMap((s) => (s.questions || []).map((q) => [q.id, { s, q }])));

/** Nội dung chữa đề. Câu nào admin đã sửa khác bản gốc thì bỏ lời giải câu đó, tránh giải thích lệch đáp án. */
function teachOf(exam) {
  if (!hasTeach(exam)) return null;
  const dir = DIRS.get(exam.id);
  const teach = require(path.join(dir, 'teach', `${exam.id}.json`));
  const original = byQuestion(require(path.join(dir, `${exam.id}.json`)));
  const questions = {};
  byQuestion(exam).forEach(({ s, q }, id) => {
    const o = original.get(id);
    if (!o || !teach.questions[id]) return;
    const same = shape(q) === shape(o.q) && shape({ options: s.sharedOptions }) === shape({ options: o.s.sharedOptions });
    if (same) questions[id] = teach.questions[id];
  });
  return { ...teach, questions };
}

module.exports = { hasTeach, teachOf, strategyOf, courseGuides };
