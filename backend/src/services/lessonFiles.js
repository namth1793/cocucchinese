const crypto = require('crypto');
const fs = require('fs');
const os = require('os');
const path = require('path');
const zlib = require('zlib');
const db = require('../db');
const storage = require('../storage');

async function download({ url, sha256 }) {
  const res = await fetch(url, { signal: AbortSignal.timeout(120000) });
  if (!res.ok) throw new Error(`tải file lỗi HTTP ${res.status}`);
  const html = zlib.gunzipSync(Buffer.from(await res.arrayBuffer()));
  if (crypto.createHash('sha256').update(html).digest('hex') !== sha256) throw new Error('file tải về không đúng bản đã kiểm tra');
  return html;
}

/**
 * item.replace = { id, version }: sửa trên file người dùng đã tải lên, giữ nguyên trang và bài đang làm dở của học viên.
 * Trang đã có file mới hơn bản được sửa (hoặc đã bị xoá) thì thôi, không đè lên.
 */
async function replaceUploaded(item, page, html) {
  if (!page || page.version !== item.replace.version) return true;
  const tmp = path.join(os.tmpdir(), `${page.id}.html`);
  try {
    fs.writeFileSync(tmp, html);
    await require('./pageVersions').replaceFile('htmlPages', page, { path: tmp, size: html.length }, item.fileName);
  } finally {
    fs.rmSync(tmp, { force: true });
  }
  return true;
}

/** item.exam: file HTML của mục "Ôn đề trước khi thi" (mockExams có reviewOnly). Tải xong mới hiện cho học viên. */
async function installReview(item) {
  // Ổ đĩa máy chủ sắp đầy thì chưa nạp, lần khởi động sau thử lại.
  if (!require('./pageVersions').hasRoom()) throw new Error('ổ đĩa còn dưới 1 GB, chưa nạp file');
  const html = await download(item);
  const { examLevel } = item.exam;
  const exam = await db.find('mockExams', item.exam.id) || await db.insert('mockExams', {
    ...item.exam, description: '', room: 'hsk', hskLabel: examLevel.toUpperCase().replace('-', ' '), levelId: null, kind: 'html', reviewOnly: true,
    free: true, published: false, allowPractice: true, durationMinutes: 60, passPercent: 60, sections: []
  });
  const tmp = path.join(os.tmpdir(), `${exam.id}.html`);
  try {
    fs.writeFileSync(tmp, html);
    await require('./pageVersions').replaceFile('mockExams', exam, { path: tmp, size: html.length }, item.fileName, { published: true });
  } finally {
    fs.rmSync(tmp, { force: true });
  }
  return true;
}

/** Chừa chỗ cho bài chèn giữa khoá: các bài từ số `order` trở đi lùi một số. Chưa bài nào mang số đó thì thôi. */
async function makeRoom({ levelId, order }) {
  const at = new Map((await db.findWhere('lessons', (l) => l.levelId === levelId)).map((l) => [l.order, l]));
  // Chỉ lùi dãy liền nhau, từ bài cuối lên: dừng giữa chừng rồi chạy lại cũng không có bài nào lùi hai lần.
  const run = [];
  for (let n = order; at.has(n); n += 1) run.unshift(at.get(n));
  for (const l of run) await db.update('lessons', l.id, { order: l.order + 1 });
}

/** Thêm file mới vào bài rồi mới ẩn file cũ, nên học viên không lúc nào thấy bài trống. File cũ không bị xoá. */
async function install(item) {
  if (item.exam) return installReview(item);
  const exists = await db.find('lessons', item.lessonId);
  // Bài mới (item.lesson): chỉ tạo khi khoá còn đó và file đã tải xong, để học viên không thấy bài trống.
  if (!exists && !(item.lesson && await db.find('levels', item.lesson.levelId))) return false;
  const html = await download(item);
  if (!exists) {
    if (item.makeRoom) await makeRoom(item.lesson);
    await db.insert('lessons', { ...item.lesson, published: true });
  }
  const siblings = await db.findWhere('htmlPages', (p) => p.lessonId === item.lessonId);
  if (item.replace) return replaceUploaded(item, siblings.find((p) => p.id === item.replace.id), html);
  // Khởi động dở dang lần trước: dùng lại trang đã tạo.
  const page = siblings.find((p) => p.seedKey === item.key) || await db.insert('htmlPages', {
    lessonId: item.lessonId, title: item.title, seedKey: item.key, published: false, version: 0,
    order: Math.min(1, ...siblings.map((p) => p.order ?? 0))
  });
  const tmp = path.join(os.tmpdir(), `${page.id}.html`);
  try {
    fs.writeFileSync(tmp, html);
    const { key } = await storage.saveHtmlPage(page.id, tmp, item.fileName);
    await db.update('htmlPages', page.id, {
      fileKey: key, originalName: item.fileName, size: html.length, version: (page.version || 0) + 1,
      fileUpdatedAt: new Date().toISOString(), published: true
    });
  } finally {
    fs.rmSync(tmp, { force: true });
  }
  for (const id of item.hide) {
    if (siblings.some((p) => p.id === id)) await db.update('htmlPages', id, { published: false });
  }
  if (!exists) require('./lessonCover').autoCoverLater(item.lessonId);
  return true;
}

/** Nạp các file trong data/lessonFiles.js và data/reviewFiles.js (mỗi mục 1 lần). Lỗi mạng thì bỏ qua, lần khởi động sau thử lại. */
async function installLessonFiles(items = [...require('../data/lessonFiles'), ...require('../data/reviewFiles')]) {
  for (const item of items) {
    const key = `lesson-file-${item.key}`;
    try {
      if ((await db.findWhere('migrations', (m) => m.key === key))[0]) continue;
      if (!(await install(item))) continue;
      await db.insert('migrations', { key, ranAt: new Date().toISOString() });
      console.log(`[migrate] ${key}: đã đưa ${item.fileName} lên web`);
    } catch (e) {
      console.error(`[migrate] ${key} lỗi:`, e.message);
    }
  }
}

module.exports = { installLessonFiles, download };
