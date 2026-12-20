import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, BellOff, BellRing } from 'lucide-react';
import api from '../api/client';
import Logo from '../components/Logo';
import AuthSidePanel from '../components/AuthSidePanel';

/** Mở từ link "Tắt tại đây" cuối mail báo điểm / nhắc học: /huy-nhan-email?token=... */
export default function EmailPrefs() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const [state, setState] = useState(null); // { label, on, email }
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const apply = async (on) => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.post('/auth/email-prefs', { token, on });
      setState(data);
    } catch (err) {
      setError(err?.response?.data?.error || 'Không thực hiện được, vui lòng thử lại');
    } finally {
      setLoading(false);
    }
  };

  // Mở link là tắt luôn (đúng như học viên mong đợi khi bấm "Tắt tại đây").
  useEffect(() => { if (token) apply(false); }, [token]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="auth-page">
      <div className="auth-card">
        <AuthSidePanel />
        <div className="auth-panel-form">
          <div className="auth-panel-form-logo"><Logo size="sm" /></div>
          <div className="auth-panel-form-inner">
            <h1 className="auth-title">Cài đặt email 📬</h1>
            {!token && <div className="form-error">Link không hợp lệ.</div>}
            {error && <div className="form-error">{error}</div>}
            {loading && !state && <p className="auth-sub">Đang cập nhật...</p>}
            {state && (
              <div className="auth-pending-note">
                {state.on ? <BellRing size={22} /> : <BellOff size={22} />}
                <div>
                  <b>{state.on ? 'Đã bật lại' : 'Đã tắt'} email {state.label}</b>
                  <span>
                    {state.on
                      ? `Email ${state.label} sẽ tiếp tục gửi tới ${state.email}.`
                      : `${state.email} sẽ không nhận email ${state.label} nữa. Các email khác (như mã đặt lại mật khẩu) vẫn gửi bình thường.`}
                  </span>
                  <button type="button" className="link-btn" disabled={loading} onClick={() => apply(!state.on)}>
                    {state.on ? 'Tắt lại' : 'Bật lại'}
                  </button>
                </div>
              </div>
            )}
            <p className="auth-footer-link">
              <Link to="/" className="auth-home-link"><ArrowLeft size={15} /> Về trang chủ</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
