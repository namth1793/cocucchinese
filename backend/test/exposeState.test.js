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

test('file HSK 4 hiện tên bài theo giáo trình 3.0, phần bài khoá sách 2.0 giữ nguyên', async () => {
  const page = (zh, vi, py, old) => `<title>HSK4 · Bài 1 · ${zh} · HSK360</title><div class="lt">Bài 1 · ${zh}<small>${vi} · HSK4 sách 2.0 + từ bổ sung HSK4 3.0</small></div>`
    + `<h1>Bài 1 · ${zh} — ${vi}</h1><p><span class="py">${py}</span> · 40 từ sách 2.0${old} · 16 từ</p><b>课文 · 简单的爱情</b>${'<i>学</i>'.repeat(9000)}`;
  const src = page('简单的爱情', 'Tình yêu giản đơn', 'Jiǎndān de àiqíng', '');
  const want = page('我们来中国学习了', 'Chúng tôi đến Trung Quốc để học tập', 'Wǒmen lái Zhōngguó xuéxí le', ' (简单的爱情)');
  for (const size of [61, 5000, 1e6]) assert.strictEqual(await through(src, size), want);
});

test('khuôn nền cam đào đổi sang nền xanh, riêng HSK 1 giữ màu cũ', async () => {
  const page = (title) => `<head><title>${title}</title><style>:root{\n--bg:#fdefe4;--surface:#ffffff}</style></head><body>学</body>`;
  for (const title of ['Ôn tập HSK 3 Bài 2', 'Ôn tập YCT 1', 'HSK 4 上 · Bài 1', 'Ôn tập HSK 10']) {
    assert.match(await through(page(title), 40), /<\/title><style>[^<]*html:root\{--bg:#EAF6FF/);
  }
  for (const title of ['Ôn tập HSK 1 · Bài 2', 'Ôn tập Bài 4']) assert.strictEqual(await through(page(title), 40), page(title));
});
