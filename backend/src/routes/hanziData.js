const express = require('express');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const router = express.Router();
const DATA_DIR = path.join(__dirname, '..', '..', 'node_modules', 'hanzi-writer-data');

// Phục vụ dữ liệu thứ tự nét (gói hanzi-writer-data) qua chính backend thay vì
// để trình duyệt gọi thẳng ra CDN jsdelivr — hoạt động cả khi máy không có
// Internet hoặc mạng công ty/trường học chặn CDN ngoài.
// Thư viện vẽ nét chữ cho thẻ từ mới trong file HTML (utils/hsk2Words.client.js), cũng lấy từ chính máy chủ này.
const WRITER = path.join(__dirname, '..', '..', 'node_modules', 'hanzi-writer', 'dist', 'hanzi-writer.min.js');
router.get('/writer.js', (req, res) => {
  res.sendFile(WRITER, { maxAge: '7d' });
});

// Bộ thủ và cách nhớ của từng chữ (data/hanziNotes.json): { 电: ['日', 'rì', 'bộ Nhật', 'mặt trời', 'Phần khung là 日…', [nét của bộ thủ]] }.
// Chữ của bài HSK 3 nằm cùng câu soạn của từng bài (data/hsk3/<bài>.json).
const NOTES = [require('../data/hanziNotes.json'), ...Object.values(require('../utils/hsk3Form').LESSONS)]
  .reduce((all, x) => ({ rad: { ...x.rad, ...all.rad }, chars: { ...x.chars, ...all.chars } }), { rad: {}, chars: {} });
function noteOf(c) {
  const [rad, how, strokes] = NOTES.chars[c] || [];
  return rad ? [rad, NOTES.rad[rad][0], `bộ ${NOTES.rad[rad][1]}`, NOTES.rad[rad][2], how, strokes] : undefined;
}

// Nét của nhiều chữ trong một lần gọi (?chars=爱情结婚): thẻ từ mới của một bài có hơn 100 chữ, gọi từng chữ thì cả lớp
// chung một wifi sẽ chạm giới hạn tần suất. Chữ không có dữ liệu thì bỏ qua.
router.get('/', async (req, res) => {
  const chars = [...new Set(String(req.query.chars || '').match(/\p{Script=Han}/gu) || [])].slice(0, 400);
  const found = {};
  await Promise.all(chars.map(async (c) => {
    try {
      const { strokes, medians, radStrokes } = JSON.parse(await fs.promises.readFile(path.join(DATA_DIR, `${c}.json`), 'utf-8'));
      const n = noteOf(c);
      found[c] = { s: strokes, m: medians, r: (n && n[5]) || radStrokes, n: n && n.slice(0, 5) };
    } catch { /* không có dữ liệu nét */ }
  }));
  const body = Buffer.from(JSON.stringify(found));
  res.set({ 'Cache-Control': 'public, max-age=604800', 'Access-Control-Allow-Origin': '*', Vary: 'Accept-Encoding' }).type('application/json');
  if (!/\bgzip\b/.test(req.get('Accept-Encoding') || '')) return res.send(body);
  return zlib.gzip(body, (err, zipped) => {
    if (err) res.send(body);
    else res.set('Content-Encoding', 'gzip').send(zipped);
  });
});

router.get('/:char', (req, res) => {
  const filePath = path.join(DATA_DIR, `${req.params.char}.json`);
  if (!filePath.startsWith(DATA_DIR + path.sep)) {
    return res.status(400).json({ error: 'Ký tự không hợp lệ' });
  }
  fs.readFile(filePath, 'utf-8', (err, data) => {
    if (err) return res.status(404).json({ error: 'Không có dữ liệu nét cho chữ này' });
    res.set('Cache-Control', 'public, max-age=604800').type('application/json').send(data);
  });
});

module.exports = router;
