/**
 * Kho tài liệu chỉ chia 3 loại sách (yêu cầu chủ web 21/12): Sách HSK, Sách giao tiếp, Sách cho trẻ em.
 * Không gắn với khoá học. Danh mục cũ chi tiết (HSK 2, HSKK Trung cấp, YCT 1...) tự quy về 3 loại này.
 */
export const BOOK_CATEGORIES = ['Sách HSK', 'Sách giao tiếp', 'Sách cho trẻ em'];

const fold = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase();

const KIDS = /\byct\b|yct\s*\d|tre em|thieu nhi|mau giao|tieu hoc|\bkids?\b|children|儿童|少儿|幼儿/;
const TALK = /giao tiep|hoi thoai|dam thoai|khau ngu|口语|会话|交际|conversation|\b301\b/;
const HSK = /\bhskk?\b|hskk?\s*\d|hsk标准教程|标准教程|on thi|de thi/;

/** Đoán loại sách từ tên file / tên sách / chữ trang đầu. Không chắc thì trả ''. Nguồn trước được ưu tiên. */
export function guessCategory(...sources) {
  for (const src of sources) {
    const t = fold(src).replace(/[_\-.]+/g, ' ');
    if (!t.trim()) continue;
    if (KIDS.test(t)) return 'Sách cho trẻ em';
    if (TALK.test(t)) return 'Sách giao tiếp';
    if (HSK.test(t)) return 'Sách HSK';
  }
  return '';
}

/** Danh mục đã lưu (kể cả kiểu cũ) -> 1 trong 3 loại sách; danh mục tự gõ khác giữ nguyên. */
export function bookGroup(category) {
  if (!category) return '';
  if (BOOK_CATEGORIES.includes(category)) return category;
  return guessCategory(category) || category;
}
