import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, LogIn, Mail, Sparkles, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';
import Logo from '../components/Logo';
import AuthSidePanel from '../components/AuthSidePanel';

/** Tự đăng ký: tài khoản tạo ở trạng thái chờ duyệt, admin duyệt xong mới đăng nhập được. */
function RegisterForm({ onDone }) {
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirm) { setError('Mật khẩu nhập lại không khớp'); return; }
    setLoading(true);
    try {
      const { data } = await api.post('/auth/register', {
        name: form.name, email: form.email, phone: form.phone, password: form.password
      });
      onDone(data.phone || form.phone);
    } catch (err) {
      setError(err?.response?.data?.error || 'Đăng ký thất bại, vui lòng thử lại');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit}>
      {error && <div className="form-error">{error}</div>}
      <div className="form-field">
        <label>Họ và tên</label>
        <input value={form.name} onChange={set('name')} required maxLength={100} autoComplete="name" />
      </div>
      <div className="form-field">
        <label>Số điện thoại (dùng để đăng nhập)</label>
        <input type="tel" value={form.phone} onChange={set('phone')} required inputMode="tel" maxLength={30} autoComplete="tel" placeholder="VD: 0912 345 678" />
      </div>
      <div className="form-field">
        <label>Email (không bắt buộc)</label>
        <input type="email" value={form.email} onChange={set('email')} autoComplete="email" />
        <small className="field-hint">Có email thì đăng nhập bằng email cũng được, và tự lấy lại mật khẩu qua email khi quên.</small>
      </div>
      <div className="form-field">
        <label>Mật khẩu (tối thiểu 6 ký tự)</label>
        <input type="password" value={form.password} onChange={set('password')} required minLength={6} autoComplete="new-password" />
      </div>
      <div className="form-field">
        <label>Nhập lại mật khẩu</label>
        <input type="password" value={form.confirm} onChange={set('confirm')} required minLength={6} autoComplete="new-password" />
      </div>
      <button type="submit" className="btn-primary btn-block" disabled={loading}>
        <UserPlus size={17} />
        {loading ? 'Đang gửi...' : 'Đăng ký tài khoản'}
      </button>
    </form>
  );
}

/** Quên mật khẩu: nhập SĐT hoặc email -> hệ thống gửi link đặt lại mật khẩu vào email của tài khoản. */
function ForgotForm({ initialEmail, onBack }) {
  const [email, setEmail] = useState(initialEmail || '');
  const [error, setError] = useState('');
  const [sent, setSent] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post('/auth/forgot-password', { login: email });
      setSent(email.trim());
    } catch (err) {
      setError(err?.response?.data?.error || 'Không gửi được yêu cầu, vui lòng thử lại');
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <div className="auth-pending-note">
        <CheckCircle2 size={22} />
        <div>
          <b>Đã gửi yêu cầu cho {sent}</b>
          <span>Nếu tài khoản này có email, bạn sẽ nhận được thư chứa link đặt lại mật khẩu trong vài phút (link hết hạn sau 30 phút). Không thấy thư thì kiểm tra cả mục Spam/Quảng cáo. Tài khoản chưa có email: vui lòng liên hệ trung tâm để được cấp lại mật khẩu.</span>
          <button type="button" className="link-btn" onClick={onBack}>Về trang đăng nhập</button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit}>
      {error && <div className="form-error">{error}</div>}
      <div className="form-field">
        <label>Số điện thoại hoặc email của tài khoản</label>
        <input type="text" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="username" autoFocus />
      </div>
      <button type="submit" className="btn-primary btn-block" disabled={loading}>
        <Mail size={17} />
        {loading ? 'Đang gửi...' : 'Gửi link đặt lại mật khẩu'}
      </button>
      <p className="auth-switch-note">
        Nhớ ra mật khẩu rồi? <button type="button" className="link-btn" onClick={onBack}>Đăng nhập</button>
      </p>
    </form>
  );
}

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const mode = searchParams.get('dang-ky') !== null ? 'register' : searchParams.get('quen-mat-khau') !== null ? 'forgot' : 'login';
  const setMode = (m) => { setError(''); setRegistered(''); setSearchParams(m === 'register' ? { 'dang-ky': '' } : m === 'forgot' ? { 'quen-mat-khau': '' } : {}, { replace: true }); };
  // Email vừa đăng ký xong (đang chờ duyệt) - hiện thông báo thay cho form.
  const [registered, setRegistered] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err?.response?.data?.error || 'Đăng nhập thất bại');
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
            <span className="auth-badge-pill"><Sparkles size={12} /> Học mỗi ngày, giỏi tiếng Trung nhanh hơn</span>
            <h1 className="auth-title">{mode === 'register' ? 'Tạo tài khoản mới ✨' : mode === 'forgot' ? 'Quên mật khẩu? 🔑' : 'Chào mừng trở lại 👋'}</h1>
            <p className="auth-sub">
              {mode === 'register'
                ? 'Đăng ký xong, tài khoản cần quản trị viên duyệt trước khi đăng nhập được.'
                : mode === 'forgot'
                ? 'Nhập số điện thoại hoặc email, chúng tôi sẽ gửi link tạo mật khẩu mới về email của tài khoản.'
                : 'Đăng nhập để tiếp tục hành trình chinh phục HSK/YCT'}
            </p>
            {mode !== 'forgot' && (
            <div className="auth-mode-tabs" role="tablist">
              <button type="button" role="tab" aria-selected={mode === 'login'} className={mode === 'login' ? 'active' : ''} onClick={() => setMode('login')}>Đăng nhập</button>
              <button type="button" role="tab" aria-selected={mode === 'register'} className={mode === 'register' ? 'active' : ''} onClick={() => setMode('register')}>Đăng ký</button>
            </div>
            )}
            {mode === 'forgot' && <ForgotForm initialEmail={email} onBack={() => setMode('login')} />}
            {mode === 'register' && registered && (
              <div className="auth-pending-note">
                <CheckCircle2 size={22} />
                <div>
                  <b>Đã gửi đăng ký cho {registered}</b>
                  <span>Tài khoản đang chờ quản trị viên duyệt. Sau khi được duyệt, bạn đăng nhập bằng số điện thoại (hoặc email nếu có) và mật khẩu vừa tạo.</span>
                  <button type="button" className="link-btn" onClick={() => setMode('login')}>Về trang đăng nhập</button>
                </div>
              </div>
            )}
            {mode === 'register' && !registered && <RegisterForm onDone={(email) => { setRegistered(email); setEmail(email); }} />}
            {mode === 'login' && (
            <form onSubmit={submit}>
              {error && <div className="form-error">{error}</div>}
              <div className="form-field">
                <label>Số điện thoại hoặc email</label>
                <input type="text" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="username" placeholder="VD: 0912345678" />
              </div>
              <div className="form-field">
                <div className="auth-field-row">
                  <label>Mật khẩu</label>
                  <button type="button" className="auth-forgot-link" onClick={() => setMode('forgot')}>Quên mật khẩu?</button>
                </div>
                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
              </div>
              <button type="submit" className="btn-primary btn-block" disabled={loading}>
                <LogIn size={17} />
                {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
              </button>
              <p className="auth-switch-note">
                Chưa có tài khoản? <button type="button" className="link-btn" onClick={() => setMode('register')}>Đăng ký ngay</button>
              </p>
            </form>
            )}
            <p className="auth-footer-link">
              <Link to="/" className="auth-home-link"><ArrowLeft size={15} /> Quay lại trang chủ</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
