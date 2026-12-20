import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, KeyRound, LogIn, Mail, Sparkles, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';
import Logo from '../components/Logo';
import AuthSidePanel from '../components/AuthSidePanel';
import GoogleSignIn, { googleEnabled } from '../components/GoogleSignIn';
import ZaloAdminNote from '../components/ZaloAdminNote';

/** Tự đăng ký: tài khoản tạo ở trạng thái chờ duyệt, admin duyệt xong mới đăng nhập được. */
function RegisterForm({ onDone }) {
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '', wantedLevelId: '' });
  const [courses, setCourses] = useState([]);
  useEffect(() => { api.get('/courses/catalog').then((res) => setCourses(res.data.courses || [])).catch(() => {}); }, []);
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
        name: form.name, email: form.email, phone: form.phone, password: form.password, wantedLevelId: form.wantedLevelId || undefined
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
      <ZaloAdminNote />
      {courses.length > 0 && (
        <div className="form-field">
          <label>Khoá học muốn học</label>
          <select value={form.wantedLevelId} onChange={set('wantedLevelId')}>
            <option value="">-- Chọn khoá (không bắt buộc) --</option>
            {courses.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <small className="field-hint">Giáo viên sẽ duyệt tài khoản và mở khoá bạn đã đăng ký mua.</small>
        </div>
      )}
      <div className="form-field">
        <label>Mật khẩu (tối thiểu 6 ký tự)</label>
        <input type="password" value={form.password} onChange={set('password')} required minLength={6} autoComplete="new-password" />
      </div>
      <div className="form-field">
        <label>Nhập lại mật khẩu</label>
        <input type="password" value={form.confirm} onChange={set('confirm')} required minLength={6} autoComplete="new-password" />
      </div>
      <p className="auth-legal">Bấm đăng ký là bạn đồng ý với <Link to="/dieu-khoan-su-dung" target="_blank">Điều khoản sử dụng</Link> và <Link to="/chinh-sach-bao-mat" target="_blank">Chính sách bảo mật</Link> của HSK 360.</p>
      <button type="submit" className="btn-primary btn-block" disabled={loading}>
        <UserPlus size={17} />
        {loading ? 'Đang gửi...' : 'Đăng ký tài khoản'}
      </button>
    </form>
  );
}

/**
 * Quên mật khẩu, 2 bước ngay trên trang:
 * 1) nhập SĐT hoặc email -> hệ thống gửi MÃ 6 SỐ (kèm link dự phòng) vào email của tài khoản;
 * 2) nhập mã + mật khẩu mới -> đổi mật khẩu.
 */
function ForgotForm({ initialEmail, onBack }) {
  const [email, setEmail] = useState(initialEmail || '');
  const [error, setError] = useState('');
  const [sent, setSent] = useState('');
  const [loading, setLoading] = useState(false);
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [done, setDone] = useState(false);
  const [wait, setWait] = useState(0); // giây chờ trước khi được gửi lại mã

  useEffect(() => {
    if (wait <= 0) return undefined;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  const request = async (e) => {
    if (e) e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post('/auth/forgot-password', { login: email });
      setSent(email.trim());
      setCode('');
      setWait(60);
    } catch (err) {
      setError(err?.response?.data?.error || 'Không gửi được yêu cầu, vui lòng thử lại');
    } finally {
      setLoading(false);
    }
  };

  const reset = async (e) => {
    e.preventDefault();
    setError('');
    if (password !== confirm) { setError('Mật khẩu nhập lại không khớp'); return; }
    setLoading(true);
    try {
      await api.post('/auth/reset-password-code', { login: sent, code, password });
      setDone(true);
    } catch (err) {
      setError(err?.response?.data?.error || 'Không đặt lại được mật khẩu, vui lòng thử lại');
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <div className="auth-pending-note">
        <CheckCircle2 size={22} />
        <div>
          <b>Đã đổi mật khẩu thành công</b>
          <span>Bạn đăng nhập lại bằng mật khẩu mới. Các thiết bị đang đăng nhập trước đó đã được đăng xuất.</span>
          <button type="button" className="link-btn" onClick={onBack}>Đăng nhập ngay</button>
        </div>
      </div>
    );
  }

  if (sent) {
    return (
      <form onSubmit={reset}>
        <p className="auth-sub" style={{ marginTop: 0 }}>
          Nếu <b>{sent}</b> có tài khoản kèm email, mã xác nhận 6 số đã được gửi vào email đó (hết hạn sau 30 phút).
          Không thấy thư thì xem cả mục <b>Spam/Quảng cáo</b>.
        </p>
        {error && <div className="form-error">{error}</div>}
        <div className="form-field">
          <label>Mã xác nhận (6 số trong email)</label>
          <input
            type="text" inputMode="numeric" autoComplete="one-time-code" maxLength={6} required autoFocus
            value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
            style={{ letterSpacing: '0.5em', fontSize: 22, fontWeight: 700, textAlign: 'center' }}
            placeholder="______"
          />
        </div>
        <div className="form-field">
          <label>Mật khẩu mới (tối thiểu 6 ký tự)</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} maxLength={128} autoComplete="new-password" />
        </div>
        <div className="form-field">
          <label>Nhập lại mật khẩu mới</label>
          <input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required minLength={6} maxLength={128} autoComplete="new-password" />
        </div>
        <button type="submit" className="btn-primary btn-block" disabled={loading || code.length !== 6}>
          <KeyRound size={17} />
          {loading ? 'Đang lưu...' : 'Lưu mật khẩu mới'}
        </button>
        <p className="auth-switch-note">
          Chưa nhận được mã?{' '}
          <button type="button" className="link-btn" disabled={wait > 0 || loading} onClick={() => request()}>
            {wait > 0 ? `Gửi lại mã sau ${wait} giây` : 'Gửi lại mã'}
          </button>
          {' · '}
          <button type="button" className="link-btn" onClick={() => { setSent(''); setError(''); }}>Đổi SĐT/email</button>
        </p>
        <ZaloAdminNote>Tài khoản chưa có email: nhắn</ZaloAdminNote>
      </form>
    );
  }

  return (
    <form onSubmit={request}>
      {error && <div className="form-error">{error}</div>}
      <div className="form-field">
        <label>Số điện thoại hoặc email của tài khoản</label>
        <input type="text" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="username" autoFocus />
      </div>
      <button type="submit" className="btn-primary btn-block" disabled={loading}>
        <Mail size={17} />
        {loading ? 'Đang gửi...' : 'Gửi mã xác nhận về email'}
      </button>
      <p className="auth-switch-note">
        Nhớ ra mật khẩu rồi? <button type="button" className="link-btn" onClick={onBack}>Đăng nhập</button>
      </p>
    </form>
  );
}

export default function Login() {
  const { login, loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const mode = searchParams.get('dang-ky') !== null ? 'register' : searchParams.get('quen-mat-khau') !== null ? 'forgot' : 'login';
  const setMode = (m) => { setError(''); setRegistered(''); setGooglePending(null); setSearchParams(m === 'register' ? { 'dang-ky': '' } : m === 'forgot' ? { 'quen-mat-khau': '' } : {}, { replace: true }); };
  // Email vừa đăng ký xong (đang chờ duyệt) - hiện thông báo thay cho form.
  const [registered, setRegistered] = useState('');

  // ?next=/duong-dan: quay lại đúng trang đang xem (VD phòng học online). Chỉ nhận đường dẫn nội bộ.
  const goNext = () => {
    const next = searchParams.get('next') || '';
    navigate(/^\/(?!\/)[\w\-/]*$/.test(next) ? next : '/');
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      goNext();
    } catch (err) {
      setError(err?.response?.data?.error || 'Đăng nhập thất bại');
    } finally {
      setLoading(false);
    }
  };

  // Tài khoản Google đang chờ duyệt: hiện thông báo kèm Zalo admin thay cho lỗi đỏ.
  const [googlePending, setGooglePending] = useState(null);
  const onGoogle = async (credential) => {
    setError('');
    setGooglePending(null);
    setLoading(true);
    try {
      await loginWithGoogle(credential);
      goNext();
    } catch (err) {
      const data = err?.response?.data || {};
      if (data.code === 'ACCOUNT_PENDING') setGooglePending({ email: data.email || '', created: !!data.created });
      else setError(data.error || 'Đăng nhập bằng Google thất bại');
    } finally {
      setLoading(false);
    }
  };

  const googleBlock = googleEnabled && (
    <>
      <div className="auth-divider">hoặc</div>
      {mode === 'register' && error && <div className="form-error">{error}</div>}
      <GoogleSignIn onCredential={onGoogle} text={mode === 'register' ? 'signup_with' : 'continue_with'} />
    </>
  );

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
                ? 'Nhập số điện thoại hoặc email, chúng tôi sẽ gửi mã xác nhận 6 số về email của tài khoản để bạn tạo mật khẩu mới.'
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
            {mode === 'register' && registered && <ZaloAdminNote>Muốn được duyệt nhanh, nhắn</ZaloAdminNote>}
            {googlePending && (
              <div className="auth-pending-note">
                <CheckCircle2 size={22} />
                <div>
                  <b>{googlePending.created ? 'Đã tạo tài khoản bằng Google' : 'Tài khoản đang chờ duyệt'}{googlePending.email ? ` (${googlePending.email})` : ''}</b>
                  <span>Tài khoản cần quản trị viên duyệt trước khi vào học. Sau khi được duyệt, bạn chỉ cần bấm lại "Tiếp tục với Google".</span>
                </div>
              </div>
            )}
            {googlePending && <ZaloAdminNote>Muốn được duyệt nhanh, nhắn</ZaloAdminNote>}
            {mode === 'register' && !registered && <RegisterForm onDone={(email) => { setRegistered(email); setEmail(email); }} />}
            {mode === 'register' && !registered && googleBlock}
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
              {googleBlock}
              <p className="auth-switch-note">
                Chưa có tài khoản? <button type="button" className="link-btn" onClick={() => setMode('register')}>Đăng ký ngay</button>
              </p>
              <ZaloAdminNote />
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
