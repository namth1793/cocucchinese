// Phòng thi ảo theo cấp độ. Bản giống hệt ở backend/src/utils/examLevels.js - sửa thì sửa cả hai.
export const EXAM_LEVELS = [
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
export const levelById = (id) => EXAM_LEVELS.find((l) => l.id === id) || null;
