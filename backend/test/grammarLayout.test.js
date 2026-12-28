const test = require('node:test');
const assert = require('node:assert');
const vm = require('node:vm');
const db = require('../src/db');
const { grammarTail, KEEP, TAIL } = require('../src/utils/grammarLayout');

test('chỉ bài ngữ pháp tải lên sau này mới xếp theo bài mẫu', async (t) => {
  t.mock.method(db, 'find', async (name, id) => (name === 'lessons' ? { id, levelId: id } : { id, type: id === 'np' ? 'GRAMMAR' : 'HSK' }));
  const [old, version] = Object.entries(KEEP)[0];
  assert.strictEqual(await grammarTail({ id: 'moi', lessonId: 'np' }, 1), TAIL);
  assert.strictEqual(await grammarTail({ id: 'moi', lessonId: 'hsk2' }, 1), '');
  assert.strictEqual(await grammarTail({ id: 'moi', roomId: 'x' }, 1), '');
  assert.strictEqual(await grammarTail({ id: old, lessonId: 'np' }, version), '');
  assert.strictEqual(await grammarTail({ id: old, lessonId: 'np' }, version + 1), TAIL);
});

/** Chạy script với danh sách phần của một file, trả về tên các phần sau khi xếp. */
function layout(learn, practice) {
  const ctx = vm.createContext({ document: { getElementById: () => null }, out: null });
  vm.runInContext(`var window = globalThis; const MAIN = [['learn'], ['practice']]; const S = { main: 'learn', sub: '' };
    const SUBS = ${JSON.stringify({ learn, practice })}; function render() { out = JSON.stringify(SUBS); }`, ctx);
  vm.runInContext(TAIL.match(/<script>([\s\S]*)<\/script>/)[1], ctx);
  const subs = JSON.parse(ctx.out);
  return [subs.learn.map((x) => x[2]), subs.practice.map((x) => x[2])];
}

test('xếp thứ tự, đổi tên, ẩn dạng bài không có ở bài mẫu, giữ phần lạ', () => {
  const [learn, practice] = layout(
    [['gram', '', 'Ngữ pháp 能愿动词'], ['vocab', '', 'Từ mới'], ['sub', '', 'Thay thế & Nói'], ['moi', '', 'Bản đồ']],
    [['p1', '', '1 · Chọn đúng'], ['p2', '', '2 · Đúng hay sai'], ['p3', '', '3 · Sắp xếp câu'], ['p4', '', '4 · Sửa lỗi'], ['p5', '', '5 · Dịch: sắp xếp'], ['p6', '', '6 · Dịch: tự gõ'], ['p9', '', '9 · Dạng mới']]
  );
  assert.deepStrictEqual(learn, ['Từ mới', 'Mẫu câu', 'Bản đồ']);
  assert.deepStrictEqual(practice, ['1 · Thay thế', '2 · Điền từ', '3 · Sửa câu sai', '4 · Luyện dịch', '5 · Xếp câu', '6 · Dạng mới']);
});

test('file có ít bài tập thì không ẩn phần nào', () => {
  assert.strictEqual(layout([['v', '', 'Từ mới']], [['a', '', 'Đúng hay sai'], ['b', '', 'Điền từ']])[1].length, 2);
});
