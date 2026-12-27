const test = require('node:test');
const assert = require('node:assert');
const items = require('../src/data/reviewFiles');
const { examsByLevel } = require('../src/services/roadmapGoals');

test('mục ôn đề: đủ 25 file, mỗi file 1 mã riêng', () => {
  assert.equal(items.length, 25);
  assert.equal(new Set(items.map((i) => i.exam.id)).size, 25);
  assert.equal(new Set(items.map((i) => i.sha256)).size, 25);
  items.forEach((i) => assert.match(i.sha256, /^[0-9a-f]{64}$/));
});

test('file ôn đề không tính vào số đề phòng thi của lộ trình', () => {
  const exam = { examLevel: 'hsk-3', room: 'hsk', kind: 'html', fileKey: 'x', published: true };
  assert.equal(examsByLevel([{ ...exam, id: 'a' }, { ...exam, id: 'b', reviewOnly: true }]).get('hsk-3').length, 1);
});
