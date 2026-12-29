import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/** Các trang có nội dung học. Trang mua khoá, đơn hàng, học phí, đăng nhập vẫn chép được (số tài khoản, mã đơn...). */
const PROTECTED = /^\/(lessons|levels|tests|exam|results|review|phong-thi|ngu-phap|lop-hoc-online|bai-viet|tai-lieu)(\/|$)/;
const FIELD = 'input,textarea,select,[contenteditable]:not([contenteditable="false"])';

const inField = (e) => !!(e.target?.nodeType === 3 ? e.target.parentElement : e.target)?.closest?.(FIELD);
const block = (e) => { if (!inField(e)) e.preventDefault(); };
// Kéo ảnh ra ngoài để lưu; các thẻ kéo thả của bài tập vẫn kéo được.
const blockDrag = (e) => { if (!inField(e) && !e.target?.closest?.('[draggable="true"]')) e.preventDefault(); };
const blockKeys = (e) => {
  const key = (e.key || '').toLowerCase();
  if (!(e.ctrlKey || e.metaKey)) return;
  if (['s', 'u', 'p'].includes(key) || (['a', 'c', 'x'].includes(key) && !inField(e))) e.preventDefault();
};
const EVENTS = [['contextmenu', block], ['copy', block], ['cut', block], ['selectstart', block], ['dragstart', blockDrag], ['keydown', blockKeys]];

/** Gắn bộ chặn chép vào 1 document; trả về hàm gỡ. */
export function guardDocument(doc) {
  EVENTS.forEach(([name, fn]) => doc.addEventListener(name, fn));
  return () => EVENTS.forEach(([name, fn]) => doc.removeEventListener(name, fn));
}

/**
 * Chặn chọn, chép, chuột phải, lưu, in ở các trang có nội dung học (kiểu dáng: html.no-copy trong global.css).
 * Quản trị chính vẫn chép được để đăng bài. Nội dung trong khung bài học do máy chủ chặn (copyGuard.client.js).
 */
export default function CopyGuard() {
  const { pathname } = useLocation();
  const { user } = useAuth();
  const on = PROTECTED.test(pathname) && user?.role !== 'admin';
  useEffect(() => {
    if (!on) return undefined;
    document.documentElement.classList.add('no-copy');
    const off = guardDocument(document);
    return () => { document.documentElement.classList.remove('no-copy'); off(); };
  }, [on]);
  return null;
}
