const test = require('node:test');
const assert = require('node:assert');
const { LOGO } = require('../src/utils/resultCapture');

test('script logo chèn được vào file bài học: có logo, đúng cú pháp, không tự đóng thẻ sớm', () => {
  const js = LOGO.replace(/^<script>/, '').replace(/<\/script>$/, '');
  assert.strictEqual((js.match(/data:image\/webp;base64,[A-Za-z0-9+/=]{1000,}/g) || []).length, 1);
  assert.ok(!/__MARK__|<\/script/i.test(js));
  assert.doesNotThrow(() => new Function(js));
});
