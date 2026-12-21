import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import api from '../api/client';
// Nội dung mặc định (sinh từ DEFAULTS ở backend/src/routes/homepage.js): máy chủ lỗi/chậm thì trang chủ
// vẫn hiện đủ bố cục thay vì xoay tròn mãi.
import HOME_DEFAULTS from '../constants/homeDefaults.json';

/**
 * Dữ liệu dùng chung cho các trang công khai: nội dung trang chủ (admin sửa ở /admin/homepage)
 * và danh mục khoá học. Header, footer và trang chủ cùng đọc nên chỉ tải 1 lần mỗi lượt vào trang.
 */
let cache = null;
let pending = null;
let fetchedAt = 0;
const listeners = new Set();
const STALE_MS = 30000;

function fetchSite() {
  if (!pending) {
    pending = Promise.all([
      api.get('/homepage').then((r) => r.data).catch(() => HOME_DEFAULTS),
      api.get('/courses/catalog').then((r) => r.data).catch(() => ({ courses: [], stats: {} })),
      api.get('/library/public').then((r) => r.data).catch(() => []),
      api.get('/posts', { params: { limit: 6 } }).then((r) => r.data.items || []).catch(() => []),
      api.get('/rooms').then((r) => r.data || []).catch(() => [])
    ]).then(([content, catalog, library, posts, rooms]) => {
      cache = { content, catalog, library, posts, rooms };
      fetchedAt = Date.now();
      listeners.forEach((fn) => fn(cache));
      return cache;
    });
  }
  return pending;
}

/** Gọi sau khi admin lưu nội dung để header/footer cập nhật ngay không cần tải lại trang. */
export function setHomepageContent(content) {
  cache = { ...(cache || { catalog: { courses: [], stats: {} } }), content };
  listeners.forEach((fn) => fn(cache));
}

/** Gọi sau khi admin đổi dữ liệu khoá học (VD: ảnh bìa) để trang công khai tải lại danh mục. */
export function refreshPublicSite() {
  pending = null;
  return fetchSite();
}

// Mọi lần ghi thành công vào khoá học/bài học/kho tài liệu (thêm, sửa, ẩn, xoá, đổi bìa...) đều làm danh mục
// công khai đổi theo (menu Khoá học, trang chủ, footer) -> tải lại ngay, không cần F5.
api.interceptors.response.use((res) => {
  const method = (res.config?.method || 'get').toLowerCase();
  const url = res.config?.url || '';
  if (method !== 'get' && /^\/?(levels|lessons|library|posts|rooms)(\/|$|\?)/.test(url) && !/\/(board|join)/.test(url)) refreshPublicSite();
  return res;
});

// Quay lại tab sau một lúc (admin sửa ở tab khác / admin khác sửa) -> lấy danh mục mới.
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && listeners.size && Date.now() - fetchedAt > STALE_MS) refreshPublicSite();
  });
}

export function usePublicSite() {
  const [site, setSite] = useState(cache);
  useEffect(() => {
    listeners.add(setSite);
    if (!cache) fetchSite();
    return () => listeners.delete(setSite);
  }, []);
  return site || { content: null, catalog: null, library: [], posts: [], rooms: [] };
}

export function scrollToId(id) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  return Boolean(el);
}

/**
 * Link nhận cả 3 dạng admin nhập: "#muc" (neo trên trang chủ), "/duong-dan" (trang nội bộ),
 * "https://..." (mở tab mới).
 */
export function SmartLink({ to, children, onClick, ...rest }) {
  const { pathname } = useLocation();
  if (!to) return <span {...rest}>{children}</span>;
  if (/^https?:\/\//i.test(to)) {
    return <a href={to} target="_blank" rel="noopener noreferrer" onClick={onClick} {...rest}>{children}</a>;
  }
  if (to.startsWith('#')) {
    const handle = (e) => {
      onClick?.(e);
      if (pathname === '/' && scrollToId(to.slice(1))) e.preventDefault();
    };
    return <Link to={`/${to}`} onClick={handle} {...rest}>{children}</Link>;
  }
  return <Link to={to} onClick={onClick} {...rest}>{children}</Link>;
}

/** Số điện thoại hiển thị → dạng gọi được trên link tel:. */
export const telHref = (phone) => `tel:${String(phone || '').replace(/[^\d+]/g, '')}`;

/**
 * Hiệu ứng hiện dần khi cuộn tới (kiểu AOS): phần tử có data-reveal="fade-up|fade-left|zoom-in..."
 * được thêm class is-revealed lần đầu lọt vào màn hình. Chạy lại khi `deps` đổi (dữ liệu tải xong).
 */
export function useReveal(deps = []) {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll('[data-reveal]:not(.is-revealed)'));
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-revealed'));
      return undefined;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

/** Lấy mã video YouTube từ mọi dạng link (watch?v=, youtu.be/, shorts/, embed/). */
export function youtubeId(url) {
  const m = String(url || '').match(/(?:youtu\.be\/|v=|\/shorts\/|\/embed\/|\/live\/)([\w-]{11})/);
  return m ? m[1] : '';
}

const KEEP_UPPER = new Set(['HSK', 'HSKK', 'YCT']);
const PROPER_NOUNS = { trung: 'Trung', việt: 'Việt', hán: 'Hán' };

/**
 * Chữ admin gõ IN HOA TOÀN BỘ → dạng câu thường ("HỌC LÀ NHỚ" → "Học là nhớ") để tiêu đề dễ đọc, bớt "la hét".
 * Giữ nguyên viết tắt (HSK, YCT...), từ có chữ số và các từ trong `keep` (vd. tên thương hiệu).
 * Chuỗi đã có chữ thường nghĩa là admin chủ động chọn cách viết → để nguyên.
 */
export function softCase(text, keep = []) {
  if (!text || /\p{Ll}/u.test(text)) return text;
  const keepSet = new Set([...KEEP_UPPER, ...keep.flatMap((k) => String(k || '').toUpperCase().split(/\s+/))]);
  const out = text.split(/(\s+)/).map((w) => {
    if (/\d/.test(w) || keepSet.has(w.replace(/[^\p{L}\p{N}]/gu, ''))) return w;
    const lower = w.toLocaleLowerCase('vi');
    return PROPER_NOUNS[lower] || lower;
  }).join('');
  return out.replace(/^(\P{L}*)(\p{L})/u, (_, lead, first) => lead + first.toLocaleUpperCase('vi'));
}
