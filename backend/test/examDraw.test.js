const test = require('node:test');
const assert = require('node:assert');
const { drawQuestions, onlyDrawn, cleanSections, grade } = require('../src/routes/mockExams');
const data = require('../src/data/hskk6Exam1.json');

const exam = { ...data, sections: cleanSections(data.sections) };

test('mỗi lượt thi HSKK 6 rút đúng 2 + 1 + 2 câu, giữ thứ tự đề', () => {
  const all = exam.sections.flatMap((s) => s.questions.map((q) => q.id));
  for (let i = 0; i < 50; i += 1) {
    const ids = drawQuestions(exam);
    assert.deepStrictEqual(onlyDrawn(exam, ids).sections.map((s) => s.questions.length), [2, 1, 2]);
    assert.deepStrictEqual(ids, all.filter((id) => ids.includes(id)));
  }
});

test('chấm điểm chỉ tính các câu đã rút', () => {
  const drawn = onlyDrawn(exam, drawQuestions(exam));
  const ids = drawn.sections.flatMap((s) => s.questions.map((q) => q.id));
  const g = grade(drawn, {}, Object.fromEntries(ids.map((id) => [id, { points: 80, parts: [16, 20, 16, 16, 12] }])));
  assert.deepStrictEqual([g.score, g.max, g.passed], [80, 100, true]);
  assert.deepStrictEqual(g.results[ids[0]].parts, [16, 20, 16, 16, 12]);
});

test('đề không đặt số câu rút thì giữ nguyên cả đề', () => {
  const plain = { sections: exam.sections.map((s) => ({ ...s, pick: 0 })) };
  assert.strictEqual(drawQuestions(plain), null);
  assert.strictEqual(onlyDrawn(plain, null), plain);
});

test('bài mẫu, lời nghe, hướng dẫn không bị cắt khi lưu', () => {
  exam.sections.forEach((s, i) => {
    assert.strictEqual(s.guide, data.sections[i].guide.trim());
    s.questions.forEach((q, j) => ['sampleAnswer', 'hints', 'transcript', 'criteria'].forEach((k) => assert.strictEqual(q[k], (data.sections[i].questions[j][k] || '').trim())));
  });
});
