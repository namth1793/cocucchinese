import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../api/client';

/**
 * Google Analytics 4: tải khi quản trị đã dán mã (Quản trị → Trang web & liên hệ → mục Google).
 * Web 1 trang (SPA) nên tự gửi "xem trang" mỗi lần đổi đường dẫn. Không đo trang quản trị.
 * Không dùng đoạn script nhúng trực tiếp (bị chính sách bảo mật CSP chặn) - khởi tạo bằng code này.
 */
let loadedId = '';
function load(id) {
  if (loadedId || !/^G-[A-Z0-9]{4,15}$/.test(id)) return false;
  loadedId = id;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() { window.dataLayer.push(arguments); }; // eslint-disable-line prefer-rest-params
  window.gtag('js', new Date());
  window.gtag('config', id, { send_page_view: false });
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  document.head.appendChild(s);
  return true;
}

export default function Analytics() {
  const location = useLocation();
  const ready = useRef(false);
  const lastPath = useRef('');

  const track = () => {
    if (!ready.current || !window.gtag) return;
    const path = window.location.pathname + window.location.search;
    if (path === lastPath.current || window.location.pathname.startsWith('/admin')) return;
    lastPath.current = path;
    window.gtag('event', 'page_view', { page_location: window.location.href, page_path: path, page_title: document.title });
  };

  useEffect(() => {
    api.get('/homepage').then((r) => {
      if (load(r.data?.tracking?.gaId || '')) { ready.current = true; setTimeout(track, 400); }
    }).catch(() => {});
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Chờ một chút để tiêu đề trang mới kịp cập nhật rồi mới gửi.
  useEffect(() => { const t = setTimeout(track, 400); return () => clearTimeout(t); }, [location.pathname, location.search]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}
