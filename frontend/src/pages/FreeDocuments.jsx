import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, GraduationCap, Search } from 'lucide-react';
import { usePublicSite, useReveal } from '../utils/publicSite';
import { LibraryCard } from './Home';
import { BOOK_CATEGORIES, bookGroup } from '../utils/bookCategory';

/**
 * Trang "Tài liệu miễn phí" (/tai-lieu): mọi tài liệu admin tích "Hiện công khai" ở Kho tài liệu.
 * Chỉ có sách: lọc theo 3 loại sách, tìm theo tên. Cuối trang có 1 banner nhỏ dẫn sang trang khoá học.
 */
export default function FreeDocuments() {
  const { library } = usePublicSite();
  const [cat, setCat] = useState('');
  const [q, setQ] = useState('');
  // 3 loại sách cố định (Sách HSK, Sách giao tiếp, Sách cho trẻ em) + loại admin tự gõ thêm (nếu có).
  const books = useMemo(() => (library || []).map((b) => ({ ...b, category: bookGroup(b.category) })), [library]);
  const cats = useMemo(() => [...BOOK_CATEGORIES, ...new Set(books.map((b) => b.category).filter((c) => c && !BOOK_CATEGORIES.includes(c)))], [books]);
  const list = books.filter((b) => (!cat || b.category === cat)
    && (!q || [b.title, b.author, b.description].some((v) => String(v || '').toLowerCase().includes(q.toLowerCase()))));
  // Thẻ tài liệu có hiệu ứng hiện dần (data-reveal): phải bật ở trang này, nếu không thẻ bị ẩn mãi.
  useReveal([library, cat, q]);

  return (
    <div className="site-wrap free-docs">
      <nav className="free-docs-crumb"><Link to="/">Trang chủ</Link> / <span>Tài liệu miễn phí</span></nav>
      <h1 className="pub-detail-title">Tài liệu học tiếng Trung miễn phí</h1>
      <p className="pub-detail-desc">Sách HSK, sách giao tiếp và sách cho trẻ em do trung tâm chọn lọc - đọc thử ngay trên web hoặc tải về miễn phí.</p>

      {(library || []).length > 0 && (
        <div className="free-docs-tools">
          <label className="free-docs-search"><Search size={16} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm tài liệu..." /></label>
          {cats.length > 0 && (
            <div className="free-docs-cats">
              <button type="button" className={`tab-btn ${!cat ? 'active' : ''}`} onClick={() => setCat('')}>Tất cả ({books.length})</button>
              {cats.map((c) => (
                <button key={c} type="button" className={`tab-btn ${cat === c ? 'active' : ''}`} onClick={() => setCat(c)}>
                  {c} ({books.filter((b) => b.category === c).length})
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

      {/* Banner khoá học nhỏ, tách riêng cuối trang (kho tài liệu chỉ có sách). */}
      <Link to="/courses" className="free-docs-course-banner">
        <GraduationCap size={22} />
        <span><b>Muốn học bài bản theo lộ trình?</b> Xem các khoá học HSK, giao tiếp và tiếng Trung trẻ em tại HSK360</span>
        <em>Xem khoá học <ArrowRight size={15} /></em>
      </Link>

    </div>
  );
}
