const test = require('node:test');
const assert = require('node:assert');
const { LOGO } = require('../src/utils/resultCapture');

test('script logo chèn được vào file bài học: đủ 2 cỡ logo, đúng cú pháp, không tự đóng thẻ sớm', () => {
  const js = LOGO.replace(/^<script>/, '').replace(/<\/script>$/, '');
  assert.strictEqual((js.match(/data:image\/webp;base64,[A-Za-z0-9+/=]{1000,}/g) || []).length, 2);
  assert.ok(!/__FULL__|__MARK__|<\/script/i.test(js));
  assert.doesNotThrow(() => new Function(js));
});
