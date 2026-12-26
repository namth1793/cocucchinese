import axios from 'axios';
import { registerAudioFromData } from '../utils/speak';

const API_BASE = import.meta.env.VITE_API_URL || '/api';
export const API_ORIGIN = API_BASE.replace(/\/api\/?$/, '');

const api = axios.create({ baseURL: API_BASE });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('cocuc_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => {
    // Ghi nhận file nghe giáo viên đã tải lên để speak() phát file thật thay cho giọng đọc máy.
    if (res.data && typeof res.data === 'object') registerAudioFromData(res.data);
    return res;
  },
  (err) => {
    // Chỉ đá về trang đăng nhập khi phiên đang có bị từ chối - khách học thử không có token thì giữ nguyên trang.
    // background: lệnh lưu ngầm lúc đang làm bài, không đá học sinh ra giữa chừng (điểm lúc nộp vẫn được giữ, xem resultQueue.js).
    if (err.response && err.response.status === 401 && !err.config?.background && localStorage.getItem('cocuc_token') && window.location.pathname !== '/login') {
      localStorage.removeItem('cocuc_token');
      localStorage.removeItem('cocuc_user');
      // Đăng nhập lại xong thì quay về đúng trang đang mở.
      window.location.href = `/login?next=${encodeURIComponent(window.location.pathname)}`;
    }
    return Promise.reject(err);
  }
);

export default api;
