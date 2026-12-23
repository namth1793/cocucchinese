/**
 * Thư mục ngữ pháp (Ngữ pháp HSK 1–6): cấp độ loại GRAMMAR, có trang riêng /ngu-phap thay vì nằm lẫn trong
 * danh sách khoá học. Tên các bài được tạo sẵn; bài CHỈ hiện với học viên khi đã có file HTML đang xuất bản,
 * nên thư mục chưa có file nào thì học viên không thấy.
 */
const db = require('../db');

const isGrammar = (level) => !!level && level.type === 'GRAMMAR';

/** Đường dẫn của thư mục: /ngu-phap/hsk-1 (thư mục admin tự tạo thêm thì dùng id). */
const slugOf = (level) => (level.grammarLevel ? `hsk-${level.grammarLevel}` : level.id);

/** Id các bài đã có file HTML đang xuất bản. */
async function lessonsWithFile() {
  const pages = await db.findWhere('htmlPages', (p) => p.lessonId && p.fileKey && p.published !== false);
  return new Set(pages.map((p) => p.lessonId));
}

/** Hàm lọc: bài này học viên xem được chưa. Bài của khoá thường luôn đúng. */
async function readyFilter(levels) {
  const grammarIds = new Set(levels.filter(isGrammar).map((l) => l.id));
  if (!grammarIds.size) return () => true;
  const withFile = await lessonsWithFile();
  return (lesson) => !grammarIds.has(lesson.levelId) || (lesson.published !== false && withFile.has(lesson.id));
}

module.exports = { isGrammar, slugOf, readyFilter };
