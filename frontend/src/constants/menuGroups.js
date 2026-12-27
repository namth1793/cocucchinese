/**
 * Nhóm khoá học trên menu công khai và trang /courses. Mỗi khoá chỉ nằm ở 1 nhóm:
 * admin chọn ở ô "Nhóm trên menu" (level.menuGroup), để "Tự động" thì đoán theo tên và loại.
 * Thêm nhóm mới: thêm 1 dòng ở đây, mọi nơi khác tự theo.
 */
export const MENU_GROUPS = [
  { key: 'hsk-3', label: 'HSK 3.0' },
  { key: 'hsk-2', label: 'HSK 2.0' },
  { key: 'hskk', label: 'HSKK' },
  { key: 'giao-trinh', label: 'Giáo trình', series: true },
  { key: 'tre-em', label: 'Tiếng Trung trẻ em', series: true },
  { key: 'giao-tiep', label: 'Tiếng Trung giao tiếp', series: true },
  { key: 'luyen-thi', label: 'Luyện thi, chủ đề' },
  { key: 'tieng-viet', label: 'Tiếng Việt cho người nước ngoài', series: true },
  { key: 'khac', label: 'Khoá học khác' }
];

/** Số dòng tối đa của mỗi nhóm trên menu; còn lại xem ở trang "Xem tất cả". */
export const MENU_LIMIT = 6;

const KEYS = new Set(MENU_GROUPS.map((g) => g.key));
const BY_TYPE = { HSK: 'hsk-3', HSKK: 'hskk', BOYA: 'giao-trinh', YCT: 'tre-em', KIDS: 'tre-em', CONVO: 'giao-tiep', VIET: 'tieng-viet' };

export function menuGroupOf(course) {
  if (KEYS.has(course.menuGroup)) return course.menuGroup;
  if (course.type === 'VIET') return 'tieng-viet';
  const name = String(course.name || '').normalize('NFC').trim();
  if (/^(đề thi|luyện thi)/i.test(name) || /theo chủ đề/i.test(name)) return 'luyen-thi';
  if (/^hskk/i.test(name)) return 'hskk';
  if (/^hsk\s*\d/i.test(name)) return /2\.0/.test(name) ? 'hsk-2' : 'hsk-3';
  return BY_TYPE[course.type] || 'khac';
}

/** "Boyal 3.0 Sơ cấp 1" và "Boyal Trung cấp 2" cùng là bộ "Boyal"; "YCT 1" → "YCT". */
export function seriesName(name) {
  return String(name || '').normalize('NFC').trim()
    .replace(/[\s,–-]*(tập|quyển)?\s*\d+$/i, '')
    .replace(/[\s,–-]*(sơ|trung|cao) cấp$/i, '')
    .replace(/\s*\d\.0$/, '')
    .trim();
}

const hskNumber = (name) => Number((/hsk\s*(\d)/i.exec(name || '') || [])[1]) || 99;

/** Chia khoá theo nhóm, bỏ nhóm trống. Trong nhóm giữ thứ tự admin đặt; riêng HSK xếp theo cấp 1, 2, 3... */
export function groupCourses(courses) {
  return MENU_GROUPS.map((g) => {
    const items = (courses || []).filter((c) => menuGroupOf(c) === g.key);
    if (g.key === 'hsk-3' || g.key === 'hsk-2') items.sort((a, b) => hskNumber(a.name) - hskNumber(b.name));
    return { ...g, items };
  }).filter((g) => g.items.length);
}

/** Các dòng của 1 nhóm: bộ sách từ 2 tập trở lên gộp thành 1 dòng { name, items }, khoá lẻ là { course }. */
export function groupRows(group) {
  if (!group.series) return group.items.map((course) => ({ key: course.id, course }));
  const sets = new Map();
  group.items.forEach((c) => {
    const name = seriesName(c.name) || c.name;
    sets.set(name, [...(sets.get(name) || []), c]);
  });
  return [...sets].map(([name, items]) => (items.length > 1
    ? { key: `bo-${name}`, name, items }
    : { key: items[0].id, course: items[0] }));
}

export const groupHref = (key) => `/courses?nhom=${key}`;

/** Ô chọn cho trang quản trị. */
export const MENU_GROUP_OPTIONS = MENU_GROUPS.map((g) => ({ value: g.key, label: g.label }));
