/** Hướng dẫn liên hệ Zalo admin để được mở khoá tài liệu (dùng ở trang đăng nhập / đăng ký). */
export const ADMIN_ZALO = '0971782882';
export const ADMIN_ZALO_LINK = `https://zalo.me/${ADMIN_ZALO}`;

export default function ZaloAdminNote({ children }) {
  return (
    <p className="auth-zalo-note">
      {children || 'Không có email? Đăng ký bằng số điện thoại rồi nhắn'}{' '}
      <a href={ADMIN_ZALO_LINK} target="_blank" rel="noopener noreferrer"><b>Zalo admin {ADMIN_ZALO}</b></a>{' '}
      để được mở khoá tài liệu.
    </p>
  );
}
