import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, KeyRound } from 'lucide-react';
import api from '../api/client';
import Logo from '../components/Logo';
import AuthSidePanel from '../components/AuthSidePanel';

/** Trang mở từ link trong email "Quên mật khẩu": /dat-lai-mat-khau?token=... */
export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (password !== confirm) { setError('Mật khẩu nhập lại không khớp'); return; }
    setLoading(true);
    try {
      await api.post('/auth/reset-password', { token, password });
      setDone(true);
    } catch (err) {
      setError(err?.response?.data?.error || 'Không đặt lại được mật khẩu, vui lòng thử lại');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <AuthSidePanel />
        <div className="auth-panel-form">
          <div className="auth-panel-form-logo"><Logo size="sm" /></div>
          <div className="auth-panel-form-inner">
            <h1 className="auth-title">Tạo mật khẩu mới 🔑</h1>
            <p className="auth-sub">Nhập mật khẩu mới cho tài khoản HSK 360 của bạn.</p>
            {done ? (
              <div className="auth-pending-note">
                <CheckCircle2 size={22} />
                <div>
                  <b>Đã đổi mật khẩu thành công</b>
                  <span>Bạn đăng nhập lại bằng mật khẩu mới. Các thiết bị đang đăng nhập trước đó đã được đăng xuất.</span>
                  <Link to="/login" className="link-btn">Đăng nhập ngay</Link>
                </div>
              </div>
            ) : !token ? (
              <div className="form-error">
                Link không hợp lệ. <Link to="/login?quen-mat-khau" className="link-btn">Gửi lại email đặt lại mật khẩu</Link>
              </div>
            ) : (
              <form onSubmit={submit}>
                {error && (
                  <div className="form-error">
                    {error}{' '}
                    {/hết hạn|không hợp lệ/.test(error) && <Link to="/login?quen-mat-khau" className="link-btn">Gửi lại email</Link>}
                  </div>
                )}
                <div className="form-field">
                  <label>Mật khẩu mới (tối thiểu 6 ký tự)</label>
                  <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} maxLength={128} autoComplete="new-password" autoFocus />
                </div>
                <div className="form-field">
                  <label>Nhập lại mật khẩu mới</label>
                  <input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required minLength={6} maxLength={128} autoComplete="new-password" />
                </div>
                <button type="submit" className="btn-primary btn-block" disabled={loading}>
                  <KeyRound size={17} />
                  {loading ? 'Đang lưu...' : 'Lưu mật khẩu mới'}
                </button>
              </form>
            )}
            <p className="auth-footer-link">
              <Link to="/login" className="auth-home-link"><ArrowLeft size={15} /> Quay lại đăng nhập</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
