/* Bài HSK 3 theo khuôn HSK 2: câu soạn thêm đúng khuôn, không lặp; mốc giọng đọc hợp lệ; chỉ chèn vào đúng file, đúng phiên bản. */
const test = require('node:test');
const assert = require('node:assert');
const { Readable } = require('stream');
const { PAGES, LESSONS, CUES, hsk3Head } = require('../src/utils/hsk3Form');
const { exposeState } = require('../src/utils/exposeState');

const han = (s) => s.replace(/[^\u4e00-\u9fff]/g, '');
const parts = Object.entries(LESSONS).flatMap(([n, x]) => ['1', '2'].map((p) => [`bài ${n} phần ${p}`, x[p]]));
const old = Object.values(LESSONS).flatMap((x) => x.old);
const clozes = parts.flatMap(([, o]) => o.cloze.concat(o.tcloze)).concat(old.map((o) => o.cloze));
const trans = parts.flatMap(([, o]) => o.tran.concat(o.ttran)).concat(old.map((o) => o.tran));

test('đủ số câu cho mỗi phần', () => {
  parts.forEach(([name, o]) => assert.deepStrictEqual([o.tran, o.cloze, o.order, o.ttran, o.tcloze].map((x) => x.length), [4, 4, 4, 14, 8], name));
});
test('câu điền từ: một chỗ trống, 4 lựa chọn khác nhau, có pinyin và nghĩa', () => {
  clozes.forEach((c) => {
    assert.strictEqual(c[0].split('_').length, 2, c[0]);
    assert.strictEqual(new Set(c[1]).size, 4, c[0]);
    assert.match(c[2], /___/);
    assert.ok(c[3], c[0]);
  });
});
test('câu sắp xếp: mỗi cụm chữ có một cụm pinyin, có nghĩa', () => {
  parts.forEach(([, o]) => o.order.forEach((x) => { assert.strictEqual(x[0].split(' ').length, x[1].split('|').length, x[0]); assert.ok(x[3], x[0]); }));
});
test('không câu nào lặp lại giữa Luyện tập, Kiểm tra, hai phần và các bài', () => {
  const list = clozes.map((c) => han(c[0].replace('_', c[1][0]))).concat(trans.map((t) => han(t[0])));
  assert.deepStrictEqual(list.filter((x, i) => list.indexOf(x) !== i), []);
});
test('từ ôn: 10 từ mỗi bài (trừ bài cuối), không trùng giữa các bài, câu ôn có đúng từ đó', () => {
  Object.entries(LESSONS).forEach(([n, x]) => assert.strictEqual(x.old.length, n === '18' ? 0 : 10, n));
  const words = old.map((o) => o.word[0]);
  assert.deepStrictEqual(words.filter((w, i) => words.indexOf(w) < i), []);
  old.forEach((o) => { assert.strictEqual(o.cloze[1][0], o.word[0]); assert.ok(han(o.tran[0]).includes(o.word[0]), o.tran[0]); });
});
test('mốc giọng đọc: 4 bài khóa mỗi bài, các câu nối tiếp nhau', () => {
  Object.keys(LESSONS).forEach((n) => {
    assert.strictEqual(Object.keys(CUES[n]).length, 4);
    Object.entries(CUES[n]).forEach(([t, list]) => list.forEach(([a, b], i) => {
      assert.ok(a < b, `${n} ${t} ${i}`);
      if (i) assert.ok(a >= list[i - 1][1] - 0.05, `${n} ${t} ${i}`);
    }));
  });
});
test('chỉ chèn vào đúng file, đúng phiên bản', async () => {
  const [id, [no, version]] = Object.entries(PAGES)[1];
  const head = hsk3Head({ id }, version);
  assert.ok(head.includes(`"no":${no}`));
  assert.strictEqual(hsk3Head({ id }, version + 1), '');
  assert.strictEqual(hsk3Head({ id: 'khac' }, 1), '');
  assert.strictEqual(hsk3Head(null, 1), '');
  const src = `<html><head><title>HSK 3</title></head>${' '.repeat(70000)}function tabsFor(n){}function viewLesson(n,tab){}function buildDrawer(cur){}`;
  const out = async (v) => Buffer.concat(await exposeState(Readable.from([Buffer.from(src)]), { id }, v).toArray()).toString();
  const now = await out(version);
  assert.ok(now.includes('function viewLesson(n,tab){return window.__h3.view('));
  assert.ok(now.includes('function buildDrawer(cur){return;'));
  assert.ok(!(await out(version + 1)).includes('__h3'));
});
