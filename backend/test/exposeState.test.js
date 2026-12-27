const test = require('node:test');
const assert = require('node:assert');
const { Readable } = require('stream');
const { exposeState } = require('../src/utils/exposeState');

async function through(text, size) {
  const buf = Buffer.from(text);
  const parts = [];
  for (let i = 0; i < buf.length; i += size) parts.push(buf.subarray(i, i + size));
  const out = [];
  for await (const c of exposeState(Readable.from(parts))) out.push(c);
  return Buffer.concat(out).toString('utf8');
}

test('đổi tên cũ của trung tâm thành HSK360 dù chữ bị cắt giữa hai mẩu dữ liệu', async () => {
  const src = '<title>Bài 5 · Tiếng Trung Chinese</title><b>Tiếng Trung<br>Chinese Royal</b>Tiếng Trung Chinese Royal · Dạy tận tâm'
    + '<i>Tiếng Trung Chinese · HSK360 · hsk360.com.vn</i>Chinese<b>Royal</b> tiếng Trung Chinese New Year Tiếng Trung Chinese';
  const want = '<title>Bài 5 · HSK360</title><b>HSK360</b>HSK360 · Dạy tận tâm'
    + '<i>HSK360 · hsk360.com.vn</i>HSK<b>360</b> tiếng Trung Chinese New Year HSK360';
  for (const size of [1, 7, 33, 64, 5000]) assert.strictEqual(await through(src, size), want);
});

test('file không có gì cần sửa thì giữ nguyên từng byte', async () => {
  const src = '<p>学汉语 · tiếng Trung</p>'.repeat(300);
  for (const size of [1, 50, 4096]) assert.strictEqual(await through(src, size), src);
});
