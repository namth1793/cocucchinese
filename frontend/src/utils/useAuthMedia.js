import { useEffect, useState } from 'react';
import { API_ORIGIN } from '../api/client';

// Nhiều nút nghe cùng dùng 1 file (đề thi có hàng chục câu cắt từ 1 file nghe dài): chỉ tải 1 lần, giữ lại
// 1 phút sau khi không còn ai dùng.
const cache = new Map(); // src -> { users, promise, url, timer }
const KEEP_MS = 60 * 1000;

function take(src) {
  let entry = cache.get(src);
  if (!entry) {
    const token = localStorage.getItem('cocuc_token');
    entry = { users: 0, url: null, timer: null };
    entry.promise = fetch(`${API_ORIGIN}${src}`, { headers: token ? { Authorization: `Bearer ${token}` } : {} })
      .then((res) => (res.ok ? res.blob() : Promise.reject(res)))
      .then((blob) => { entry.url = URL.createObjectURL(blob); return entry.url; });
    entry.promise.catch(() => { if (cache.get(src) === entry) cache.delete(src); });
    cache.set(src, entry);
  }
  clearTimeout(entry.timer);
  entry.users += 1;
  return entry;
}

function release(src, entry) {
  entry.users -= 1;
  if (entry.users > 0) return;
  entry.timer = setTimeout(() => {
    if (cache.get(src) === entry) cache.delete(src);
    entry.promise.then((u) => URL.revokeObjectURL(u)).catch(() => {});
  }, KEEP_MS);
}

/**
 * Giống AuthImage nhưng dùng chung cho mọi loại file tĩnh yêu cầu đăng nhập
 * (/uploads/media/...) - ảnh, audio... Ở chế độ R2 (production) src đã là URL
 * CDN công khai nên trả về thẳng, không cần fetch.
 */
export default function useAuthMedia(src) {
  const isPublicUrl = /^https?:\/\//i.test(src || '');
  const [url, setUrl] = useState(isPublicUrl ? src : null);

  useEffect(() => {
    if (!src || isPublicUrl) { setUrl(src || null); return undefined; }
    let cancelled = false;
    const entry = take(src);
    setUrl(entry.url);
    entry.promise.then((u) => { if (!cancelled) setUrl(u); }).catch(() => { if (!cancelled) setUrl(null); });
    return () => { cancelled = true; release(src, entry); };
  }, [src, isPublicUrl]);

  return url;
}
