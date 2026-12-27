const test = require('node:test');
const assert = require('node:assert');
const { lockExamSet, startedExams } = require('../src/utils/examSetLock');

const papers = ['d1', 'd2', 'd3', 'd4'].map((id) => ({ id, ten: `Đề ${id}`, N: 1, kt: ['ba'], w: `luận ${id}`, g: { cach: 'c', y: ['y'], tu: 't', mau: ['m'] }, items: [{ k: 'cau', P: [], Q: [[1, `hỏi ]" ${id}`, ['a', 'b'], 'A']] }] }));
const html = `<head></head><script type="application/json" id="D">${JSON.stringify(papers)}</script><script type="application/json" id="G">${JSON.stringify([{ id: 'x', bo: [['A', [['d1', 0, -1], ['d3', 0, -1]]], ['B', [['d4', 0, -1]]]] }])}</script>`;
const read = (out, id) => JSON.parse(new RegExp(`id="${id}">(.*?)</script>`).exec(out)[1]);

test('đề khoá không còn câu hỏi, đáp án, bài luận trong file', () => {
  const { html: out, info } = lockExamSet(html, { limit: 2, ids: ['d1', 'd4'] });
  assert.deepStrictEqual(read(out, 'D').map((p) => [p.id, p.items.length]), [['d1', 1], ['d4', 1], ['d2', 0], ['d3', 0]]);
  assert.ok(!/(hỏi \]\\" |luận )d[23]/.test(out));
  assert.deepStrictEqual(read(out, 'G')[0].bo, [['A', [['d1', 0, -1]]], ['B', [['d4', 0, -1]]]]);
  assert.deepStrictEqual(info.locked.map((e) => e.id), ['d2', 'd3']);
});

test('đề đang làm dở trước khi khoá vẫn mở', () => {
  const kept = startedExams({ 'hsk360-cnn:e:d3': '{"a":{"1":"B"},"done":false}', 'hsk360-cnn:e:d4': '{"a":{},"done":false}', cnn_w7: '"abc"', cnn_w8: '""', cnn_prog: '{"9":{"pr":1}}' });
  assert.deepStrictEqual(kept, ['d3', '7', '9']);
  assert.deepStrictEqual(lockExamSet(html, { limit: 2, kept }).info.free, ['d1', 'd2', 'd3']);
});

test('đề viết: chỉ giữ tên đề', () => {
  const topics = [1, 2, 3].map((n) => ({ n, g: 0, short: ['短', `Đề ${n}`], essay: [[`bài mẫu ${n}`]], cnt: 350 }));
  const { html: out } = lockExamSet(`<script>\nconst DATA=${JSON.stringify(topics)};\nconst PD={"pics":[{"t":"Tranh","tiers":["mẫu tranh"],"img":"data:abc"}],"groups":[]};const PICS=PD.pics;</script>`, { limit: 2 });
  assert.ok(out.includes('bài mẫu 2') && !out.includes('bài mẫu 3') && !out.includes('mẫu tranh') && out.includes('Đề 3') && out.endsWith('const PICS=PD.pics;</script>'));
});

test('khuôn lạ thì trả null', () => assert.strictEqual(lockExamSet('<html></html>', { limit: 2 }), null));
