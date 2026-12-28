const test = require('node:test');
const assert = require('node:assert');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const { KITS, OLD, START, slimExam, oldPaper, oldMedia, reviewPool } = require('../src/services/reviewKit');
const items = require('../src/data/reviewFiles');

const dirOf = (kit) => path.join(__dirname, '../src/data', kit.level === 'hsk-6' ? 'hsk6Set' : 'hsk34Set');

test('đề ôn có phần thêm: có file gốc và đề phòng thi cùng nội dung', () => {
  Object.entries(KITS).forEach(([id, kit]) => {
    assert.ok(items.some((i) => i.exam.id === id), id);
    assert.ok(fs.existsSync(path.join(dirOf(kit), `${kit.paper}.json`)), kit.paper);
  });
  assert.equal(Object.keys(KITS).length, 25);
  assert.match(START, /renderAll\(\)/);
});

test('mã chèn vào trang ôn đề không lỗi cú pháp', () => {
  ['reviewExtra.client.js', 'resultCapture.client.js'].forEach((f) => {
    new vm.Script(fs.readFileSync(path.join(__dirname, '../src/utils', f), 'utf8'), { filename: f });
  });
});

test('HSK 4: câu hỏi sau của một đoạn nghe được nghe và xem lại cả đoạn', () => {
  const paper = slimExam(require('../src/data/hsk34Set/hsk-4-de-1.json'));
  const [a, b] = paper.sections.find((s) => s.id === 'n20').qs;
  assert.equal(b.from, a.from);
  assert.ok(b.to > a.to);
  assert.match(b.script, /同学聚会[\s\S]*问：关于这次聚会/);
  assert.ok(!b.script.includes('问：说话人昨天参加'));
});

test('đề khuôn cũ (HSK 1, HSK 3): đủ câu, đủ lời giải, đủ tranh và tiếng', () => {
  const total = { 'hsk-1-on-1': 40, 'hsk-1-on-2': 40, 'hsk-3-on-cu': 70 };
  Object.values(OLD).forEach(({ paper }) => {
    const exam = oldPaper(paper);
    const qs = exam.sections.flatMap((s) => s.qs.map((q) => ({ q, s })));
    assert.deepEqual(qs.map(({ q }) => q.id), Array.from({ length: total[paper] }, (_, i) => `q${i + 1}`));
    let last = 0;
    qs.forEach(({ q, s }) => {
      const keys = (q.options.length ? q.options : s.bank).map((o) => o.k);
      if (q.type === 'choice') assert.ok(keys.includes(q.answer), `${paper} ${q.id}`);
      if (s.skill === 'nghe') { assert.ok(q.to > q.from && q.to > last, `${paper} ${q.id}`); last = q.to; }
      assert.ok(q.teach.words.length && q.teach.words.every((w) => w.zh && w.py && w.vi) && q.teach.grammar.length, `${paper} ${q.id}`);
      assert.ok(q.teach.why || q.teach.options || q.teach.sample, `${paper} ${q.id}`);
    });
    const files = [...new Set(JSON.stringify(exam).match(/review-media\/[^"]+/g))].map((x) => x.split('/').slice(1));
    assert.ok(files.length > 10);
    files.forEach(([p, f]) => assert.ok(oldMedia(p, f), f));
  });
  assert.equal(oldMedia('hsk-1-on-1', 'paper.json'), null);
  assert.equal(oldMedia('..', 'nghe.m4a'), null);
});

test('đề khuôn cũ lấy câu luyện thêm từ đề khác cùng cấp', async () => {
  const none = { freeExam: async () => null, publicUrls: (e) => e };
  assert.deepEqual((await reviewPool('hsk-1-on-1', none)).map((e) => e.id), ['hsk-1-on-2']);
  const all = { freeExam: async (id) => ({ id, title: 'số 1', sections: [] }), publicUrls: (e) => e };
  assert.equal((await reviewPool('hsk-3-on-cu', all)).length, 10);
  assert.equal(await reviewPool('hsk-5-de-1', none), null);
});

test('HSK 6: mỗi câu trắc nghiệm có lời giải, câu nghe nghe được từ đầu bài', () => {
  [1, 2, 3, 4, 5].forEach((n) => {
    const raw = require(`../src/data/hsk6Set/hsk-6-de-${n}.json`);
    const paper = slimExam({ ...raw, stages: [{ skill: 'nghe', audioUrl: '/nghe.mp3' }] });
    const qs = paper.sections.filter((s) => s.skill !== 'viet').flatMap((s) => s.qs.map((q) => ({ s, q })));
    assert.equal(qs.length, 80);
    qs.forEach(({ s, q }) => {
      assert.ok(q.teach && q.teach.options, `${paper.id} ${q.id}`);
      assert.ok((q.teach.words || s.teach.words).length, `${paper.id} ${q.id}`);
      assert.ok((q.options.length ? q.options : s.bank).some((o) => o.k === q.answer), `${paper.id} ${q.id}`);
      if (s.skill === 'nghe') assert.ok(s.audio && q.to - q.from > 15, `${paper.id} ${q.id}`);
    });
  });
});
