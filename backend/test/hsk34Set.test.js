const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { cleanSections, grade, forStudent } = require('../src/routes/mockExams');

const SHAPE = { 3: [10, 10, 10, 10, 10, 10, 5, 5], 4: [14, 18, 10, 16, 6, 5, 1] };

for (const level of [3, 4]) for (let n = 1; n <= 10; n += 1) {
  const id = `hsk-${level}-de-${n}`;
  const raw = require(`../src/data/hsk34Set/${id}.json`);
  const exam = { ...raw, sections: cleanSections(raw.sections) };
  const qs = exam.sections.flatMap((s) => s.questions);
  const asset = (f) => assert.ok(fs.existsSync(path.join(__dirname, '..', 'seed-assets', 'exams', id, f)), f);

  test(`HSK ${level} đề ${n}: đủ 70 câu theo cấu trúc mới, đáp án và mốc nghe hợp lệ, đủ file`, () => {
    const parts = {};
    exam.sections.forEach((s) => { parts[s.part] = (parts[s.part] || 0) + s.questions.length; });
    assert.deepStrictEqual(Object.values(parts), SHAPE[level]);
    assert.deepStrictEqual(qs.map((q) => q.id), Array.from({ length: 70 }, (_, i) => `q${i + 1}`));
    let t = -1;
    exam.sections.forEach((s) => {
      s.questions.forEach((q) => {
        if (q.type === 'text') { assert.ok(q.answer || (q.sampleAnswer && q.criteria), q.id); return; }
        const keys = (q.options.length ? q.options : s.sharedOptions).map((o) => o.key);
        assert.ok(keys.includes(q.answer) && new Set(keys).size === keys.length, q.id);
        if (s.skill !== 'nghe') return;
        assert.ok(q.audioStart > t && q.audioEnd > q.audioStart && q.audioStart >= s.audioStart && q.audioEnd <= s.audioEnd, q.id);
        t = q.audioStart;
      });
    });
    assert.strictEqual(exam.stages.reduce((a, x) => a + x.minutes, 0), exam.durationMinutes);
    asset('nghe.mp3');
    raw.sections.forEach((s) => [...(s.sharedOptions || []), ...s.questions].forEach((x) => x.image && asset(x.image)));
  });

  test(`HSK ${level} đề ${n}: trả lời đúng thì chấm đúng hết, không lộ đáp án khi thi`, () => {
    const g = grade(exam, Object.fromEntries(qs.map((q) => [q.id, q.answer])));
    assert.strictEqual(g.score, g.max);
    assert.strictEqual(g.sections.reduce((a, s) => a + s.pending, 0), level === 3 ? 5 : 6);
    const sent = JSON.stringify(forStudent(exam).sections);
    ['"answer"', 'sampleAnswer', 'transcript', '[py]'].forEach((k) => assert.ok(!sent.includes(k), k));
  });
}

const { teachOf, hasTeach, strategyOf, courseGuides } = require('../src/services/examTeach');

[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].forEach((no) => test(`HSK 3 đề ${no}: câu nào cũng có giải thích, từ mới, ngữ pháp, bản dịch; bài mẹo có đủ 8 dạng bài`, () => {
  const exam = { ...require(`../src/data/hsk34Set/hsk-3-de-${no}.json`) };
  exam.sections = cleanSections(exam.sections);
  const t = teachOf(exam);
  exam.sections.forEach((s) => s.questions.forEach((q) => {
    const x = t.questions[q.id];
    assert.ok(x && x.question !== '' && x.words.length >= 2 && x.grammar.length, q.id);
    assert.strictEqual((x.transcript || x.sample).split('\n').filter((l) => l.startsWith('[py]')).length, (x.transcript || x.sample).split('\n').filter((l) => l.startsWith('[vi]')).length, q.id);
    if (q.type === 'text') return;
    assert.deepStrictEqual(x.options.map((o) => o.key), (q.options.length ? q.options : s.sharedOptions).map((o) => o.key), q.id);
  }));
  // Ngữ pháp trọng tâm cả đề mới soạn cho đề 1, 2.
  if (no <= 2) assert.ok(t.grammar.length === 6 && t.compare.length === 5);
  const g = strategyOf(exam);
  assert.strictEqual(g.tabs.length, 9);
  g.tabs.slice(1).forEach((x) => assert.ok(t.questions[x.first] && x.text.includes('## Làm thử'), x.id));
  assert.strictEqual(courseGuides('HSK3')[0].examId, 'hsk-3-de-1');
  assert.ok(!hasTeach({ id: 'hsk-5-de-1' }) && !strategyOf({ id: 'hsk-5-de-1' }));
  assert.ok(!JSON.stringify(forStudent(exam)).includes('Vì sao'));
}));

[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].forEach((no) => test(`HSK 4 đề ${no}: câu nào cũng có giải thích, từ mới, ngữ pháp, bản dịch`, () => {
  const exam = { ...require(`../src/data/hsk34Set/hsk-4-de-${no}.json`) };
  exam.sections = cleanSections(exam.sections);
  const t = teachOf(exam);
  exam.sections.forEach((s) => s.questions.forEach((q) => {
    const x = t.questions[q.id];
    assert.ok(x && x.question !== '' && x.words.length >= 2 && x.grammar.length, q.id);
    if (q.type === 'text') return;
    assert.deepStrictEqual(x.options.map((o) => o.key), (q.options.length ? q.options : s.sharedOptions).map((o) => o.key), q.id);
  }));
  assert.ok(!JSON.stringify(forStudent(exam)).includes('Vì sao'));
}));
