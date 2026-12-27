import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../api/client';

/**
 * Giữ tiêu đề tab trình duyệt đúng khi chuyển trang trong app (SPA).
 * Lần tải đầu, tiêu đề bài/khoá đã do Netlify Edge Function (netlify/edge-functions/og-meta.js)
 * chèn sẵn vào HTML; component này chỉ cập nhật khi học viên bấm sang trang khác.
 */
const DEFAULT_TITLE = 'HSK 360 — Học Tiếng Trung HSK · YCT';
// Trang tự đặt tiêu đề riêng (vd. TuitionPage) - không ghi đè.
const SELF_TITLED = [/^\/(chinh-sach-bao-mat|dieu-khoan-su-dung)$/, /^\/hoc-phi\//, /^\/ngu-phap(\/|$)/, /^\/bai-viet\/.+/, /^\/lop-hoc-online\/.+/, /^\/gia-su-tieng-trung\/.+/];
const FIXED = {
  '/courses': 'Khoá học tiếng Trung HSK, YCT, giao tiếp online | HSK 360',
  '/tai-lieu': 'Tài liệu học tiếng Trung miễn phí: giáo trình, đề thi HSK | HSK 360',
  '/gia-su-tieng-trung': 'Gia sư tiếng Trung tại Hà Nội và online 1 kèm 1 | HSK 360',
  '/lich-khai-giang': 'Lịch khai giảng các lớp tiếng Trung | HSK 360',
  '/bai-viet': 'Kiến thức học tiếng Trung, kinh nghiệm thi HSK | HSK 360',
  '/lop-hoc-online': 'Phòng học tiếng Trung online qua Google Meet | HSK 360'
};
const cache = new Map();

async function titleFor(pathname) {
  if (FIXED[pathname.replace(/\/+$/, '')]) return FIXED[pathname.replace(/\/+$/, '')];
  let m = pathname.match(/^\/lessons\/([^/]+)(?:\/html\/([^/]+))?/);
  if (m) {
    const key = `l:${m[1]}:${m[2] || ''}`;
    if (!cache.has(key)) {
      cache.set(key, api.get(`/lessons/${encodeURIComponent(m[1])}/meta`, { params: m[2] ? { page: m[2] } : {} })
        .then(({ data }) => `${data.title} | ${data.courseName ? data.courseName + ' – ' : ''}HSK 360`)
        .catch(() => DEFAULT_TITLE));
    }
    return cache.get(key);
  }
  m = pathname.match(/^\/(?:courses|levels)\/([^/]+)\/?$/);
  if (m) {
    const key = 'c:' + m[1];
    if (!cache.has(key)) {
      cache.set(key, api.get(`/courses/${encodeURIComponent(m[1])}`)
        .then(({ data }) => data.seoTitle || `Khoá học ${data.name} online | HSK 360`)
        .catch(() => DEFAULT_TITLE));
    }
    return cache.get(key);
  }
  m = pathname.match(/^\/phong-thi\/([0-9a-f-]{36})\/?$/i);
  if (m) {
    const key = 'e:' + m[1];
    if (!cache.has(key)) {
      cache.set(key, api.get(`/mock-exams/${m[1]}`)
        .then(({ data }) => `${data.title} – Phòng thi ảo ${data.hskLabel || (data.room === 'hskk' ? 'HSKK' : 'HSK')} | HSK 360`)
        .catch(() => DEFAULT_TITLE));
    }
    return cache.get(key);
  }
  m = pathname.match(/^\/tests\/([^/]+)\/?$/);
  if (m) {
    const key = 't:' + m[1];
    if (!cache.has(key)) {
      cache.set(key, api.get(`/course-tests/${encodeURIComponent(m[1])}/meta`)
        .then(({ data }) => `${data.title.replace(/_+/g, ' ').trim()}${data.courseName ? ` (${data.courseName})` : ''} | HSK 360`)
        .catch(() => DEFAULT_TITLE));
    }
    return cache.get(key);
  }
  return DEFAULT_TITLE;
}

export default function TitleSync() {
  const { pathname } = useLocation();
  useEffect(() => {
    if (SELF_TITLED.some((re) => re.test(pathname))) return undefined;
    let alive = true;
    titleFor(pathname).then((t) => { if (alive) document.title = t; });
    return () => { alive = false; };
  }, [pathname]);
  return null;
}
