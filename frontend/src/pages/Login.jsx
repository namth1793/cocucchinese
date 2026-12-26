import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, KeyRound, LogIn, Mail, MessageCircle, Sparkles, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';
import { waitingCount } from '../utils/resultQueue';
import Logo from '../components/Logo';
import AuthSidePanel from '../components/AuthSidePanel';
import GoogleSignIn, { googleEnabled } from '../components/GoogleSignIn';
import ZaloAdminNote, { ADMIN_ZALO, ADMIN_ZALO_LINK } from '../components/ZaloAdminNote';

/** Tự đăng ký: bắt buộc email, SĐT không bắt buộc. Đăng ký xong là đăng nhập luôn, vào học ngay. */
function RegisterForm({ onDone }) {
  const { register } = useAuth();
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
      await register({
        name: form.name, email: form.email, phone: form.phone, password: form.password, wantedLevelId: form.wantedLevelId || undefined
      });
      onDone();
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
        <label>Email</label>
        <input type="email" value={form.email} onChange={set('email')} required maxLength={200} autoComplete="email" />
        <small className="field-hint">Dùng để đăng nhập và xem lại điểm các bài đã làm.</small>
      </div>
      <div className="form-field">
        <label>Số điện thoại (không bắt buộc)</label>
        <input type="tel" value={form.phone} onChange={set('phone')} inputMode="tel" maxLength={30} autoComplete="tel" placeholder="VD: 0912 345 678" />
      </div>
      {courses.length > 0 && (
        <div className="form-field">
          <label>Khoá học muốn học</label>
          <select value={form.wantedLevelId} onChange={set('wantedLevelId')}>
            <option value="">-- Chọn khoá (không bắt buộc) --</option>
            {courses.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <small className="field-hint">Các khoá đang mở học được ngay. Khoá trả phí sẽ được trung tâm mở sau khi bạn mua.</small>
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
        {loading ? 'Đang tạo tài khoản...' : 'Đăng ký và vào học'}
      </button>
    </form>
  );
}

/**
 * Quên mật khẩu: cách chính là nhắn Zalo admin để được cấp lại (admin bấm "Cấp lại MK" ở trang Tài khoản).
 * Cách phụ là nhận mã qua email (cần bật gửi mail trên server), 2 bước ngay trên trang:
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
    <div>
      <div className="auth-zalo-help">
        <p>Nhắn Zalo cho admin kèm <b>họ tên</b> và <b>email hoặc số điện thoại</b> của tài khoản. Admin sẽ cấp lại mật khẩu mới cho bạn.</p>
        <a href={ADMIN_ZALO_LINK} target="_blank" rel="noopener noreferrer" className="btn-primary btn-block">
          <MessageCircle size={17} /> Nhắn Zalo {ADMIN_ZALO}
        </a>
      </div>
      <details className="auth-forgot-email" open={!!error}>
        <summary>Hoặc nhận mã qua email</summary>
        <form onSubmit={request}>
          {error && <div className="form-error">{error}</div>}
          <div className="form-field">
            <label>Số điện thoại hoặc email của tài khoản</label>
            <input type="text" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="username" />
          </div>
          <button type="submit" className="btn-secondary btn-block" disabled={loading}>
            <Mail size={17} />
            {loading ? 'Đang gửi...' : 'Gửi mã xác nhận về email'}
          </button>
        </form>
      </details>
      <p className="auth-switch-note">
        Nhớ ra mật khẩu rồi? <button type="button" className="link-btn" onClick={onBack}>Đăng nhập</button>
      </p>
    </div>
  );
}

export default function Login() {
  const { user, login, loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const mode = searchParams.get('dang-ky') !== null ? 'register' : searchParams.get('quen-mat-khau') !== null ? 'forgot' : 'login';
  const setMode = (m) => {
    setError('');
    setGooglePending(null);
    // Giữ ?next= khi chuyển tab để đăng ký xong vẫn quay lại đúng trang đang xem.
    const next = searchParams.get('next');
    setSearchParams({ ...(m === 'register' ? { 'dang-ky': '' } : m === 'forgot' ? { 'quen-mat-khau': '' } : {}), ...(next ? { next } : {}) }, { replace: true });
  };

  // ?next=/duong-dan: quay lại đúng trang đang xem (VD phòng học online). Chỉ nhận đường dẫn nội bộ.
  const goNext = () => {
    const next = searchParams.get('next') || '';
    navigate(/^\/(?!\/)[\w\-/]*$/.test(next) ? next : '/');
  };

  // Thiết bị đã được nhớ đăng nhập mà mở trang này: vào học luôn.
  useEffect(() => { if (user) goNext(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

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
                ? 'Đăng ký xong là vào học ngay, không cần chờ duyệt.'
                : mode === 'forgot'
                ? 'Liên hệ Zalo admin để được cấp lại mật khẩu.'
                : 'Đăng nhập để tiếp tục hành trình chinh phục HSK/YCT'}
            </p>
            {mode !== 'forgot' && waitingCount() > 0 && (
              <p className="auth-waiting-score">Điểm bài bạn vừa làm đang được giữ trên máy này. Đăng nhập xong web sẽ tự lưu vào tài khoản.</p>
            )}
            {mode !== 'forgot' && (
            <div className="auth-mode-tabs" role="tablist">
              <button type="button" role="tab" aria-selected={mode === 'login'} className={mode === 'login' ? 'active' : ''} onClick={() => setMode('login')}>Đăng nhập</button>
              <button type="button" role="tab" aria-selected={mode === 'register'} className={mode === 'register' ? 'active' : ''} onClick={() => setMode('register')}>Đăng ký</button>
            </div>
            )}
            {mode === 'forgot' && <ForgotForm initialEmail={email} onBack={() => setMode('login')} />}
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
            {mode === 'register' && <RegisterForm onDone={goNext} />}
            {mode === 'register' && googleBlock}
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
