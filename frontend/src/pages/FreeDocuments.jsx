import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Gift, MessageCircle, Search } from 'lucide-react';
import { usePublicSite, useReveal } from '../utils/publicSite';
import { LibraryCard } from './Home';
import { contactHref } from '../components/SiteBlocks';
import { BOOK_CATEGORIES } from '../utils/bookCategory';

/**
 * Trang "Tài liệu miễn phí" (/tai-lieu): mọi tài liệu admin tích "Hiện công khai" ở Kho tài liệu.
 * Lọc theo nhóm (ô "Phân loại" khi tải tài liệu lên), tìm theo tên. Cuối trang mời học thử / đăng ký.
 */
export default function FreeDocuments() {
  const { content, library } = usePublicSite();
  const [cat, setCat] = useState('');
  const [q, setQ] = useState('');
  // Danh mục xếp theo thứ tự khoá học (HSK 1-6, HSKK, YCT, Sách giao tiếp), danh mục khác xếp sau.
  const cats = useMemo(() => {
    const rank = (c) => { const i = BOOK_CATEGORIES.indexOf(c); return i < 0 ? 999 : i; };
    return [...new Set((library || []).map((b) => b.category).filter(Boolean))].sort((a, b) => rank(a) - rank(b) || a.localeCompare(b, 'vi'));
  }, [library]);
  const list = (library || []).filter((b) => (!cat || b.category === cat)
    && (!q || [b.title, b.author, b.description].some((v) => String(v || '').toLowerCase().includes(q.toLowerCase()))));
  const href = contactHref(content?.contact);
  // Thẻ tài liệu có hiệu ứng hiện dần (data-reveal): phải bật ở trang này, nếu không thẻ bị ẩn mãi.
  useReveal([library, cat, q]);

  return (
    <div className="site-wrap free-docs">
      <nav className="free-docs-crumb"><Link to="/">Trang chủ</Link> / <span>Tài liệu miễn phí</span></nav>
      <h1 className="pub-detail-title">Tài liệu học tiếng Trung miễn phí</h1>
      <p className="pub-detail-desc">Giáo trình, sách bài tập, đề ôn thi HSK / YCT do trung tâm chọn lọc - tải về miễn phí, không cần đăng ký.</p>

      {(library || []).length > 0 && (
        <div className="free-docs-tools">
          <label className="free-docs-search"><Search size={16} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm tài liệu..." /></label>
          {cats.length > 0 && (
            <div className="free-docs-cats">
              <button type="button" className={`tab-btn ${!cat ? 'active' : ''}`} onClick={() => setCat('')}>Tất cả ({library.length})</button>
              {cats.map((c) => (
                <button key={c} type="button" className={`tab-btn ${cat === c ? 'active' : ''}`} onClick={() => setCat(c)}>
                  {c} ({library.filter((b) => b.category === c).length})
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {!library?.length && <p className="empty-state">Tài liệu đang được cập nhật, bạn quay lại sau nhé.</p>}
      {library?.length > 0 && !list.length && <p className="empty-state">Không tìm thấy tài liệu phù hợp.</p>}
      <div className="hp-library-grid free-docs-grid">
        {list.map((b, i) => <LibraryCard key={b.id} book={b} index={i} />)}
      </div>

      <section className="free-docs-cta card">
        <Gift size={28} />
        <div>
          <b>Muốn học có người hướng dẫn, có chấm điểm?</b>
          <p>Học thử miễn phí 6 bài đầu các khoá HSK (5 bài đầu các khoá khác) - không cần đăng ký.</p>
        </div>
        <div className="free-docs-cta-btns">
          <Link to="/courses" className="btn-primary">Học thử miễn phí</Link>
          <a href={href} className="btn-secondary" target={href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer"><MessageCircle size={15} /> Nhận tư vấn</a>
        </div>
      </section>
    </div>
  );
}
