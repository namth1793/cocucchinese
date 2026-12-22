import axios from 'axios';

/**
 * Nhớ đăng nhập của học viên trên thiết bị. Phiên chính nằm trong localStorage; bản dự phòng nằm trong cookie
 * HttpOnly do server đặt qua /_session/* (cùng tên miền web), vì Safari xoá localStorage sau 7 ngày không ghé.
 * Mọi lỗi ở đây đều bỏ qua: cùng lắm học viên phải đăng nhập lại như thường.
 */
const http = axios.create({ baseURL: '/_session', timeout: 6000 });
const SAVED_KEY = 'cocuc_remembered'; // { tail, at }: token nào đã được ghi nhớ, lúc nào
const SIGNED_OUT_KEY = 'cocuc_signed_out'; // đã bấm Đăng xuất: không tự khôi phục (kể cả khi mất mạng lúc đăng xuất)
const DAY_MS = 24 * 3600 * 1000;
const tail = (token) => token.slice(-16);

export const canRestore = () => !localStorage.getItem('cocuc_token') && !localStorage.getItem(SIGNED_OUT_KEY)
  && /(^|;\s*)hsk360_has_session=1/.test(document.cookie);

export async function restoreSession() {
  try {
    const { data } = await http.post('/restore');
    if (!data?.token || !data.user) return null;
    localStorage.setItem('cocuc_token', data.token);
    localStorage.setItem('cocuc_user', JSON.stringify(data.user));
    localStorage.setItem(SAVED_KEY, JSON.stringify({ tail: tail(data.token), at: Date.now() }));
    return data.user;
  } catch (e) { return null; }
}

/** Gọi sau khi đăng nhập và mỗi lần mở web; thật sự gửi lên server tối đa 1 lần/ngày cho mỗi phiên. */
export async function rememberSession() {
  const token = localStorage.getItem('cocuc_token');
  if (!token) return;
  localStorage.removeItem(SIGNED_OUT_KEY);
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(SAVED_KEY)); } catch (e) { /* bỏ qua */ }
  if (saved && saved.tail === tail(token) && Date.now() - saved.at < DAY_MS) return;
  try {
    const { data } = await http.post('/remember', null, { headers: { Authorization: `Bearer ${token}` } });
    // Đã đăng xuất / đổi tài khoản trong lúc chờ thì bỏ qua.
    if (typeof data !== 'object' || localStorage.getItem('cocuc_token') !== token) return;
    if (data.token) localStorage.setItem('cocuc_token', data.token);
    localStorage.setItem(SAVED_KEY, JSON.stringify({ tail: tail(data.token || token), at: Date.now() }));
  } catch (e) { /* bỏ qua, lần mở web sau thử lại */ }
}

export function forgetSession() {
  localStorage.setItem(SIGNED_OUT_KEY, '1');
  localStorage.removeItem(SAVED_KEY);
  return http.post('/forget').catch(() => {});
}
