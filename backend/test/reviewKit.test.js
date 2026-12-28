const test = require('node:test');
const assert = require('node:assert');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const { KITS, START, slimExam } = require('../src/services/reviewKit');
const items = require('../src/data/reviewFiles');

const dir = path.join(__dirname, '../src/data/hsk34Set');

test('đề ôn có phần thêm: có file gốc và đề phòng thi cùng nội dung', () => {
  Object.entries(KITS).forEach(([id, kit]) => {
    assert.ok(items.some((i) => i.exam.id === id), id);
    assert.ok(fs.existsSync(path.join(dir, `${kit.paper}.json`)), kit.paper);
  });
  assert.equal(Object.keys(KITS).length, 20);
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
