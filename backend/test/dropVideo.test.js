const test = require('node:test');
const assert = require('node:assert');
const { Readable } = require('stream');
const { exposeState } = require('../src/utils/exposeState');
const { deckOnly } = require('../src/utils/dropVideo');

const BAI_1 = { id: '6b6887b7-3bc3-4ec3-a651-8475cf512b11' };
const src = '<title>HSK 2</title><script id="b64">{"z1":"QUJD"}</script>\n<script id="pst" type="application/json">{"a":"ANHBIA"}</script>\n'
  + `<script id="vids" type="application/json">{"a":"${'VIDEO'.repeat(4000)}"}</script>\n<script id="deckenc" type="text/plain" data-p='{"it": 1}'>${'BAIGIANG'.repeat(900)}</script>`
  + "<script>function vidUrl(k){if(!VSRC[k]){}}const WT={};const v=card.querySelector('video');title:`Video ${n} · Bài khóa ${bk}: đọc bài`</script>"
  + 'phần sau giữ nguyên '.repeat(200);
async function through(size, page, version, deckUrl, step) {
  const buf = Buffer.from(src);
  const parts = [];
  for (let i = 0; i < buf.length; i += size) parts.push(buf.subarray(i, i + size));
  const out = [];
  for await (const c of step ? Readable.from(parts).pipe(step) : exposeState(Readable.from(parts), page, version, deckUrl)) out.push(c);
  return Buffer.concat(out).toString('utf8');
}

test('bài HSK 2 đã chọn: bỏ khối video và ảnh bìa, giữ giọng đọc, bài giảng và phần còn lại', async () => {
  const whole = await through(1e6, BAI_1, 3);
  assert.doesNotMatch(whole, /VIDEO|ANHBIA|querySelector\('video'\)|Video \$/);
  assert.match(whole, /<script id="pst" type="application\/json">\{\}<\/script>\n<script id="vids" type="application\/json">\{\}<\/script>/);
  assert.match(whole, /\{"z1":"QUJD"\}/);
  assert.match(whole, /BAIGIANG/);
  assert.ok(whole.endsWith('phần sau giữ nguyên '.repeat(200)));
  for (const size of [1, 7, 50, 4096]) assert.strictEqual(await through(size, BAI_1, 3), whole);
});

test('bài khác, hoặc file mới tải lên sau này, vẫn còn nguyên video', async () => {
  for (const [page, version] of [[BAI_1, 4], [BAI_1, 2], [{ id: 'khac' }, 3]]) {
    const out = await through(4096, page, version);
    assert.match(out, /"a":"VIDEOVIDEO/);
    assert.match(out, /querySelector\('video'\)/);
  }
});

test('mục "Bài giảng" tách ra khỏi bài, lấy riêng thì đủ từng byte', async () => {
  for (const size of [1, 13, 4096, 1e6]) {
    const out = await through(size, BAI_1, 3, 'deck?t=abc');
    assert.doesNotMatch(out, /BAIGIANG/);
    assert.match(out, /<script id="deckenc" data-src="deck\?t=abc" type="text\/plain" data-p='\{"it": 1\}'><\/script>\n?<script>/);
    assert.strictEqual(await through(size, null, 0, '', deckOnly()), 'BAIGIANG'.repeat(900));
  }
});

test('Luyện tập gộp thành một mục, không còn "Lỗi hay nhầm"', async () => {
  const page = "const SUBS={learn:[['gram','📐','Ngữ pháp'],['err','⚠️','Lỗi hay nhầm'],['cards','🃏','Thẻ']],"
    + "practice:[['lis','🎧','1 · Nghe – chọn'],['cloze','✅','2 · Điền từ'],['tf','⌨️','3 · Đánh máy dịch'],['order','🔤','4 · Sắp xếp câu'],['match','🔗','5 · Ghép từ']],"
    + "test:[['quiz','📝','Bài kiểm tra'],['weak','🔍','Lỗi hay nhầm']]};";
  const out = [];
  for await (const c of exposeState(Readable.from([Buffer.from(page)]), BAI_1, 3)) out.push(c);
  const SUBS = new Function(`${Buffer.concat(out).toString('utf8')}return SUBS;`)();
  assert.deepStrictEqual(Object.values(SUBS).map((l) => l.map((x) => x[0]).join()), ['gram,cards', 'flow', 'quiz,quiz2']);
});
