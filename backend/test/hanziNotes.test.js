const test = require('node:test');
const assert = require('node:assert');
const express = require('express');
const notes = require('../src/data/hanziNotes.json');

test('mỗi chữ có bộ thủ đã khai báo, cách nhớ, và dữ liệu nét', () => {
  for (const [c, [rad, how]] of Object.entries(notes.chars)) {
    assert.ok(notes.rad[rad] && notes.rad[rad].length === 3, `${c}: thiếu bộ ${rad}`);
    assert.ok(how.length > 10, `${c}: thiếu cách nhớ`);
    const { strokes, radStrokes } = require(`hanzi-writer-data/${c}.json`);
    for (const i of notes.chars[c][2] || radStrokes || []) assert.ok(strokes[i], `${c}: nét bộ thủ ${i} không có`);
  }
});

test('máy chủ trả nét kèm bộ thủ, và thư viện vẽ nét', async () => {
  const server = express().use('/h', require('../src/routes/hanziData')).listen(0);
  try {
    const base = `http://localhost:${server.address().port}/h`;
    const { 谢: xie } = await (await fetch(`${base}?chars=${encodeURIComponent('谢')}`)).json();
    assert.deepStrictEqual(xie.n.slice(0, 4), ['讠', 'yán', 'bộ Ngôn', 'lời nói']);
    assert.strictEqual(xie.s.length, xie.m.length);
    assert.match(await (await fetch(`${base}/writer.js`)).text(), /HanziWriter=/);
  } finally {
    server.close();
  }
});
