const fs = require('fs');
const path = require('path');
const db = require('../db');
const storage = require('../storage');
const access = require('../utils/access');

/**
 * Thay file HTML của bài học / bài kiểm tra / đề thi mà không làm hỏng bài của học viên đang làm dở.
 * Bài làm dở chỉ khớp với đúng file lúc làm (thứ tự câu, số câu, đáp án), nên file cũ được giữ thêm ít ngày:
 *  - ai chưa làm gì, hoặc đã làm lại từ đầu: thấy bản mới ngay;
 *  - ai đang làm dở bản cũ: mở lại vẫn ra bản cũ và có nút chuyển sang bản mới (xem utils/pageVersion.client.js).
 */
const KEEP_MS = 14 * 24 * 3600 * 1000; // bằng thời gian giữ bài dở (MAX_AGE trong resume.client.js)
const KEEP_MAX = 5;
const MIN_FREE = 1024 * 1024 * 1024;

const CLIENT = fs.readFileSync(path.join(__dirname, '..', 'utils', 'pageVersion.client.js'), 'utf8').replace(/<\/script/gi, '<\\/script');

/** Ổ đĩa máy chủ còn chỗ để giữ bản cũ không (lưu trên R2 thì không cần xét). */
function hasRoom() {
  if (storage.mode !== 'local') return true;
  try {
    const s = fs.statfsSync(process.env.UPLOAD_DIR || path.join(__dirname, '..', '..', 'uploads'));
    return s.bavail * s.bsize > MIN_FREE;
  } catch (e) {
    return false;
  }
}

/** Bỏ các bản cũ quá hạn; trả về danh sách còn giữ. */
async function prune(item, list) {
  const room = hasRoom();
  const kept = list.filter((o, i) => room && i < KEEP_MAX && Date.now() - Date.parse(o.replacedAt) < KEEP_MS);
  for (const o of list) {
    if (kept.includes(o)) continue;
    await storage.deleteHtmlPage(item.id, o.key).catch((e) => console.error('Xoá file HTML cũ lỗi:', e.message));
  }
  return kept;
}

/** Ghi file mới cho bản ghi `item` (đã có `file` từ multer), giữ file đang dùng làm bản cũ. extra: trường cập nhật kèm. */
async function replaceFile(collection, item, file, originalName, extra = {}) {
  const { key } = await storage.saveHtmlPage(item.id, file.path, originalName);
  const now = new Date().toISOString();
  const old = [
    ...(item.fileKey ? [{ version: item.version || 0, key: item.fileKey, replacedAt: now }] : []),
    ...(item.oldFiles || [])
  ];
  await db.update(collection, item.id, {
    ...extra, fileKey: key, originalName, size: file.size, version: (item.version || 0) + 1, fileUpdatedAt: now, oldFiles: old
  });
  return db.update(collection, item.id, { oldFiles: await prune(item, old) });
}

/**
 * Mở file để gửi cho học viên. query.ban = số phiên bản cũ muốn mở lại, query.moi = bỏ bài dở, làm bản mới.
 * Trả về { stream, version, head }; head là đoạn script chèn đầu file, SAU kho lưu dữ liệu của học viên.
 */
async function open(item, user, query) {
  const old = item.oldFiles || [];
  const want = query.ban !== undefined && old.find((o) => String(o.version) === String(query.ban));
  let version = item.version || 0;
  let stream = want ? await storage.openHtmlPage(item.id, want.key) : null;
  if (stream) version = want.version;
  else stream = await storage.openHtmlPage(item.id, item.fileKey);
  if (!stream) return null;
  const info = {
    v: version,
    latest: item.version || 0,
    old: old.map((o) => [o.version, Date.parse(o.replacedAt)]),
    fresh: query.moi === '1',
    staff: access.isStaff(user) // người soạn bài luôn thấy bản vừa tải lên
  };
  return { stream, version, head: `<script>${CLIENT.replace('var info = __INFO__;', () => `var info = ${JSON.stringify(info)};`)}</script>` };
}

/** Dọn bản cũ quá hạn của mọi bài (gọi khi máy chủ khởi động và mỗi ngày). */
async function cleanOldFiles() {
  for (const collection of ['htmlPages', 'courseTests', 'mockExams']) {
    for (const item of await db.findWhere(collection, (x) => (x.oldFiles || []).length > 0)) {
      const kept = await prune(item, item.oldFiles);
      if (kept.length !== item.oldFiles.length) await db.update(collection, item.id, { oldFiles: kept });
    }
  }
}

module.exports = { hasRoom, replaceFile, open, cleanOldFiles };
