/**
 * Các phòng thi ảo theo cấp độ. Mỗi đề thuộc 1 phòng (examLevel); phòng HSK chia HSK 1–6,
 * phòng HSKK cũng chia HSKK 1–6 theo ý chủ web (21/12; kỳ thi HSKK thật chỉ có Sơ/Trung/Cao cấp,
 * đề cũ ghi Sơ/Trung/Cao cấp tự xếp vào HSKK 1 / 3 / 5).
 * Frontend có bản giống hệt ở frontend/src/constants/examLevels.js - sửa thì sửa cả hai.
 */
const EXAM_LEVELS = [
  { id: 'hsk-1', room: 'hsk', label: 'HSK 1', hint: '150 từ · mới bắt đầu' },
  { id: 'hsk-2', room: 'hsk', label: 'HSK 2', hint: '300 từ · sơ cấp' },
  { id: 'hsk-3', room: 'hsk', label: 'HSK 3', hint: '600 từ · tiền trung cấp' },
  { id: 'hsk-4', room: 'hsk', label: 'HSK 4', hint: '1200 từ · trung cấp' },
  { id: 'hsk-5', room: 'hsk', label: 'HSK 5', hint: '2500 từ · cao cấp' },
  { id: 'hsk-6', room: 'hsk', label: 'HSK 6', hint: '5000 từ · thành thạo' },
  { id: 'hskk-1', room: 'hskk', label: 'HSKK 1', hint: 'nói theo HSK 1' },
  { id: 'hskk-2', room: 'hskk', label: 'HSKK 2', hint: 'nói theo HSK 2' },
  { id: 'hskk-3', room: 'hskk', label: 'HSKK 3', hint: 'nói theo HSK 3' },
  { id: 'hskk-4', room: 'hskk', label: 'HSKK 4', hint: 'nói theo HSK 4' },
  { id: 'hskk-5', room: 'hskk', label: 'HSKK 5', hint: 'nói theo HSK 5' },
  { id: 'hskk-6', room: 'hskk', label: 'HSKK 6', hint: 'nói theo HSK 6' }
];
const byId = new Map(EXAM_LEVELS.map((l) => [l.id, l]));

const fold = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase();

/** Cấp của đề: lấy examLevel, đề cũ chưa có thì đoán từ chữ "Cấp độ hiển thị" (VD "HSK 4", "HSKK Sơ cấp"). */
function levelOf(exam) {
  if (exam && byId.has(exam.examLevel)) return byId.get(exam.examLevel);
  const t = fold(exam && exam.hskLabel);
  if (/hskk/.test(t)) {
    const rest = t.replace('hskk', '');
    const n = (rest.match(/[1-6]/) || [])[0] || (/so/.test(rest) ? '1' : /trung/.test(rest) ? '3' : /cao/.test(rest) ? '5' : '');
    return n ? byId.get(`hskk-${n}`) : null;
  }
  const m = t.match(/hsk\s*([1-6])/);
  return m ? byId.get(`hsk-${m[1]}`) : null;
}

module.exports = { EXAM_LEVELS, levelById: (id) => byId.get(id) || null, levelOf };
