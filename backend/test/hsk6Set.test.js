const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { cleanSections, grade, forStudent, stageAt, keepClosed } = require('../src/routes/mockExams');

const load = (id) => { const d = require(`../src/data/hsk6Set/${id}.json`); return { ...d, sections: cleanSections(d.sections), stages: (d.stages || []).map((s) => ({ ...s, audioUrl: s.audio ? '/uploads/media/x.mp3' : '' })) }; };
const qs = (exam) => exam.sections.flatMap((s) => s.questions);
const asset = (id, f) => fs.existsSync(path.join(__dirname, '..', 'seed-assets', 'exams', id, f));

for (const n of [1, 2, 3, 4, 5]) {
  const exam = load(`hsk-6-de-${n}`);
  test(`HSK 6 đề ${n}: đủ 82 câu theo cấu trúc đề mới, câu nào cũng có đáp án`, () => {
    const parts = {};
    exam.sections.forEach((s) => { parts[s.part] = (parts[s.part] || 0) + s.questions.length; });
    assert.deepStrictEqual(Object.values(parts), [8, 20, 12, 10, 10, 20, 1, 1]);
    assert.deepStrictEqual(qs(exam).map((q) => q.id), Array.from({ length: 82 }, (_, i) => `q${i + 1}`));
    let t = 0;
    exam.sections.forEach((s) => s.questions.forEach((q) => {
      if (q.type === 'text') { assert.ok(q.sampleAnswer && q.minChars && q.criteria); return; }
      const keys = (q.options.length ? q.options : s.sharedOptions).map((o) => o.key);
      assert.ok(keys.includes(q.answer) && q.explanation, q.id);
      if (s.skill === 'nghe') { assert.ok(q.audioStart > t && q.audioEnd <= s.audioEnd && q.audioStart >= s.audioStart, q.id); t = q.audioStart; }
    }));
    assert.strictEqual(exam.stages.reduce((a, x) => a + x.minutes, 0), exam.durationMinutes);
    assert.ok(asset(exam.id, 'nghe.mp3'));
  });

  test(`HSK 6 đề ${n}: chấm đúng hết được 200 điểm, bài viết chờ chấm; không lộ đáp án khi thi`, () => {
    const g = grade(exam, Object.fromEntries(qs(exam).map((q) => [q.id, q.answer])));
    assert.deepStrictEqual([g.score, g.max, g.sections.length, g.sections.reduce((a, s) => a + s.pending, 0)], [200, 200, 8, 2]);
    const sent = JSON.stringify(forStudent(exam).sections);
    ['"answer"', 'explanation', 'sampleAnswer', 'transcript', 'Câu hỏi trong bài nghe'].forEach((k) => assert.ok(!sent.includes(k), k));
  });

  test(`HSKK 6 đề ${n + 1}: 5 câu nói có bài mẫu, gợi ý, tiêu chí, đủ file`, () => {
    const raw = require(`../src/data/hsk6Set/hskk-6-de-${n + 1}.json`);
    assert.deepStrictEqual(raw.sections.map((s) => s.questions.length), [2, 1, 2]);
    qs(raw).forEach((q) => {
      assert.ok(q.sampleAnswer.includes('[vi]') && q.hints && q.criteria, q.id);
      [q.audio, q.image].filter(Boolean).forEach((f) => assert.ok(asset(raw.id, f), f));
    });
  });
}

test('hết giờ kỹ năng trước thì tự sang kỹ năng sau, kỹ năng đã qua không sửa được đáp án', () => {
  const exam = load('hsk-6-de-1');
  const t0 = Date.parse('2026-01-01T00:00:00Z');
  const at = (min) => stageAt(exam, { index: 0, startedAt: new Date(t0).toISOString() }, t0 + min * 60000).index;
  assert.deepStrictEqual([at(0), at(29.9), at(30), at(69), at(70), at(500)], [0, 0, 1, 1, 2, 2]);
  const attempt = { stage: { index: 1 }, answers: { q1: 'A' } };
  assert.deepStrictEqual(keepClosed(exam, attempt, { q1: 'B', q2: 'C', q41: 'D' }), { q1: 'A', q41: 'D' });
});
