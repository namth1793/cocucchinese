const test = require('node:test');
const assert = require('node:assert');
const crypto = require('crypto');
const fs = require('fs');
const os = require('os');
const path = require('path');
const zlib = require('zlib');

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lessonroom-'));
process.env.DATA_DIR = path.join(dir, 'data');
process.env.UPLOAD_DIR = path.join(dir, 'up');
delete process.env.DATABASE_URL;
const db = require('../src/db');
const { installLessonFiles } = require('../src/services/lessonFiles');
const ITEM = require('../src/data/lessonFiles').find((x) => x.key === 'ngu-phap-dinh-ngu-hsk1-v1');

test.after(() => fs.rmSync(dir, { recursive: true, force: true }));

test('chèn bài mới vào giữa khoá: bài sau lùi một số, chạy lại không lùi thêm', async () => {
  await db.ensureSchema();
  const { levelId } = ITEM.lesson;
  await db.insert('levels', { id: levelId, name: 'Ngữ pháp HSK 1', type: 'GRAMMAR' });
  // Lần chạy trước dừng giữa chừng: bài 8 đã lùi thành 9, bài 6 và 7 thì chưa.
  for (const order of [4, 5, 6, 7, 9]) await db.insert('lessons', { id: `b${order}`, levelId, order, title: `Bài ${order}`, coverUrl: 'x' });
  await db.insert('lessons', { id: 'khac', levelId: 'khac', order: 6, title: 'Khoá khác', coverUrl: 'x' });

  const html = Buffer.from('<!DOCTYPE html><title>thử</title>');
  const item = { ...ITEM, sha256: crypto.createHash('sha256').update(html).digest('hex') };
  const { fetch } = global;
  global.fetch = async () => new Response(zlib.gzipSync(html));
  try {
    await installLessonFiles([item]);
    await installLessonFiles([item]);
  } finally {
    global.fetch = fetch;
  }

  const orders = Object.fromEntries((await db.all('lessons')).map((l) => [l.id, l.order]));
  assert.deepEqual(orders, { b4: 4, b5: 5, b6: 7, b7: 8, b9: 9, khac: 6, [ITEM.lessonId]: 6 });
  const pages = await db.findWhere('htmlPages', (p) => p.lessonId === ITEM.lessonId);
  assert.equal(pages.length, 1);
  assert.equal(pages[0].published, true);
});
