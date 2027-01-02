const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');

process.env.DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'np2-'));
process.env.DATABASE_URL = '';
const db = require('../src/db');
const { seedGrammarFolders, reorderGrammarHsk2 } = require('../src/migrate');

test('xếp lại đề mục Ngữ pháp HSK 2: giữ bài có file, bỏ đề mục trống, chạy lại không đổi', async () => {
  if (db.init) await db.init();
  await seedGrammarFolders();
  const folder = (await db.findWhere('levels', (l) => l.grammarLevel === 2))[0];
  const list = async () => (await db.findWhere('lessons', (l) => l.levelId === folder.id)).sort((a, b) => a.order - b.order);
  const other = (await db.all('lessons')).filter((l) => l.levelId !== folder.id).length;
  // Trên web thật các bài có file mang id cố định; đề mục "别" có file thì không được xoá.
  const ids = {
    'Bổ ngữ kết quả 完, 好, 错, 懂': '20314d28-ff9c-4412-a4b3-57db758250e5', 'Bổ ngữ xu hướng 来 (lái) và 去 (qù)': 'c115485d-5067-491e-82d1-f3c074e62200',
    'Bổ ngữ trạng thái với 得 (de)': '3fc05412-5620-459a-b123-210df45ab57f', 'Câu so sánh với 比 (bǐ)': '0f5e42bd-79f8-4c09-a6d3-9dae4e63e01e',
    '要…了, 快…了, 就要…了: sắp': '17abc424-56bf-4404-a5ae-865b85ffeb4a', 'Cách dùng 着 (zhe): đang ở trạng thái': 'cf09bc54-3322-4815-a3ba-75af10a1f201',
    'Động từ lặp lại 看看, 休息休息': 'b9377989-ecdd-44f0-b3af-3b75f4f244c1'
  };
  for (const l of await list()) {
    if (!ids[l.title]) continue;
    const title = { '3fc05412': 'Phân biệt 的 地 得', b9377989: 'Động từ năng nguyện' }[ids[l.title].slice(0, 8)] || l.title;
    await db.remove('lessons', l.id);
    await db.insert('lessons', { ...l, id: ids[l.title], title });
    await db.insert('htmlPages', { lessonId: ids[l.title], fileKey: 'x' });
  }
  const bie = (await list()).find((l) => l.title.includes('别'));
  await db.insert('htmlPages', { lessonId: bie.id, fileKey: 'y' });

  await reorderGrammarHsk2();
  const after = await list();
  assert.deepEqual(after.map((l) => l.order), after.map((l, i) => i + 1));
  assert.equal(after.length, 20);
  assert.equal(after[19].id, bie.id);
  assert.equal(after[18].title, 'Ôn tập và kiểm tra ngữ pháp HSK 2');
  assert.equal(after[13].title, 'Các cấu trúc câu');
  assert.deepEqual(after.filter((l) => Object.values(ids).includes(l.id)).map((l) => l.order), [4, 7, 8, 10, 13, 15, 18]);
  assert.equal((await db.all('lessons')).filter((l) => l.levelId !== folder.id).length, other);
  await reorderGrammarHsk2();
  assert.deepEqual(await list(), after);
});
