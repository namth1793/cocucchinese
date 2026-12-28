const fs = require('fs');
const path = require('path');
const db = require('../db');
const { isGrammar } = require('./grammarFolders');

/**
 * Mọi file ngữ pháp trình bày theo bài mẫu "Bổ ngữ kết quả": cùng thứ tự và tên phần,
 * phông chữ, A B C ở đáp án (xem grammarLayout.client.js). Nối vào lúc gửi file, file gốc trên ổ đĩa không bị sửa.
 */
const read = (name) => fs.readFileSync(path.join(__dirname, name), 'utf8');
const TAIL = `\n<style>${read('grammarLayout.css')}</style>\n<script>${read('grammarLayout.client.js').replace(/<\/script/gi, '<\\/script')}</script>`;

/** Đoạn nối cuối file `page`, '' nếu không áp dụng. Học viên mở lại bản cũ để làm nốt bài dở (`version`) thì giữ nguyên bản đó. */
async function grammarTail(page, version) {
  if (!page.lessonId || version < (page.version || 0)) return '';
  const lesson = await db.find('lessons', page.lessonId);
  const level = lesson && await db.find('levels', lesson.levelId);
  return isGrammar(level) ? TAIL : '';
}

module.exports = { grammarTail, TAIL };
