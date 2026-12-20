import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import api from '../api/client';

/** Trang chính sách: /chinh-sach-bao-mat, /dieu-khoan-su-dung (nội dung sửa ở Quản trị → Chính sách & điều khoản). */
export default function SitePage() {
  const { pathname } = useLocation();
  const slug = pathname.replace(/^\/+|\/+$/g, '');
  const [page, setPage] = useState(null);
  const [missing, setMissing] = useState(false);
  useEffect(() => {
    setPage(null); setMissing(false);
    api.get(`/site-pages/by-slug/${slug}`).then((r) => { setPage(r.data); document.title = `${r.data.title} | HSK 360`; }).catch(() => setMissing(true));
  }, [slug]);
  return (
    <div className="site-wrap free-docs kb">
      <nav className="free-docs-crumb"><Link to="/">Trang chủ</Link> / <span>{page?.title || '...'}</span></nav>
      {missing && <p className="empty-state">Không tìm thấy trang.</p>}
      {!page && !missing && <p className="empty-state">Đang tải...</p>}
      {page && (
        <article className="policy-page">
          <h1 className="pub-detail-title">{page.title}</h1>
          {page.updatedAt && <p className="post-meta">Cập nhật ngày {new Date(page.updatedAt).toLocaleDateString('vi-VN')}</p>}
          <div className="post-content" dangerouslySetInnerHTML={{ __html: page.html }} />
        </article>
      )}
    </div>
  );
}
