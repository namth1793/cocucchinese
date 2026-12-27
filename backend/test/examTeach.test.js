const test = require('node:test');
const assert = require('node:assert');
const { cleanSections, forStudent } = require('../src/routes/mockExams');
const { hasTeach, teachOf } = require('../src/services/examTeach');

const load = (id) => { const d = JSON.parse(JSON.stringify(require(`../src/data/hsk6Set/${id}.json`))); return { ...d, sections: cleanSections(d.sections), stages: d.stages || [] }; };

for (const n of [1, 2, 3, 4, 5]) {
  test(`Chữa đề HSK 6 đề ${n}: câu nào cũng có giải thích đủ đáp án, từ mới, ngữ pháp`, () => {
    const exam = load(`hsk-6-de-${n}`);
    const t = teachOf(exam);
    exam.sections.forEach((s) => s.questions.forEach((q) => {
      const x = t.questions[q.id];
      assert.ok(x, q.id);
      const notes = x.words ? x : t.sections[s.id];
      assert.ok(notes.grammar.length >= 2, `ngữ pháp ${q.id}`);
      if (q.type === 'text') { assert.ok(x.question && x.sample.includes('[vi]')); return; }
      assert.ok(notes.words.length >= 3, `từ mới ${q.id}`);
      const keys = (q.options.length ? q.options : s.sharedOptions).map((o) => o.key);
      assert.deepStrictEqual(x.options.map((o) => o.key), keys, q.id);
      assert.ok(x.options.every((o) => o.text));
    }));
    assert.ok(t.grammar.length === 6 && t.compare.length);
  });
}

test('Chữa đề: đề đang thi không kèm lời giải; câu admin đã sửa thì bỏ lời giải cũ; đề khác không có', () => {
  const exam = load('hsk-6-de-1');
  const sent = JSON.stringify(forStudent(exam));
  assert.ok(sent.includes('"hasTeach":true') && !sent.includes('"grammar"') && !sent.includes('Dịch đề'));
  exam.sections[0].questions[0].answer = 'Z';
  const t = teachOf(exam);
  assert.ok(!t.questions.q1 && t.questions.q2);
  assert.ok(!hasTeach({ id: 'abc' }) && teachOf({ id: '../x' }) === null);
});
