const test = require('node:test');
const assert = require('node:assert');
const { Readable } = require('stream');
const { exposeState } = require('../src/utils/exposeState');
const PAGES = require('../src/data/workbookListen.json');

const ID = 'f7567232-4fa7-47ed-afe2-2b6b9a032876'; // Bài 1
const SRC = '<title>HSK 2</title><div class="brand"><b>HSK360</b><small>Học tiếng Trung chuẩn quốc tế</small></div><script>(function(){\n'
  + "function abar(a,b,key,lbl){return h('div',{class:'abar'},abtn(key,lbl,a,b),abtn('all','🎧 Nghe cả bài',0,null));}\n"
  + "function go(i){if(AUS.key!=='all')pauseAU();st.page=Math.max(0,Math.min(P.length-1,i));render();window.scrollTo(0,0);}\n})();</script>";
async function serve(id, version) {
  const out = [];
  for await (const c of exposeState(Readable.from([Buffer.from(SRC)]), { id }, version)) out.push(c);
  return Buffer.concat(out).toString('utf8');
}

test('sách bài tập HSK 2: có trình nghe mới, code sau khi chèn vẫn đúng cú pháp', async () => {
  const html = await serve(ID, 1);
  assert.match(html, /function playSentence/);
  assert.match(html, /afterGo\(from\);\}/);
  assert.doesNotMatch(html, /__DATA__|class:'abar'/);
  assert.match(html, /var LSN = \{"dur":490\.3,"s":\{"l4":/);
  new Function(html.match(/<script>([\s\S]*)<\/script>/)[1]); // eslint-disable-line no-new-func
});

test('file mới tải lên: không dùng lại giây của bản ghi âm cũ', async () => {
  assert.match(await serve(ID, 2), /var LSN = \{\};/);
});

test('file khác giữ trình nghe cũ, vẫn đổi logo', async () => {
  const html = await serve('khac', 1);
  assert.match(html, /class:'abar'/);
  assert.match(html, /<div class="brand"><img src="data:image\/webp/);
});

test('15 bài, giây của các câu thoại tăng dần và nằm trong file nghe', () => {
  assert.strictEqual(Object.keys(PAGES).length, 15);
  for (const { bai, dur, s } of Object.values(PAGES)) {
    for (const [q, list] of Object.entries(s)) {
      const flat = list.flat();
      assert.ok(list.length > 1 && flat[flat.length - 1] < dur, `bài ${bai} ${q}`);
      for (let i = 1; i < flat.length; i += 1) assert.ok(flat[i] >= flat[i - 1], `bài ${bai} ${q}: ${flat}`);
    }
  }
});
