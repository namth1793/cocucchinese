const test = require('node:test');
const assert = require('node:assert');
const { Readable } = require('stream');
const { exposeState } = require('../src/utils/exposeState');

// Nền chung chèn sau <title> ở mọi bài: bỏ ra khi so phần còn lại của file.
const noTheme = (html) => html.replace(/(<\/title>)<style>\/\* Nền chung[^<]*<\/style>/, '$1');
async function through(text, size, page) {
  const buf = Buffer.from(text);
  const parts = [];
  for (let i = 0; i < buf.length; i += size) parts.push(buf.subarray(i, i + size));
  const out = [];
  for await (const c of exposeState(Readable.from(parts), page)) out.push(c);
  return Buffer.concat(out).toString('utf8');
}

test('đổi tên cũ của trung tâm thành HSK360 dù chữ bị cắt giữa hai mẩu dữ liệu', async () => {
  const src = '<title>Bài 5 · Tiếng Trung Chinese</title><b>Tiếng Trung<br>Chinese Royal</b>Tiếng Trung Chinese Royal · Dạy tận tâm'
    + '<i>Tiếng Trung Chinese · HSK360 · hsk360.com.vn</i>Chinese<b>Royal</b> tiếng Trung Chinese New Year Tiếng Trung Chinese';
  const want = '<title>Bài 5 · HSK360</title><b>HSK360</b>HSK360 · Dạy tận tâm'
    + '<i>HSK360 · hsk360.com.vn</i>HSK<b>360</b> tiếng Trung Chinese New Year HSK360';
  for (const size of [1, 7, 33, 64, 5000]) assert.strictEqual(noTheme(await through(src, size)), want);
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
  for (const size of [61, 5000, 1e6]) assert.strictEqual(noTheme(await through(src, size)), want);
});

test('mọi bài có nền trời mây, đồi xanh; khuôn nền cam đào đổi thêm nút xanh, kể cả HSK 1', async () => {
  const page = (title, bg) => `<head><title>${title}</title><style>:root{\n--bg:${bg}}</style></head><body>学</body>`;
  for (const title of ['Ôn tập HSK 3 Bài 2', 'Ôn tập YCT 1', 'HSK 4 上 · Bài 1', 'Ôn tập HSK 1 · Bài 2']) {
    assert.match(await through(page(title, '#fdefe4'), 40), /<\/title><style>[^<]*#8BD66E[^<]*html:root\{--bg:#EAF6FF/);
  }
  const other = await through(page('Bài mới tải lên', '#a00'), 40);
  assert.match(other, /<\/title><style>[^<]*#8BD66E/);
  assert.doesNotMatch(other, /--bg:#EAF6FF/);
  const price = await through(page('Tiếng Trung Chinese · Đăng ký & thanh toán khóa HSK1–HSK4', '#fff'), 40);
  assert.strictEqual(price, page('HSK360 · Đăng ký & thanh toán khóa HSK1–HSK4', '#fff'));
});

test('file HSK1 2.0 hiện tại giữ nguyên màu, bản tải lên sau thì theo nền chung', async () => {
  const src = '<head><title>Ôn tập Bài 1</title><style>:root{\n--bg:#fdefe4}</style></head>';
  const id = 'b0be1a43-a2f2-49bc-aa40-0e8e237fb0c4';
  assert.strictEqual(await through(src, 40, { id, version: 1 }), src);
  assert.match(await through(src, 40, { id, version: 2 }), /#8BD66E/);
  assert.match(await through(src, 40, { id: 'bai-moi', version: 0 }), /#8BD66E/);
});

test('bài HSK 2: chỉ theo dõi characterData sau khi tải xong, để iPhone không sập', async () => {
  const src = "<script>(()=>{const run=()=>{};\n new MutationObserver(m=>{if(pyBusy)return;run();}).observe(document.body,{childList:true,subtree:true,characterData:true});\n document.addEventListener('DOMContentLoaded',run);run();})();</script>";
  for (const size of [13, 5000]) {
    const out = await through(src, size);
    const watch = out.indexOf('characterData:true');
    assert.ok(watch > out.indexOf("addEventListener('DOMContentLoaded',()=>ob.observe("));
    assert.strictEqual(out.split('characterData').length, 2);
  }
});
