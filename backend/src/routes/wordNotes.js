const express = require('express');
const fs = require('fs');
const path = require('path');

const router = express.Router();
const DIR = path.join(__dirname, '..', 'data', 'wordNotes');

// Từ đồng nghĩa (dn), cách phân biệt (pb) và từ đồng âm (da) của các từ mới trong một bài, ví dụ /api/word-notes/hsk4-1.
// Mã hsk4doc-<số bài>: nghĩa từng câu và giờ đọc từng từ của bài khóa (utils/hsk4Read.client.js).
// Dùng bởi thẻ từ mới của file HTML (utils/hsk4Words.client.js).
router.get('/:key', (req, res) => {
  if (!/^[a-z0-9]+-\d+$/.test(req.params.key)) return res.status(400).json({ error: 'Mã bài không hợp lệ' });
  return fs.readFile(path.join(DIR, `${req.params.key}.json`), 'utf-8', (err, data) => {
    if (err) return res.status(404).json({ error: 'Bài này chưa có ghi chú từ mới' });
    return res.set({ 'Cache-Control': 'public, max-age=3600', 'Access-Control-Allow-Origin': '*' }).type('application/json').send(data);
  });
});

module.exports = router;
