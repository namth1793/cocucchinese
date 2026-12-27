const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');

process.env.DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'hskk6-'));
process.env.DATABASE_URL = '';
const db = require('../src/db');
const { seedHskk6Lessons } = require('../src/migrate');

test('mỗi đề HSKK 6 có 1 bài hướng dẫn trong khoá HSKK Cao cấp, chạy lại không thêm trùng', async () => {
  if (db.init) await db.init();
  const level = await db.insert('levels', { code: 'HSKK-CC', name: 'HSKK Cao cấp', examOnly: true });
  for (const n of [1, 2]) await db.insert('mockExams', { id: `hskk-6-de-${n}`, description: 'Mô tả.\nHọc cách làm trước, luyện từng câu, rồi thi thử như thật.' });
  await seedHskk6Lessons();
  await seedHskk6Lessons();
  const lessons = await db.findWhere('lessons', (l) => l.levelId === level.id && l.examId);
  assert.deepEqual(lessons.map((l) => l.examId).sort(), ['hskk-6-de-1', 'hskk-6-de-2']);
  assert.equal((await db.find('mockExams', 'hskk-6-de-1')).description, 'Mô tả.');
});
