/**
 * Danh mục sách trong Kho tài liệu - giống danh mục khoá học. Admin vẫn gõ được danh mục khác nếu cần.
 * Thứ tự ở đây cũng là thứ tự hiện các nút lọc ở trang Tài liệu miễn phí.
 */
export const BOOK_CATEGORIES = [
  'HSK 1', 'HSK 2', 'HSK 3', 'HSK 4', 'HSK 5', 'HSK 6',
  'HSKK Sơ cấp', 'HSKK Trung cấp', 'HSKK Cao cấp',
  'YCT 1', 'YCT 2', 'YCT 3', 'YCT 4', 'YCT 5', 'YCT 6',
  'Sách giao tiếp'
];

const fold = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase();
const CN_NUM = { 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6 };

/**
 * Đoán danh mục từ tên file / tên sách / chữ trang đầu. Không chắc thì trả ''.
 * Tên file & tên sách được xét trước (đáng tin hơn chữ bên trong sách).
 */
export function guessCategory(...sources) {
  for (const src of sources) {
    const t = fold(src).replace(/[_\-.]+/g, ' ');
    if (!t.trim()) continue;
    if (/hskk|口语考试/.test(t)) {
      if (/so cap|初级|\bsc\b|\b(hskk)\s*1\b/.test(t)) return 'HSKK Sơ cấp';
      if (/trung cap|中级|\btc\b|\b(hskk)\s*2\b/.test(t)) return 'HSKK Trung cấp';
      if (/cao cap|高级|\bcc\b|\b(hskk)\s*3\b/.test(t)) return 'HSKK Cao cấp';
      continue;
    }
    let m = t.match(/\byct\s*([1-6])\b/) || t.match(/\byct\s*(?:cap|level)\s*([1-6])\b/);
    if (m) return `YCT ${m[1]}`;
    m = t.match(/\bhsk\s*([1-6])\b/) || t.match(/\bhsk\s*(?:cap|level|quyen)\s*([1-6])\b/) || t.match(/hsk标准教程\s*([1-6])/);
    if (m) return `HSK ${m[1]}`;
    m = t.match(/标准教程\s*([1-6一二三四五六])/);
    if (m) return `HSK ${CN_NUM[m[1]] || m[1]}`;
    if (/giao tiep|hoi thoai|dam thoai|khau ngu|口语|会话|交际|conversation/.test(t)) return 'Sách giao tiếp';
  }
  return '';
}
