import { buildClasses } from '../constants/classSchedule';
import PromoGift from './PromoGift';
import { useEffect, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowUp, ChevronDown, ChevronRight, Clock, Mail, MapPin, Menu, Phone, Search, SquarePen, CalendarCheck, X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { SmartLink, softCase, telHref, usePublicSite } from '../utils/publicSite';
import SocialIcon, { SOCIAL_KEYS } from './SocialIcon';
import { COURSE_CATEGORIES } from '../constants/courseCategories';

function Socials({ contact, className }) {
  const items = SOCIAL_KEYS.filter((s) => contact?.[s.key]);
  if (!items.length) return null;
  return (
    <span className={className}>
      {items.map((s) => (
        <a key={s.key} href={contact[s.key]} target="_blank" rel="noopener noreferrer" aria-label={s.label} title={s.label}>
          <SocialIcon name={s.key} />
        </a>
      ))}
    </span>
  );
}

/**
 * Mọi khoá đang hiện công khai (catalog), chia theo danh mục giống sidebar. Khoá chưa có học phí
 * vẫn hiện kèm nhãn "Sắp mở" và dẫn về /courses vì trang chi tiết chỉ mở cho khoá đang bán.
 */
function courseGroups(courses, grammar) {
  const known = new Set(COURSE_CATEGORIES.map((c) => c.key));
  const toItem = (c) => ({ id: c.id, label: c.name, to: c.forSale ? `/courses/${c.id}` : '/courses', soon: !c.forSale });
  const groups = COURSE_CATEGORIES.map((cat) => {
    const groupOrder = (cat.groups || []).map((g) => g.key);
    const rank = (c) => { const i = groupOrder.indexOf(c.group); return i < 0 ? groupOrder.length : i; };
    const items = (courses || []).filter((c) => c.category === cat.key)
      .map((c, i) => ({ c, i }))
      .sort((a, b) => rank(a.c) - rank(b.c) || a.i - b.i)
      .map(({ c }) => toItem(c));
    return { key: cat.key, label: cat.label, items };
  });
  const others = (courses || []).filter((c) => !known.has(c.category)).map(toItem);
  groups.push({ key: 'other', label: 'Khoá học khác', items: others });
  // Thư mục ngữ pháp có trang riêng, chỉ hiện khi đã có bài.
  groups.push({ key: 'grammar-folders', label: 'Ngữ pháp theo HSK', items: (grammar || []).map((g) => ({ id: g.id, label: g.name, to: `/ngu-phap/${g.slug}` })) });
  return groups.filter((g) => g.items.length);
}

/** Danh sách mục menu - mục nào trang chủ chưa có nội dung (giảng viên, video...) thì ẩn luôn. */
function buildNav(content, catalog, library, posts, rooms) {
  return [
    { label: 'Trang chủ', to: '/' },
    { label: 'Giới thiệu', to: '#gioi-thieu' },
    { label: 'Khoá học', to: '/courses', groups: courseGroups(catalog?.courses, catalog?.grammar) },
    catalog?.grammar?.length ? { label: 'Ngữ pháp', to: '/ngu-phap' } : null,
    { label: 'Gia sư', to: '/gia-su-tieng-trung' },
    content?.teachers?.length ? { label: 'Giảng viên', to: '#giang-vien' } : null,
    content?.testimonials?.length ? { label: 'Cảm nhận học viên', to: '#cam-nhan' } : null,
    content?.videos?.length ? { label: 'Video', to: '#video' } : null,
    content?.news?.length ? { label: 'Tin tức', to: '#tin-tuc' } : null,
    buildClasses(content).length ? { label: 'Lịch khai giảng', to: '/lich-khai-giang' } : null,
    library?.length ? { label: 'Tài liệu miễn phí', to: '/tai-lieu' } : null,
    posts?.length ? { label: 'Kiến thức', to: '/bai-viet' } : null,
    rooms?.length ? { label: 'Lớp học online', to: '/lop-hoc-online' } : null,
    { label: 'Phòng thi ảo', to: '/phong-thi' },
    { label: 'Văn hoá', to: '#van-hoa' },
    { label: 'Điểm danh', to: '/diem-danh' },
    { label: 'Liên hệ', to: '#dang-ky' }
  ].filter(Boolean);
}

/** Link Zalo: ưu tiên link admin nhập, không có thì dựng từ hotline (zalo.me/09xx...). */
function zaloLink(contact) {
  if (contact.zalo) return contact.zalo;
  const digits = String(contact.hotline || '').replace(/\D/g, '').replace(/^84(?=\d{9}$)/, '0');
  return digits.length >= 9 ? `https://zalo.me/${digits}` : '';
}

/** Thanh tiến độ cuộn mảnh màu vàng + nút lên đầu trang. */
function useScrollState() {
  const [state, setState] = useState({ progress: 0, scrolled: false });
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setState({ progress: max > 0 ? Math.min(1, window.scrollY / max) : 0, scrolled: window.scrollY > 600 });
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); cancelAnimationFrame(raf); };
  }, []);
  return state;
}

/**
 * Nút Zalo + gọi điện nổi góc dưới bên trái, rung lắc theo nhịp kèm vòng sóng lan toả.
 * Trang bài học trên điện thoại dùng bản "fc-inline" nằm cuối trang, để không che nút vào bài / chuyển bài.
 * Chưa nhập hotline/Zalo thì cả hai nút dẫn tới form đăng ký tư vấn.
 */
function FloatingContact({ contact, className = '', children }) {
  const zalo = zaloLink(contact);
  const phone = contact.hotline ? telHref(contact.hotline) : '';
  return (
    <div className={`fc ${className}`} role="complementary" aria-label="Liên hệ nhanh">
      {children}
      <SmartLink to={zalo || '#dang-ky'} className="fc-btn fc-zalo" aria-label="Chat Zalo">
        <span className="fc-circle">
          <span className="fc-wave" /><span className="fc-wave w2" />
          <span className="fc-icon fc-zalo-text">Zalo</span>
        </span>
        <span className="fc-label">Chat Zalo</span>
      </SmartLink>
      {phone ? (
        <a href={phone} className="fc-btn fc-phone" aria-label={`Gọi ${contact.hotline}`}>
          <span className="fc-circle">
            <span className="fc-wave" /><span className="fc-wave w2" />
            <span className="fc-icon"><Phone size={22} fill="currentColor" strokeWidth={0} /></span>
          </span>
          <span className="fc-label fc-label-always">{contact.hotline}</span>
        </a>
      ) : (
        <SmartLink to="#dang-ky" className="fc-btn fc-phone" aria-label="Đăng ký gọi lại">
          <span className="fc-circle">
            <span className="fc-wave" /><span className="fc-wave w2" />
            <span className="fc-icon"><Phone size={22} fill="currentColor" strokeWidth={0} /></span>
          </span>
          <span className="fc-label">Yêu cầu gọi lại</span>
        </SmartLink>
      )}
    </div>
  );
}

/** Khung cho các trang công khai (trang chủ, danh sách khoá học, chi tiết, đơn đăng ký) - không cần đăng nhập. */
export default function PublicLayout() {
  const { user } = useAuth();
  const { content, catalog, library, posts, rooms } = usePublicSite();
  const location = useLocation();
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [drawer, setDrawer] = useState(false);
  const isHome = location.pathname === '/';
  const isLesson = location.pathname.startsWith('/lessons/');
  // Trang có dải màu kéo hết chiều ngang (không bó trong khung .pub-main).
  const isWide = isHome || /^\/gia-su-tieng-trung\/?$/.test(location.pathname);
  const isStaff = user && (user.role === 'admin' || user.role === 'teacher');
  const contact = content?.contact || {};
  const brand = content?.why?.brandName || 'HSK 360';
  const nav = buildNav(content, catalog, library, posts, rooms);
  const allCourses = catalog?.courses || [];
  const footerCourses = [...allCourses.filter((c) => c.forSale), ...allCourses.filter((c) => !c.forSale)].slice(0, 6);

  useEffect(() => { setDrawer(false); }, [location.pathname, location.hash]);

  const onSearch = (e) => {
    e.preventDefault();
    const term = q.trim();
    navigate(term ? `/courses?q=${encodeURIComponent(term)}` : '/courses');
  };

  const isActive = (item) => (item.to === '/' ? isHome && !location.hash : location.pathname.startsWith(item.to) && item.to !== '/');
  const { progress, scrolled } = useScrollState();

  // Màu giao diện: admin chọn (đỏ / xanh dương / xanh lá). Thêm ?mau=do, ?mau=xanhduong hoặc ?mau=xanh vào link để xem thử.
  const THEME_CLASS = { do: '', xanhduong: 'theme-blue', xanh: 'theme-green' };
  const FROM_ADMIN = { red: 'do', blue: 'xanhduong', green: 'xanh' };
  const previewTheme = new URLSearchParams(location.search).get('mau');
  if (previewTheme in THEME_CLASS) sessionStorage.setItem('hsk360_mau', previewTheme);
  const themeChoice = sessionStorage.getItem('hsk360_mau') || FROM_ADMIN[content?.theme] || 'do';

  return (
    <div className={`pub-shell site ${THEME_CLASS[themeChoice] || ''}`}>
      <PromoGift promo={content?.promo} />
      <span className="site-progress" style={{ transform: `scaleX(${progress})` }} aria-hidden="true" />
      <div className="site-topbar">
        <div className="site-wrap site-topbar-inner">
          <span className="site-topbar-slogan">{softCase(content?.topbar?.slogan, [brand])}</span>
          <span className="site-topbar-right">
            <Link to="/">Trang chủ</Link>
            <Link to="/courses">Khoá học</Link>
            {user && !isStaff && <Link to="/results">Kết quả bài làm</Link>}
            {user
              ? <Link to={isStaff ? '/admin' : '/'}>{isStaff ? 'Quản trị' : 'Vào học'}</Link>
              : <Link to="/login">Đăng nhập</Link>}
            <Socials contact={contact} className="site-topbar-social" />
          </span>
        </div>
      </div>

      <header className="site-header">
        <div className="site-wrap site-header-inner">
          <Link to="/" className="site-logo" aria-label={brand}><img src="/logo.png" alt={brand} /></Link>
          <form className="site-search" onSubmit={onSearch} role="search">
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm khoá học..." aria-label="Tìm khoá học" />
            <button type="submit" aria-label="Tìm kiếm"><Search size={16} /></button>
          </form>
          <div className="site-header-cta">
            <SmartLink to="#dang-ky" className="site-pill-btn"><CalendarCheck size={16} /> Đăng ký tư vấn</SmartLink>
            {contact.hotline && (
              <a href={telHref(contact.hotline)} className="site-pill-btn site-pill-ghost"><Phone size={15} /> {contact.hotline}</a>
            )}
          </div>
          <button type="button" className="site-burger" aria-label="Mở menu" onClick={() => setDrawer(true)}><Menu size={24} /></button>
        </div>
      </header>

      <nav className="site-nav">
        <div className="site-wrap">
          <ul className="site-menu">
            {nav.map((item) => (
              <li key={item.label} className={item.groups ? 'has-sub' : ''}>
                <SmartLink to={item.to} className={isActive(item) ? 'active' : ''}>
                  {item.label}{item.groups && <ChevronDown size={14} />}
                </SmartLink>
                {item.groups && (
                  <div className="site-submenu site-mega">
                    <div className="site-mega-cols">
                      {item.groups.map((g) => (
                        <div key={g.key} className="site-mega-col">
                          <span className="site-mega-title">{g.label}</span>
                          <ul>
                            {g.items.map((c) => (
                              <li key={c.id}><Link to={c.to}>{c.label}{c.soon && <em className="site-soon">Sắp mở</em>}</Link></li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                    <Link to="/courses" className="site-mega-all">Tất cả khoá học <ChevronRight size={14} /></Link>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </div>
      </nav>

      <div className={`site-drawer ${drawer ? 'open' : ''}`} aria-hidden={!drawer}>
        <button type="button" className="site-drawer-backdrop" aria-label="Đóng menu" onClick={() => setDrawer(false)} tabIndex={-1} />
        <div className="site-drawer-panel">
          <div className="site-drawer-head">
            <img src="/logo.png" alt={brand} />
            <button type="button" aria-label="Đóng menu" onClick={() => setDrawer(false)}><X size={22} /></button>
          </div>
          <form className="site-search" onSubmit={onSearch} role="search">
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm khoá học..." aria-label="Tìm khoá học" />
            <button type="submit" aria-label="Tìm kiếm"><Search size={16} /></button>
          </form>
          <ul>
            {nav.map((item) => (
              <li key={item.label}>
                <SmartLink to={item.to} onClick={() => setDrawer(false)}>{item.label}</SmartLink>
                {item.groups && item.groups.map((g) => (
                  <div key={g.key} className="site-drawer-group">
                    <span className="site-mega-title">{g.label}</span>
                    <ul>
                      {g.items.map((c) => (
                        <li key={c.id}>
                          <Link to={c.to} onClick={() => setDrawer(false)}>{c.label}{c.soon && <em className="site-soon">Sắp mở</em>}</Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </li>
            ))}
            {user && !isStaff && <li><Link to="/results">Kết quả bài làm</Link></li>}
            <li>
              {user
                ? <Link to={isStaff ? '/admin' : '/'}>{isStaff ? 'Quản trị' : 'Vào học'}</Link>
                : <Link to="/login">Đăng nhập</Link>}
            </li>
          </ul>
        </div>
      </div>

      <main className={isWide ? 'pub-main-home' : `pub-main${/^\/(bai-viet|lop-hoc-online)/.test(location.pathname) ? ' kb-bg' : ''}`}>
        <Outlet />
        {isLesson && <FloatingContact contact={contact} className="fc-inline" />}
      </main>

      <footer className="site-footer">
        <span className="cn-fret" aria-hidden="true" />
        <span className="site-footer-hanzi" aria-hidden="true">学无止境</span>
        <div className="site-wrap site-footer-grid">
          <div className="site-footer-brand">
            <img src="/logo.png" alt={brand} className="site-footer-logo" />
            {content?.footer?.about && <p>{content.footer.about}</p>}
            <Socials contact={contact} className="site-footer-social" />
          </div>
          <div>
            <h4>Khóa học</h4>
            <ul className="site-footer-links">
              {footerCourses.map((c) => (
                <li key={c.id}><Link to={c.forSale ? `/courses/${c.id}` : '/courses'}><ChevronRight size={13} />{c.name}</Link></li>
              ))}
              {footerCourses.length === 0 && <li><Link to="/courses"><ChevronRight size={13} />Tất cả khoá học</Link></li>}
            </ul>
          </div>
          <div>
            <h4>Liên kết nhanh</h4>
            <ul className="site-footer-links">
              <li><Link to="/"><ChevronRight size={13} />Trang chủ</Link></li>
              <li><SmartLink to="#gioi-thieu"><ChevronRight size={13} />Giới thiệu</SmartLink></li>
              <li><Link to="/courses"><ChevronRight size={13} />Khoá học</Link></li>
              <li><Link to="/gia-su-tieng-trung"><ChevronRight size={13} />Gia sư tiếng Trung</Link></li>
              {content?.teachers?.length > 0 && <li><SmartLink to="#giang-vien"><ChevronRight size={13} />Đội ngũ giảng viên</SmartLink></li>}
              {content?.news?.length > 0 && <li><SmartLink to="#tin-tuc"><ChevronRight size={13} />Tin tức</SmartLink></li>}
              <li><SmartLink to="#dang-ky"><ChevronRight size={13} />Đăng ký tư vấn</SmartLink></li>
            </ul>
          </div>
          <div>
            <h4>Liên hệ</h4>
            <ul className="site-footer-contact">
              {contact.address && <li><MapPin size={17} /><span>{contact.address}</span></li>}
              {contact.hotline && <li><Phone size={17} /><a href={telHref(contact.hotline)}>{contact.hotline}</a></li>}
              {contact.email && <li><Mail size={17} /><a href={`mailto:${contact.email}`}>{contact.email}</a></li>}
              {contact.hours && <li><Clock size={17} /><span>{contact.hours}</span></li>}
              {!contact.address && !contact.hotline && !contact.email && (
                <li><SquarePen size={17} /><SmartLink to="#dang-ky">Để lại thông tin để được tư vấn</SmartLink></li>
              )}
            </ul>
          </div>
        </div>
        <div className="site-wrap site-footer-bottom">
          <span>© {new Date().getFullYear()} {brand}. All rights reserved.</span>
          <span className="site-footer-bottom-links">
            <Link to="/chinh-sach-bao-mat">Chính sách bảo mật</Link>
            <Link to="/dieu-khoan-su-dung">Điều khoản sử dụng</Link>
            <Link to="/login">Đăng nhập</Link>
          </span>
        </div>
      </footer>

      <FloatingContact contact={contact} className={isLesson ? 'fc-not-phone' : ''}>
        <button
          type="button" className={`site-totop ${scrolled ? 'show' : ''}`} aria-label="Lên đầu trang"
          tabIndex={scrolled ? 0 : -1} onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        >
          <ArrowUp size={20} />
        </button>
      </FloatingContact>
    </div>
  );
}
