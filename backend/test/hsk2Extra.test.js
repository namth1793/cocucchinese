/* Câu soạn thêm của bài HSK 2: đúng khuôn, và câu Kiểm tra không trùng câu Luyện tập. */
const test = require('node:test');
const assert = require('node:assert');
const { same } = require('../src/utils/sameMeaning.client.js');

global.window = {};
require('../src/utils/hsk2Extra.client.js');
const X = global.window.hsk2Extra;
const han = (s) => s.replace(/[^\u4e00-\u9fff]/g, '');
const filled = (c) => han(c[0].replace('_', c[1][0]));
const parts = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15].flatMap((b) => [1, 2].map((p) => [`bài ${b} phần ${p}`, X[b][p]]));
const old = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14].flatMap((b) => X.old[b]);
const clozes = parts.flatMap(([, o]) => o.cloze.concat(o.tcloze)).concat(old.map((o) => o.cloze));
const trans = parts.flatMap(([, o]) => o.tran.concat(o.ttran)).concat(old.map((o) => o.tran));

test('câu điền từ: một chỗ trống, 4 lựa chọn khác nhau, pinyin cũng có chỗ trống', () => {
  clozes.forEach((c) => {
    assert.strictEqual(c[0].split('_').length, 2, c[0]);
    assert.strictEqual(new Set(c[1]).size, 4, c[0]);
    assert.match(c[2], /___/);
    assert.ok(c[3]);
  });
});
test('câu sắp xếp: mỗi cụm chữ có một cụm pinyin', () => {
  parts.forEach(([, o]) => o.order.forEach((x) => assert.strictEqual(x[0].split(' ').length, x[1].split('|').length, x[0])));
});
test('không câu nào lặp lại giữa Luyện tập, Kiểm tra, hai phần và các bài', () => {
  const list = clozes.map(filled).concat(trans.map((t) => han(t[0])));
  assert.deepStrictEqual(list.filter((x, i) => list.indexOf(x) !== i), []);
});
test('câu ôn có đúng từ cần ôn', () => {
  old.forEach((o) => { assert.strictEqual(o.cloze[1][0], o.word[0]); assert.ok(han(o.tran[0]).includes(o.word[0]), o.tran[0]); });
});
test('từ ôn không trùng nhau giữa các bài', () => {
  const words = old.map((o) => o.word[0]);
  assert.deepStrictEqual(words.filter((w, i) => words.indexOf(w) < i), []);
});
test('đủ câu mới cho 2 đề Kiểm tra (trừ câu quen và câu ôn)', () => {
  parts.forEach(([name, o], i) => {
    assert.ok(o.ttran.length >= (i < 2 ? 14 : 12), name);
    assert.ok(o.tcloze.length >= (i < 6 ? [7, 8, 7, 10, 8, 9][i] : i % 2 ? 10 : 8), name);
  });
});
test('cách dịch khác nhưng đúng vẫn được tính đúng', () => {
  const vi = (zh) => trans.find((t) => t[0] === zh)[2];
  [
    ['我想去北京旅游。', '我要去北京旅行'], ['我已经吃饭了。', '我吃饭了'], ['我已经吃饭了。', '我已经吃过饭了'], ['爸爸几点回来？', '爸爸什么时候回来'],
    ['请再说一次。', '请再说一遍'], ['车站在哪儿？', '公交车站在哪里'], ['你家远不远？', '你家远吗'], ['你买票了吗？', '你买票了没有'], ['不好意思，我来晚了。', '对不起，我来晚了'],
    ['不好意思，我来晚了。', '对不起，我迟到了'], ['饭已经做好了。', '饭做好了'], ['工作还没做完。', '工作还没有做完'], ['我每天坐公交车上班。', '我每天坐公交车去上班'], ['学校有点儿远。', '学校有点远'],
    ['教室里没有人。', '教室没有人'], ['我有一个外国朋友。', '我有个外国朋友'], ['这个字是什么意思？', '这个字什么意思'], ['我看完这本书了。', '这本书我看完了'], ['我看完这本书了。', '我看完了这本书'],
    ['他已经回家了。', '他回家了'], ['这本书我看懂了。', '我看懂这本书了'], ['我今天太累了。', '今天我太累了'], ['你的票在我这儿。', '你的票在我这里'], ['这是我买的票。', '这是我买的车票'],
    ['他想打车去机场。', '他想坐出租车去机场'], ['那我们明天去吧。', '那明天我们去吧'], ['你为什么不吃？', '为什么你不吃'], ['他有时很忙。', '有时他很忙'], ['他有时不吃早饭。', '他有时候不吃早饭'], ['我有时在家学习。', '有时候我在家学习'],
    ['你过去看看吧。', '你去那边看看吧'], ['你试一下这条裤子。', '试一下这条裤子吧'], ['我给爷爷买了礼物。', '我买了礼物给爷爷'], ['都十点了，快睡觉吧。', '已经十点了，快睡觉吧'],
    ['我跟妈妈去商场。', '我和妈妈一起去商场'], ['奶茶多少钱一杯？', '一杯奶茶多少钱'], ['我去过那家商场。', '那家商场我去过'], ['他没坐过飞机。', '他还没坐过飞机'],
    ['我忘了买蛋糕。', '我忘记买蛋糕了'], ['你的生日是几月几号？', '你的生日是哪天'], ['今天比昨天冷。', '今天比昨天还冷'], ['他中文说得很好。', '他说汉语说得很好'], ['我从中国来。', '我来自中国'],
    ['虽然很贵，但是很好吃。', '虽然很贵，可是很好吃'], ['他妻子是老师。', '他太太是老师'], ['你昨天睡得好吗？', '昨天你睡得怎么样'], ['我不记得了。', '我忘了'], ['孩子们高兴地回家了。', '孩子们高高兴兴地回家了']
  ].filter(([zh, got]) => !same(zh, got, vi(zh))).forEach((x) => assert.fail(x.join(' <- ')));
});
test('câu sai nghĩa hoặc sai ngữ pháp vẫn bị tính sai', () => {
  const vi = (zh) => trans.find((t) => t[0] === zh)[2];
  [
    ['今天比昨天冷。', '昨天比今天冷'], ['我哥哥比我忙。', '我比我哥哥忙'], ['他跑得很快。', '他跑的很慢'], ['我比你大。', '你比我大'], ['他妻子是老师。', '他丈夫是老师'], ['银行在学校左边。', '银行在学校右边'],
    ['我不吃肉。', '我吃肉'], ['你往前走。', '你从前走'], ['我没去过北京。', '我去过北京'], ['快下来吃饭！', '快上来吃饭']
  ].filter(([zh, got]) => same(zh, got, vi(zh))).forEach((x) => assert.fail(x.join(' <- ')));
});
