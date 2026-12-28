const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const CODE = fs.readFileSync(path.join(__dirname, '../src/utils/hideCredits.client.js'), 'utf8');
function load() {
  const window = { MutationObserver: true };
  class MutationObserver { observe() {} }
  vm.runInNewContext(CODE, { window, MutationObserver, document: { body: { nodeType: 0 } } });
  return window.__hskCleanCredits;
}

test('bỏ câu ghi nguồn, giữ phần hướng dẫn cùng dòng', () => {
  const clean = load();
  assert.equal(clean('Xem video rồi đọc theo. Nguồn video: Chinese Vibes (TikTok).').trim(), 'Xem video rồi đọc theo.');
  assert.equal(clean('🎧 Nguồn: CD gốc của sách bài tập, giữ nguyên giọng đọc.'), '');
  assert.equal(clean('Dạy tận tâm, học thực chiến · Giọng đọc từ mới: ').trim(), 'Dạy tận tâm, học thực chiến');
});

test('không đụng lời hướng dẫn, nội dung bài và dòng giấy phép buộc nêu tên', () => {
  const clean = load();
  [
    '9 câu. Nghe giọng đọc gốc của sách rồi đọc theo.',
    'Ở sở thú · bài do Claude soạn',
    'Nguồn nước ở đây rất sạch.',
    'Giọng đọc là giọng máy của thiết bị.',
    'Dữ liệu thứ tự nét: Make Me a Hanzi / Hanzi Writer (Arphic Public License)',
    '我都做对了 · Bài 29 · Hình: Fluent Emoji',
  ].forEach((s) => assert.equal(clean(s), s));
});
