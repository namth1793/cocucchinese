const test = require('node:test');
const assert = require('node:assert');
const { framedOnly } = require('../src/utils/copyGuard');

/** Giả lập 1 lượt mở file bài học; trả về true nếu được xem. */
function opens(headers) {
  let ok = false;
  const res = { vary() {}, set() { return res; }, status() { return res; }, type() { return res; }, send() { return res; } };
  framedOnly({ get: (name) => headers[name] }, res, () => { ok = true; });
  return ok;
}

test('chỉ mở được file bài học trong khung của trang web', () => {
  process.env.FRONTEND_URL = 'https://hsk360.com.vn';
  assert.equal(opens({ 'sec-fetch-dest': 'iframe' }), true);
  assert.equal(opens({ 'sec-fetch-dest': 'document', referer: 'https://hsk360.com.vn/' }), false); // mở khung trong tab mới
  assert.equal(opens({ 'sec-fetch-dest': 'empty', referer: 'https://hsk360.com.vn/' }), false); // tải bằng script
  assert.equal(opens({}), false); // công cụ tải file
});

test('Safari cũ không có Sec-Fetch-Dest: xét trang gọi tới', () => {
  process.env.FRONTEND_URL = 'https://hsk360.com.vn';
  assert.equal(opens({ referer: 'https://hsk360.com.vn/' }), true);
  assert.equal(opens({ referer: 'https://api.example/api/html-pages/1/view', host: 'api.example' }), true); // bài tự tải lại
  assert.equal(opens({ referer: 'https://trang-khac.com/' }), false);
  assert.equal(opens({ referer: 'khong-phai-link' }), false);
});
