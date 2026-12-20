import { useEffect } from 'react';
import { Link } from 'react-router-dom';

/** Trang 404: báo Google không lập chỉ mục (noindex) và gợi ý trang đúng cho người xem. */
export default function NotFound() {
  useEffect(() => {
    const old = document.title;
    document.title = 'Không tìm thấy trang | HSK 360';
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex';
    document.head.appendChild(meta);
    return () => { document.title = old; meta.remove(); };
  }, []);
  return (
    <div className="site-wrap free-docs" style={{ textAlign: 'center', padding: '60px 16px' }}>
      <div style={{ fontSize: 64, fontWeight: 800, color: '#B91C1C' }}>404</div>
      <h1 className="pub-detail-title">Không tìm thấy trang này</h1>
      <p className="pub-detail-desc">Đường dẫn có thể đã đổi hoặc bị gõ nhầm. Bạn thử các trang dưới đây nhé.</p>
      <div className="free-docs-cta-btns" style={{ justifyContent: 'center', marginTop: 16 }}>
        <Link to="/" className="btn-primary">Về trang chủ</Link>
        <Link to="/courses" className="btn-secondary">Xem khoá học</Link>
        <Link to="/bai-viet" className="btn-secondary">Kho kiến thức</Link>
      </div>
    </div>
  );
}
