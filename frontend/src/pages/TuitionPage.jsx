import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { API_BASE, sandboxFor } from './HtmlLesson';

/**
 * Trang học phí công khai (admin gửi đường dẫn cho phụ huynh): hiện nguyên file HTML admin tải lên.
 * Cho phép nút trong file mở trang thanh toán (cả trang hoặc tab mới) khi phụ huynh bấm.
 */
export default function TuitionPage() {
  const { slug } = useParams();
  const src = `${API_BASE}/tuition/public/${encodeURIComponent(slug)}`;

  useEffect(() => {
    const old = document.title;
    document.title = 'Học phí khoá học';
    return () => { document.title = old; };
  }, []);

  return (
    <iframe
      title="Học phí khoá học"
      src={src}
      sandbox={`${sandboxFor(src)} allow-top-navigation-by-user-activation allow-popups-to-escape-sandbox`}
      className="tuition-frame"
    />
  );
}
