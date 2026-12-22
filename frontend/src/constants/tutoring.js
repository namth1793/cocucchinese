/** Nhãn dùng chung cho trang Gia sư công khai và trang quản trị. */
export const KIND_LABEL = { student: 'Sinh viên', teacher: 'Giáo viên' };
export const MODE_LABEL = { hanoi: 'Tại nhà ở Hà Nội', online: 'Online' };
export const SUBJECTS = ['Trẻ em', 'Cơ bản', 'Giao tiếp', 'Luyện thi HSK', 'Luyện thi HSKK', 'Thương mại'];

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
