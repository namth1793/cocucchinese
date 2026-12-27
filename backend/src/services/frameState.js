const db = require('../db');

/** Dữ liệu file HTML (bài học, bài kiểm tra) tự lưu của 1 học viên, thay localStorage: xem utils/storageBridge.client.js. */
const stateId = (userId, pageId) => `${userId}_${pageId}`;
const STATE_MAX = 500000;

async function load(userId, pageId) {
  const st = await db.find('htmlPageStates', stateId(userId, pageId));
  return st ? st.data : null;
}

/** Đề được giữ mở riêng cho học viên này (ghi 1 lần lúc bộ đề bắt đầu bị khoá, xem lockExamSets trong migrate.js). */
async function keptExams(userId, pageId) {
  const st = await db.find('htmlPageStates', stateId(userId, pageId));
  return (st && st.keptExams) || [];
}

async function save(userId, pageId, data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return { status: 400, error: 'Dữ liệu không hợp lệ' };
  const clean = {};
  for (const [k, v] of Object.entries(data)) if (typeof v === 'string') clean[String(k).slice(0, 200)] = v;
  if (JSON.stringify(clean).length > STATE_MAX) return { status: 413, error: 'Dữ liệu bài học quá lớn' };
  const id = stateId(userId, pageId);
  if (await db.find('htmlPageStates', id)) await db.update('htmlPageStates', id, { data: clean });
  else await db.insert('htmlPageStates', { id, userId, htmlPageId: pageId, data: clean });
  return { status: 200, success: true };
}

module.exports = { load, save, keptExams };
