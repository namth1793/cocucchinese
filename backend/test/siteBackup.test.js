const test = require('node:test');
const assert = require('node:assert');
const { splitParts } = require('../src/services/siteBackup');

test('chia phần: đủ mọi file, không quá giới hạn, file quá lớn đứng riêng', () => {
  const files = [4, 4, 4, 25, 1, 9, 0].map((size, i) => ({ name: `f${i}`, size }));
  const parts = splitParts(files, 10);
  assert.deepEqual(parts.map((p) => p.map((f) => f.size)), [[4, 4], [4], [25], [1, 9, 0]]);
  assert.deepEqual(splitParts([], 10), []);
});
