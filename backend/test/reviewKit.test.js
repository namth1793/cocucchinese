const test = require('node:test');
const assert = require('node:assert');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const { KITS, START } = require('../src/services/reviewKit');
const items = require('../src/data/reviewFiles');

const dir = path.join(__dirname, '../src/data/hsk34Set');

test('đề ôn có phần thêm: có file gốc, có đề phòng thi cùng nội dung và đủ giải thích', () => {
  Object.entries(KITS).forEach(([id, kit]) => {
    assert.ok(items.some((i) => i.exam.id === id), id);
    assert.ok(fs.existsSync(path.join(dir, `${kit.paper}.json`)), kit.paper);
    assert.ok(fs.existsSync(path.join(dir, 'teach', `${kit.paper}.json`)), `teach ${kit.paper}`);
  });
  assert.match(START, /renderAll\(\)/);
});

test('mã chèn vào trang ôn đề không lỗi cú pháp', () => {
  ['reviewExtra.client.js', 'resultCapture.client.js'].forEach((f) => {
    new vm.Script(fs.readFileSync(path.join(__dirname, '../src/utils', f), 'utf8'), { filename: f });
  });
});
