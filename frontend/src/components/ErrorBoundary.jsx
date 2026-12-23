import { Component } from 'react';

// Mỗi trình duyệt báo một kiểu khi không tải được file mã nguồn của trang (Chrome, Firefox, Safari, Vite CSS).
const CHUNK_ERROR = /dynamically imported module|importing a module script failed|not a valid javascript mime type|unable to preload css/i;
const RELOADED_KEY = 'hsk360_chunk_reload';
const RELOAD_GAP_MS = 60 * 1000;

/** true = đang tự tải lại. Tối đa 1 lần/phút để mất mạng hay file hỏng thật không thành vòng lặp tải lại. */
function reloadOnce() {
  try {
    if (Date.now() - Number(sessionStorage.getItem(RELOADED_KEY) || 0) < RELOAD_GAP_MS) return false;
    sessionStorage.setItem(RELOADED_KEY, String(Date.now()));
  } catch (e) { return false; }
  window.location.reload();
  return true;
}

/**
 * Chặn trang trắng. Tab mở từ trước khi web cập nhật sẽ gọi file của bản cũ (đã bị thay) khi chuyển trang:
 * tự tải lại 1 lần để lấy bản mới, địa chỉ trang giữ nguyên. Lỗi khác thì báo và cho bấm tải lại.
 */
export default class ErrorBoundary extends Component {
  state = { failed: false, reloading: false };

  static getDerivedStateFromError() { return { failed: true }; }

  componentDidCatch(error) {
    if (CHUNK_ERROR.test(error?.message || '') && reloadOnce()) this.setState({ reloading: true });
  }

  render() {
    if (!this.state.failed) return this.props.children;
    if (this.state.reloading) return <div className="page-loading" aria-busy="true">Đang tải bản mới…</div>;
    return (
      <div className="page-loading" role="alert">
        <div style={{ textAlign: 'center', padding: 24 }}>
          <p style={{ margin: '0 0 16px' }}>Trang chưa tải được. Bạn kiểm tra mạng rồi bấm tải lại nhé.</p>
          <button type="button" className="btn-primary" onClick={() => window.location.reload()}>Tải lại trang</button>
        </div>
      </div>
    );
  }
}
