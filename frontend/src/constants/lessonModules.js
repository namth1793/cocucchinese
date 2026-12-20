import { FileCode2 } from 'lucide-react';

/**
 * Các phần trong 1 bài học. Hiện chỉ giữ "Bài học tương tác" (bài HTML admin tải lên);
 * các phần cũ (PPT, Từ vựng, Chữ Hán, Flashcard, Luyện nghe/đọc/nói/dịch/viết, Tài liệu...)
 * đã bỏ khỏi trang bài học. Dữ liệu cũ trong DB không bị xoá.
 */
export const LESSON_MODULES = [
  { key: 'html', icon: FileCode2, label: 'Bài học tương tác', path: 'html', color: '#C2410C', onlyWhenContent: true }
];

const BY_KEY = Object.fromEntries(LESSON_MODULES.map((m) => [m.key, m]));

/**
 * Thứ tự + trạng thái hiện của các phần theo cấu hình của bài (lesson.sections =
 * [{ key, visible }]). Phần mới thêm vào hệ thống sau khi bài đã cấu hình sẽ tự nối vào cuối.
 */
export function resolveSections(sections) {
  const saved = Array.isArray(sections) ? sections.filter((s) => BY_KEY[s.key]) : [];
  const seen = new Set(saved.map((s) => s.key));
  return [
    ...saved.map((s) => ({ ...BY_KEY[s.key], visible: s.visible !== false })),
    ...LESSON_MODULES.filter((m) => !seen.has(m.key)).map((m) => ({ ...m, visible: true }))
  ];
}
