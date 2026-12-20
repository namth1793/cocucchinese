import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CalendarDays, Folder, Gift, Link2, MessageCircle, UserRound } from 'lucide-react';
import api from '../api/client';
import { assetUrl } from '../utils/assetUrl';
import { usePublicSite } from '../utils/publicSite';
import { contactHref } from '../components/SiteBlocks';
import SocialIcon from '../components/SocialIcon';

const fmtDate = (d) => (d ? new Date(d).toLocaleDateString('vi-VN') : '');

function PostCard({ p }) {
  return (
    <Link to={`/bai-viet/${p.slug}`} className="post-card">
      <div className="post-card-img">
        {p.coverUrl ? <img src={assetUrl(p.coverUrl)} alt={p.coverAlt || p.title} loading="lazy" /> : <span>文</span>}
      </div>
      <div className="post-card-body">
        {p.category && <span className="post-card-cat">{p.category}</span>}
        <h3>{p.title}</h3>
        {p.description && <p>{p.description}</p>}
        <small>{fmtDate(p.publishedAt)}</small>
      </div>
    </Link>
  );
}

/** Ô chuyên mục có ảnh banner (giống "Tài liệu HSK 3.0", "Ôn thi HSKK"...). */
function CategoryTile({ c }) {
  return (
    <Link to={`/bai-viet/chuyen-muc/${c.slug}`} className="post-cat-tile">
      {c.imageUrl ? <img src={assetUrl(c.imageUrl)} alt={c.name} loading="lazy" /> : null}
      <b>{c.name}</b>
      <small>{c.count} bài</small>
    </Link>
  );
}

/** Danh sách đánh số kiểu "Tài liệu học cơ bản": biểu tượng thư mục + Bài 1, Bài 2... */
function NumberedList({ items, currentId }) {
  return (
    <ol className="post-numbered">
      {items.map((p, i) => (
        <li key={p.id} className={p.id === currentId ? 'is-current' : ''}>
          <Folder size={22} className="post-numbered-icon" />
          {p.id === currentId
            ? <span>{/^bài\s*\d+/i.test(p.title) ? p.title : `Bài ${i + 1}: ${p.title}`}</span>
            : <Link to={`/bai-viet/${p.slug}`}>{/^bài\s*\d+/i.test(p.title) ? p.title : `Bài ${i + 1}: ${p.title}`}</Link>}
        </li>
      ))}
    </ol>
  );
}

/** Danh sách ảnh nhỏ + tiêu đề (kiểu "Kiến thức mở rộng"). */
function ThumbList({ items }) {
  return (
    <ul className="post-thumbs">
      {items.map((p) => (
        <li key={p.id}>
          <Link to={`/bai-viet/${p.slug}`}>
            <span className="post-thumbs-img">{p.coverUrl ? <img src={assetUrl(p.coverUrl)} alt={p.coverAlt || p.title} loading="lazy" /> : <span>文</span>}</span>
            <b>{p.title}</b>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** /bai-viet - Kho kiến thức: ô chuyên mục (có ảnh) + bài viết mới nhất. */
export function PostsList() {
  const [data, setData] = useState(null);
  const [cats, setCats] = useState([]);
  useEffect(() => {
    document.title = 'Kiến thức học tiếng Trung, kinh nghiệm thi HSK | HSK 360';
    api.get('/posts').then((r) => setData(r.data)).catch(() => setData({ items: [] }));
    api.get('/posts/categories').then((r) => setCats(r.data)).catch(() => {});
  }, []);
  const items = data?.items || [];
  return (
    <div className="site-wrap free-docs kb">
      <nav className="free-docs-crumb"><Link to="/">Trang chủ</Link> / <span>Kiến thức</span></nav>
      <h1 className="pub-detail-title">Kho kiến thức tiếng Trung</h1>
      <p className="pub-detail-desc">Từ vựng, ngữ pháp, kinh nghiệm tự học và luyện thi HSK, YCT, HSKK do giáo viên HSK 360 biên soạn.</p>
      {cats.length > 0 && (
        <section style={{ margin: '18px 0 26px' }}>
          <h2 className="post-block-title">Chuyên mục</h2>
          <div className="post-cat-grid">{cats.map((c) => <CategoryTile key={c.slug} c={c} />)}</div>
        </section>
      )}
      {!data && <p className="empty-state">Đang tải...</p>}
      {data && !items.length && <p className="empty-state">Bài viết đang được cập nhật, bạn quay lại sau nhé.</p>}
      {items.length > 0 && <h2 className="post-block-title">Bài viết mới nhất</h2>}
      <div className="post-grid">{items.slice(0, 12).map((p) => <PostCard key={p.id} p={p} />)}</div>
    </div>
  );
}

/** /bai-viet/chuyen-muc/:slug - trang 1 chuyên mục: dạng thẻ (ảnh + tóm tắt) hoặc danh sách đánh số. */
export function CategoryPage() {
  const { slug } = useParams();
  const [cat, setCat] = useState(null);
  const [missing, setMissing] = useState(false);
  useEffect(() => {
    setCat(null); setMissing(false);
    api.get(`/posts/categories/${encodeURIComponent(slug)}`).then((r) => {
      setCat(r.data);
      document.title = `${r.data.name} - Kiến thức tiếng Trung | HSK 360`;
    }).catch(() => setMissing(true));
  }, [slug]);
  if (missing) return <div className="site-wrap free-docs kb"><p className="empty-state">Không tìm thấy chuyên mục. <Link to="/bai-viet">Xem tất cả bài viết</Link></p></div>;
  if (!cat) return <div className="site-wrap free-docs kb"><p className="empty-state">Đang tải...</p></div>;
  return (
    <div className="site-wrap free-docs kb">
      <nav className="free-docs-crumb"><Link to="/">Trang chủ</Link> / <Link to="/bai-viet">Kiến thức</Link> / <span>{cat.name}</span></nav>
      <h1 className="post-cat-h1">{cat.name}</h1>
      {cat.description && <p className="pub-detail-desc" style={{ textAlign: 'center' }}>{cat.description}</p>}
      {cat.numbered
        ? <div className="post-numbered-box"><NumberedList items={cat.items} /></div>
        : <div className="post-cat-cards">{cat.items.map((p) => <PostCard key={p.id} p={p} />)}</div>}
    </div>
  );
}

/** Gắn id cho tiêu đề trong bài để làm mục lục. */
function withToc(html) {
  if (typeof window === 'undefined') return { html, toc: [] };
  const doc = new DOMParser().parseFromString(`<div>${html || ''}</div>`, 'text/html');
  const toc = [];
  doc.body.firstChild.querySelectorAll('h2, h3').forEach((h, i) => {
    const id = `muc-${i + 1}`;
    h.id = id;
    toc.push({ id, text: h.textContent, level: h.tagName });
  });
  return { html: doc.body.firstChild.innerHTML, toc };
}

/** /bai-viet/:slug - đọc 1 bài: mục lục, nội dung, mời học thử, chia sẻ, bài liên quan. */
export function PostDetail() {
  const { slug } = useParams();
  const { content } = usePublicSite();
  const [post, setPost] = useState(null);
  const [missing, setMissing] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setPost(null); setMissing(false);
    api.get(`/posts/by-slug/${encodeURIComponent(slug)}`).then((r) => {
      setPost(r.data);
      document.title = `${r.data.seoTitle || r.data.title} | HSK 360`;
      window.scrollTo(0, 0);
    }).catch(() => setMissing(true));
  }, [slug]);

  const body = useMemo(() => withToc(post?.content), [post]);
  const url = typeof window !== 'undefined' ? window.location.href : '';
  const href = contactHref(content?.contact);

  if (missing) return <div className="site-wrap free-docs kb"><p className="empty-state">Không tìm thấy bài viết. <Link to="/bai-viet">Xem các bài khác</Link></p></div>;
  if (!post) return <div className="site-wrap free-docs kb"><p className="empty-state">Đang tải...</p></div>;

  return (
    <div className="site-wrap free-docs post-page post-layout kb">
      <div className="post-main">
      <nav className="free-docs-crumb">
        <Link to="/">Trang chủ</Link> / <Link to="/bai-viet">Kiến thức</Link>
        {post.categoryInfo && <> / <Link to={`/bai-viet/chuyen-muc/${post.categoryInfo.slug}`}>{post.categoryInfo.name}</Link></>}
      </nav>
      <article>
        <h1 className="post-h1">{post.title}</h1>
        <div className="post-meta">
          {post.author && <span><UserRound size={14} /> {post.author}</span>}
          {post.publishedAt && <span><CalendarDays size={14} /> {fmtDate(post.publishedAt)}</span>}
          {post.updatedAt && fmtDate(post.updatedAt) !== fmtDate(post.publishedAt) && <span>Cập nhật {fmtDate(post.updatedAt)}</span>}
        </div>
        {post.coverUrl && <img className="post-cover" src={assetUrl(post.coverUrl)} alt={post.coverAlt || post.title} />}
        {body.toc.length >= 3 && (
          <details className="post-toc" open>
            <summary>Mục lục bài viết</summary>
            <ol>{body.toc.map((t) => <li key={t.id} className={t.level === 'H3' ? 'is-sub' : ''}><a href={`#${t.id}`}>{t.text}</a></li>)}</ol>
          </details>
        )}
        <div className="post-content" dangerouslySetInnerHTML={{ __html: body.html }} />
        {post.related?.length > 0 && (
          <aside className="post-more">
            <div className="post-more-title">XEM THÊM</div>
            <ul>{post.related.map((p) => <li key={p.id}><Link to={`/bai-viet/${p.slug}`}>{p.title}</Link></li>)}</ul>
          </aside>
        )}
      </article>

      <div className="post-share">
        <span>Chia sẻ bài viết:</span>
        <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`} target="_blank" rel="noopener noreferrer" aria-label="Chia sẻ Facebook"><SocialIcon name="facebook" size={20} /></a>
        <button type="button" onClick={() => { navigator.clipboard?.writeText(url); setCopied(true); }}><Link2 size={16} /> {copied ? 'Đã chép link' : 'Chép link (gửi Zalo)'}</button>
      </div>

      <section className="free-docs-cta card">
        <Gift size={28} />
        <div>
          <b>Học tiếng Trung bài bản cùng HSK 360</b>
          <p>Học thử miễn phí 6 bài đầu các khoá HSK - có bài tập chấm điểm, học trên điện thoại.</p>
        </div>
        <div className="free-docs-cta-btns">
          <Link to="/courses" className="btn-primary">Học thử miễn phí</Link>
          <a href={href} className="btn-secondary" target={href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer"><MessageCircle size={15} /> Nhận tư vấn</a>
        </div>
      </section>

      </div>

      <aside className="post-aside">
        {post.series?.length > 1 && (
          <section className="post-aside-box">
            <h2 className="post-aside-title">{post.categoryInfo?.name || 'Cùng chuyên mục'}</h2>
            {post.categoryInfo?.numbered
              ? <NumberedList items={post.series} currentId={post.id} />
              : <ThumbList items={post.series.filter((p) => p.id !== post.id).slice(0, 8)} />}
            {post.categoryInfo && <Link to={`/bai-viet/chuyen-muc/${post.categoryInfo.slug}`} className="post-aside-all">Xem cả chuyên mục →</Link>}
          </section>
        )}
        {post.latest?.length > 0 && (
          <section className="post-aside-box">
            <h2 className="post-aside-title">Kiến thức mở rộng</h2>
            <ThumbList items={post.latest} />
          </section>
        )}
      </aside>
    </div>
  );
}

export { PostCard };
