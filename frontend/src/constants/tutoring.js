/** Nhãn dùng chung cho trang Gia sư công khai và trang quản trị. */
export const KIND_LABEL = { student: 'Sinh viên', teacher: 'Giáo viên' };
export const MODE_LABEL = { hanoi: 'Tại nhà ở Hà Nội', online: 'Online' };
export const SUBJECTS = ['Trẻ em', 'Cơ bản', 'Giao tiếp', 'Luyện thi HSK', 'Luyện thi HSKK', 'Thương mại'];

/** Trình độ người học, khớp LEVELS ở backend/src/utils/openClass.js. */
export const LEVELS = ['Mới bắt đầu', 'HSK 1', 'HSK 2', 'HSK 3', 'HSK 4', 'HSK 5', 'HSK 6', 'Đã học, chưa rõ cấp'];

/** Lịch rảnh trong tuần, khớp SLOTS ở backend/src/utils/tutorMatch.js: "<thứ>-<buổi>", 0 = chủ nhật. */
export const WEEKDAYS = [[1, 'T2'], [2, 'T3'], [3, 'T4'], [4, 'T5'], [5, 'T6'], [6, 'T7'], [0, 'CN']];
export const DAY_PARTS = [['s', 'Sáng'], ['c', 'Chiều'], ['t', 'Tối']];

const VN_OFFSET_MS = 7 * 3600e3;
/** Các ngày đặt được buổi học thử (từ ngày mai tới 13 ngày sau), theo giờ Việt Nam. */
export function trialDays() {
  const today = Date.now() + VN_OFFSET_MS;
  return Array.from({ length: 13 }, (_, i) => {
    const d = new Date(today + (i + 1) * 86400e3);
    const [y, m, day] = d.toISOString().slice(0, 10).split('-');
    return { value: `${y}-${m}-${day}`, week: ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'][d.getUTCDay()], label: `${day}/${m}` };
  });
}
export const TRIAL_HOURS = Array.from({ length: 28 }, (_, i) => `${String(7 + Math.floor(i / 2)).padStart(2, '0')}:${i % 2 ? '30' : '00'}`);
export const trialIso = (date, hour) => `${date}T${hour}:00+07:00`;
/** Giờ này còn cách hiện tại ít nhất 24 tiếng (máy chủ cũng kiểm tra lại). */
export const bookable = (date, hour) => Date.parse(trialIso(date, hour)) > Date.now() + 24 * 3600e3;
export const formatWhen = (iso) => new Intl.DateTimeFormat('vi-VN', {
  timeZone: 'Asia/Ho_Chi_Minh', weekday: 'long', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit'
}).format(new Date(iso));

/** Thu nhỏ ảnh chân dung trước khi gửi (ảnh điện thoại thường 5-10MB), xoá luôn vị trí chụp trong ảnh. */
export async function shrinkPhoto(file, max = 800) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(img.naturalWidth * k);
    canvas.height = Math.round(img.naturalHeight * k);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise((ok) => { canvas.toBlob(ok, 'image/jpeg', 0.86); });
    if (!blob) throw new Error('empty');
    return blob;
  } catch (e) {
    throw Object.assign(new Error('Không đọc được ảnh này, bạn chọn ảnh JPG hoặc PNG khác nhé.'), { photo: true });
  } finally {
    URL.revokeObjectURL(url);
  }
}
