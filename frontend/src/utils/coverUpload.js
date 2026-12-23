import api from '../api/client';

export const COVER_ACCEPT = 'image/jpeg,image/png,image/webp,image/gif';

/** Thu nhỏ ảnh về cạnh dài tối đa maxEdge (JPEG, nền trắng). Ảnh đã nhỏ sẵn hoặc không đọc được thì giữ file gốc. */
async function shrinkImage(file, maxEdge) {
  try {
    const bmp = await createImageBitmap(file);
    const scale = maxEdge / Math.max(bmp.width, bmp.height);
    if (scale >= 1 && file.size < 400 * 1024) { bmp.close?.(); return file; }
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bmp.width * Math.min(1, scale)));
    canvas.height = Math.max(1, Math.round(bmp.height * Math.min(1, scale)));
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    bmp.close?.();
    const blob = await new Promise((ok) => canvas.toBlob(ok, 'image/jpeg', 0.86));
    return blob && blob.size < file.size ? new File([blob], 'cover.jpg', { type: 'image/jpeg' }) : file;
  } catch (e) {
    return file;
  }
}

/**
 * Tải ảnh bìa lên `url`, trả về bản ghi đã cập nhật. Lỗi ném ra luôn có message tiếng Việt để hiện thẳng.
 * maxEdge: thu nhỏ ngay trên trình duyệt trước khi gửi (trang có nhiều ảnh bìa vẫn tải nhanh).
 */
export async function uploadCover(url, file, maxEdge) {
  if (!file.type.startsWith('image/')) throw new Error('Vui lòng chọn file ảnh (JPG, PNG, WEBP).');
  if (file.size > 15 * 1024 * 1024) throw new Error('Ảnh quá lớn (tối đa 15MB).');
  const body = new FormData();
  body.append('file', maxEdge ? await shrinkImage(file, maxEdge) : file);
  try {
    return (await api.post(url, body)).data;
  } catch (err) {
    throw new Error(err?.response?.data?.error || 'Tải ảnh lên thất bại, vui lòng thử lại.');
  }
}
