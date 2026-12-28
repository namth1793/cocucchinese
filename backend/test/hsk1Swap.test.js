const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hsk1swap-'));
process.env.DATA_DIR = path.join(dir, 'data');
process.env.UPLOAD_DIR = path.join(dir, 'up');
delete process.env.DATABASE_URL;
const db = require('../src/db');
const storage = require('../src/storage');
const { swapHsk1Files, ITEMS } = require('../src/services/hsk1Swap');

test.after(() => fs.rmSync(dir, { recursive: true, force: true }));

const read = async (page) => {
  let s = '';
  for await (const c of await storage.openHtmlPage(page.id, page.fileKey)) s += c;
  return s;
};
async function addPage(id, lessonId, text, extra) {
  const tmp = path.join(dir, 'tmp.html');
  fs.writeFileSync(tmp, text);
  const { key } = await storage.saveHtmlPage(id, tmp, 'a.html');
  await db.insert('htmlPages', { id, lessonId, title: id, order: 1, published: true, version: 1, fileKey: key, originalName: 'a.html', size: text.length, ...extra });
}

test('HSK 1 bài 5-15: file 2.0 về khoá 2.0, file 3.0 cũ trở lại, bài làm của học viên đi theo', async () => {
  await db.ensureSchema();
  for (const it of ITEMS) {
    await db.insert('lessons', { id: it.lesson30, levelId: 'L30', title: `3.0 bài ${it.no}`, coverUrl: 'x' });
    await db.insert('lessons', { id: it.lesson20, levelId: 'L20', title: `2.0 bài ${it.no}`, coverUrl: 'x' });
    await addPage(it.wrong, it.lesson30, `moi ${it.no}`);
    await addPage(it.page20, it.lesson20, `cu ${it.no}`);
  }
  const [a, b, c] = ITEMS;
  // Bài 7: lần chạy trước đã chép file sang và ẩn trang nhầm, còn bản thừa.
  await db.insert('migrations', { key: 'hsk1-swap-bai7' });
  await addPage(c.page30, c.lesson30, 'goc 7');
  const tmp7 = path.join(dir, 'tmp7.html');
  fs.writeFileSync(tmp7, 'moi 7');
  const { key: key7 } = await storage.saveHtmlPage(c.page20, tmp7, 'a.html');
  const cu7 = (await db.find('htmlPages', c.page20)).fileKey;
  await db.update('htmlPages', c.page20, { version: 2, movedFrom: c.wrong, fileKey: key7, oldFiles: [{ version: 1, key: cu7 }] });
  await db.update('htmlPages', c.wrong, { published: false });
  await db.update('htmlPages', b.page20, { version: 2 }); // admin đã tự thay file 2.0 của bài 6
  const resume = `__hsk360_resume:/api/html-pages/${a.wrong}/view`;
  await db.insert('htmlPageStates', { id: `u1_${a.wrong}`, userId: 'u1', htmlPageId: a.wrong, data: { [resume]: '{"v":1,"t":5}', diem: '7' } });
  await db.insert('htmlPageStates', { id: `u2_${a.wrong}`, userId: 'u2', htmlPageId: a.wrong, data: { diem: '1' } });
  await db.insert('htmlPageStates', { id: `u2_${a.page20}`, userId: 'u2', htmlPageId: a.page20, data: { diem: '9' } });
  await db.insert('testResults', { id: 'r1', userId: 'u1', source: 'html', testId: a.wrong, lessonId: a.lesson30, levelId: 'L30' });
  await db.insert('progress', { id: 'p1', userId: 'u1', lessonId: a.lesson30, modules: { html: { pages: { [a.wrong]: { percent: 80 } } } }, pageSeconds: { [a.wrong]: 60 } });

  const download = async (it) => { if (it.no === 15) throw new Error('mạng'); return Buffer.from(`goc ${it.no}`); };
  await swapHsk1Files(download);
  assert.equal((await db.find('htmlPages', ITEMS[10].wrong)).published, true); // lỗi mạng: chưa động gì
  await swapHsk1Files(async (it) => { assert.ok(it.no === 15); return Buffer.from('goc 15'); });

  for (const it of ITEMS) {
    const visible = await db.findWhere('htmlPages', (p) => p.lessonId === it.lesson30 && p.published !== false);
    assert.deepEqual(visible.map((p) => p.id), it === b ? [it.wrong, it.page30] : [it.page30]);
    assert.equal(await read(visible[visible.length - 1]), `goc ${it.no}`);
    const page = await db.find('htmlPages', it.page20);
    assert.equal(await read(page), it === b ? 'cu 6' : `moi ${it.no}`);
    assert.equal(!!(await db.find('htmlPages', it.wrong)), it === b);
    assert.equal(fs.existsSync(path.join(process.env.UPLOAD_DIR, 'html', it.wrong)), it === b);
    if (it !== b) assert.equal(await read({ id: page.id, fileKey: page.oldFiles[0].key }), `cu ${it.no}`);
  }
  const moved = (await db.find('htmlPageStates', `u1_${a.page20}`)).data;
  assert.deepEqual(moved, { [`__hsk360_resume:/api/html-pages/${a.page20}/view`]: '{"v":2,"t":5}', diem: '7' });
  assert.equal((await db.find('htmlPageStates', `u2_${a.page20}`)).data.diem, '9');
  const r = await db.find('testResults', 'r1');
  assert.deepEqual([r.testId, r.lessonId, r.levelId], [a.page20, a.lesson20, 'L20']);
  const p20 = (await db.findWhere('progress', (p) => p.lessonId === a.lesson20))[0];
  assert.equal(p20.modules.html.pages[a.page20].percent, 80);
  assert.equal(p20.pageSeconds[a.page20], 60);
  assert.deepEqual((await db.find('progress', 'p1')).modules.html.pages, {});
});
