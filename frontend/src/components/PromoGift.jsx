import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Gift, X } from 'lucide-react';
import { assetUrl } from '../utils/assetUrl';
import HOME_DEFAULTS from '../constants/homeDefaults.json';

/**
 * Hộp quà ưu đãi (admin sửa ở Trang chủ -> "Hộp quà ưu đãi").
 * - Khách bấm "Đọc online" / "Tải về" một tài liệu: bảng ưu đãi hiện trước, có nút X.
 *   Tắt đi (hoặc bấm "Xem tài liệu") thì tài liệu mở ra như bình thường.
 * - Mở 1 bài viết kiến thức: bảng hiện 1 lần mỗi lần vào bài.
 * - Nút hộp quà nổi ở góc trái các trang tài liệu / bài viết để mở lại bất cứ lúc nào.
 */
let opener = null;

/** Gọi khi khách mở tài liệu. Trả về true nếu đã hiện bảng ưu đãi (tài liệu sẽ mở sau khi tắt). */
export function showPromoBefore(href) {
  return opener ? opener(href) : false;
}

const imgSrc = (url) => (url && url.startsWith('/promo/') ? url : assetUrl(url));
const DOC_PAGES = /^\/(tai-lieu|bai-viet)(\/|$)/;

export default function PromoGift({ promo }) {
  const p = promo || HOME_DEFAULTS.promo;
  const images = (p?.images || []).map((x) => x.url).filter(Boolean);
  const on = p?.enabled === 'yes' && images.length > 0;
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [slide, setSlide] = useState(0);
  const pending = useRef('');

  useEffect(() => {
    opener = on ? (href) => { pending.current = href || ''; setSlide(0); setOpen(true); return true; } : null;
    return () => { opener = null; };
  }, [on]);

  // Vào một bài viết kiến thức: hiện bảng ưu đãi (đợi 1,2 giây cho khách thấy nội dung trước).
  useEffect(() => {
    if (!on || !/^\/bai-viet\/(?!chuyen-muc)[^/]+$/.test(pathname)) return undefined;
    const t = setTimeout(() => { pending.current = ''; setSlide(0); setOpen(true); }, 1200);
    return () => clearTimeout(t);
  }, [on, pathname]);

  // Ảnh banner tự đổi mỗi 3 giây.
  useEffect(() => {
    if (!open || images.length < 2) return undefined;
    const t = setInterval(() => setSlide((s) => (s + 1) % images.length), 3000);
    return () => clearInterval(t);
  }, [open, images.length]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // Tắt bảng -> mở tiếp tài liệu khách vừa bấm (đang trong cú bấm của khách nên trình duyệt không chặn tab mới).
  const close = () => {
    setOpen(false);
    const href = pending.current;
    pending.current = '';
    if (href) window.open(href, '_blank', 'noopener');
  };
  const register = () => {
    setOpen(false);
    pending.current = '';
    const link = p.link || '/#khoa-hoc';
    if (/^https?:/i.test(link)) window.open(link, '_blank', 'noopener');
    else navigate(link);
  };

  if (!on) return null;
  return (
    <>
      {DOC_PAGES.test(pathname) && !open && (
        <button type="button" className="promo-fab" onClick={() => { pending.current = ''; setOpen(true); }} aria-label="Xem ưu đãi học phí">
          <Gift size={26} />
          {p.badge && <span className="promo-fab-badge">{p.badge}</span>}
        </button>
      )}
      {open && (
        <div className="promo-modal" role="dialog" aria-modal="true" aria-label="Ưu đãi học phí" onClick={close}>
          <div className="promo-box" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="promo-x" onClick={close} aria-label="Tắt ưu đãi"><X size={22} /></button>
            <button type="button" className="promo-slides" onClick={register} aria-label={p.buttonLabel || 'Đăng ký ngay'}>
              {images.map((src, i) => <img key={src} src={imgSrc(src)} alt="" className={i === slide ? 'is-on' : ''} />)}
            </button>
            {images.length > 1 && (
              <div className="promo-dots">
                {images.map((src, i) => <button key={src} type="button" className={i === slide ? 'is-on' : ''} onClick={() => setSlide(i)} aria-label={`Ảnh ${i + 1}`} />)}
              </div>
            )}
            <div className="promo-actions">
              <button type="button" className="hp-btn hp-btn-solid" onClick={register}>{p.buttonLabel || 'Đăng ký ngay'}</button>
              <button type="button" className="promo-skip" onClick={close}>{pending.current ? 'Bỏ qua, xem tài liệu →' : 'Để sau'}</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
