const fs = require('fs');
const path = require('path');
const db = require('../db');
const { isGrammar } = require('./grammarFolders');

/**
 * File ngữ pháp tải lên từ 28/12/2026 mặc định trình bày theo bài mẫu "Bổ ngữ kết quả": cùng thứ tự và tên phần,
 * phông chữ, A B C ở đáp án (xem grammarLayout.client.js). Nối vào lúc gửi file, file gốc trên ổ đĩa không bị sửa.
 */
const read = (name) => fs.readFileSync(path.join(__dirname, name), 'utf8');
const TAIL = `\n<style>${read('grammarLayout.css')}</style>\n<script>${read('grammarLayout.client.js').replace(/<\/script/gi, '<\\/script')}</script>`;

/** Các file có từ trước giữ nguyên (mã file: phiên bản hiện tại); tải bản mới lên thì tự theo bài mẫu. */
const KEEP = {
  'fa048049-367a-44e6-891b-81ec7805bab8': 1,
  '955522bd-69ab-42ed-92e8-584af52b6df2': 1,
  'acd87b16-30cd-4629-8fdb-125f94f46db9': 1,
  'e753d071-27c6-456c-a5b1-869f1ef671c2': 1,
  '6605d650-1a0b-479f-8e6d-32f48f8f1296': 1,
  '65266e1b-535c-47ed-b493-9fb567006400': 5,
  '44f9047b-9df1-4255-b3f7-4c7b1be413a3': 1,
  '908a4296-a4b2-47ff-9553-300be274cf32': 1
};

/** Đoạn nối cuối file `page` ở phiên bản `version` (học viên làm dở có thể đang mở bản cũ), '' nếu không áp dụng. */
async function grammarTail(page, version) {
  if (!page.lessonId || version <= (KEEP[page.id] || -1)) return '';
  const lesson = await db.find('lessons', page.lessonId);
  const level = lesson && await db.find('levels', lesson.levelId);
  return isGrammar(level) ? TAIL : '';
}

module.exports = { grammarTail, KEEP, TAIL };
