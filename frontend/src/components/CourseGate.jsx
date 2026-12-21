import { createContext, useContext, useEffect, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Gift, Lock, Save, X } from 'lucide-react';
import GoogleSignIn, { googleEnabled } from './GoogleSignIn';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

/** Thông tin quyền của bài đang mở: { freeTrial, courseId, courseName } - null khi chưa tải xong. */
const LessonAccessContext = createContext(null);
export const useLessonAccess = () => useContext(LessonAccessContext);

function AccessDenied({ courseId }) {
  const { user } = useAuth();
  return (
    <div className="card access-denied">
      <span className="access-denied-icon"><Lock size={26} /></span>
      <h2 style={{ margin: '8px 0 4px' }}>
        {courseId ? 'Bài này dành cho học viên đã đăng ký khoá học' : 'Bạn chưa được cấp quyền truy cập khoá học này'}
      </h2>
      <p style={{ color: 'var(--ink-soft)', margin: '0 0 16px' }}>
        {courseId
          ? (user
            ? 'Bạn đã học hết các bài học thử của khoá này. Liên hệ trung tâm để mua khoá, giáo viên sẽ mở khoá cho tài khoản của bạn.'
            : 'Mỗi khoá được học thử miễn phí vài bài đầu (khoá HSK 6 bài, khoá khác 5 bài). Để học tiếp, hãy đăng ký tài khoản và chờ giáo viên duyệt mở khoá học.')
          : 'Nội dung chỉ dành cho học viên đã đăng ký và thanh toán khoá học. Hãy xem thông tin khoá học hoặc liên hệ quản trị viên nếu bạn cho rằng đây là nhầm lẫn.'}
      </p>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
        {courseId
          ? <Link to={`/courses/${courseId}`} className="btn-primary">Xem khoá học & đăng ký</Link>
          : <Link to="/courses" className="btn-primary">Xem các khoá học</Link>}
        {user
          ? <Link to="/" className="btn-secondary">Khoá học của tôi</Link>
          : <><Link to="/login?dang-ky" className="btn-secondary">Đăng ký tài khoản</Link><Link to="/login" className="btn-secondary">Đăng nhập</Link></>}
      </div>
    </div>
  );
}

/** Băng nhắc ở đầu mọi trang của bài học thử: vài bài đầu mở miễn phí (HSK 6 bài, khoá khác 5 bài). */
function TrialBanner({ info }) {
  const { user } = useAuth();
  return (
    <div className="trial-banner">
      <span className="trial-banner-icon"><Gift size={18} /></span>
      <span className="trial-banner-text">
        <b>Bạn đang học thử miễn phí</b>
        {' '}— {info.freeLessonCount || ''} bài đầu {info.courseName ? <>của khoá <b>{info.courseName}</b> </> : ''}mở cho mọi người. Từ bài {(info.freeLessonCount || 0) + 1}
        {user ? ' cần mua khoá để giáo viên mở khoá cho tài khoản của bạn.' : ' cần đăng ký tài khoản và được giáo viên duyệt.'}
      </span>
      <Link to={`/courses/${info.courseId}`} className="btn-primary trial-banner-btn">Đăng ký khoá học</Link>
    </div>
  );
}

/**
 * Khách đang học thử (chưa đăng nhập) đã mở từ bài học thử thứ 3: mời "Lưu tiến độ bằng Google".
 * KHÔNG bắt buộc - bấm "Để sau" là ẩn 3 ngày, vẫn học thử tiếp bình thường.
 */
const SEEN_KEY = 'hsk360_trial_seen';
const SNOOZE_KEY = 'hsk360_save_prompt_snooze';
const SNOOZE_MS = 3 * 24 * 3600 * 1000;

function SaveProgressPrompt({ lessonId }) {
  const { user, loginWithGoogle } = useAuth();
  const { pathname } = useLocation();
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user || !lessonId) return;
    let seen = [];
    try { seen = JSON.parse(localStorage.getItem(SEEN_KEY) || '[]'); } catch { seen = []; }
    if (!seen.includes(lessonId)) seen = [...seen, lessonId].slice(-50);
    localStorage.setItem(SEEN_KEY, JSON.stringify(seen));
    const snoozed = Date.now() - Number(localStorage.getItem(SNOOZE_KEY) || 0) < SNOOZE_MS;
    setShow(seen.length >= 3 && !snoozed);
  }, [user, lessonId]);

  if (user || !show) return null;
  const later = () => { localStorage.setItem(SNOOZE_KEY, String(Date.now())); setShow(false); };
  const onGoogle = async (credential) => {
    setError('');
    try {
      await loginWithGoogle(credential);
    } catch (err) {
      setError(err?.response?.data?.error || 'Chưa đăng nhập được bằng Google, bạn thử lại nhé.');
    }
  };

  return (
    <div className="save-prompt" role="region" aria-label="Lưu tiến độ học">
      <button type="button" className="save-prompt-close" onClick={later} aria-label="Để sau"><X size={18} /></button>
      <span className="save-prompt-icon"><Save size={20} /></span>
      <div className="save-prompt-text">
        <b>Lưu tiến độ học thử của bạn</b>
        <span>Đăng nhập bằng Google chỉ 1 chạm, miễn phí. Lần sau mở trên máy khác vẫn học tiếp được. Không bắt buộc, bạn vẫn học thử bình thường.</span>
        {error && <span className="form-error">{error}</span>}
      </div>
      <div className="save-prompt-actions">
        {googleEnabled
          ? <GoogleSignIn onCredential={onGoogle} text="continue_with" />
          : <Link to={`/login?next=${encodeURIComponent(pathname)}`} className="btn-primary">Đăng nhập để lưu</Link>}
        <button type="button" className="link-btn" onClick={later}>Để sau</button>
      </div>
    </div>
  );
}

/**
 * Chặn cả cụm route con nếu không có quyền. Đây chỉ là lớp giao diện - việc chặn thật sự nằm
 * ở backend (mọi API nội dung đều kiểm tra quyền); gate này giúp hiển thị thông báo rõ ràng
 * thay vì các trang trống/lỗi khi ai đó gõ thẳng đường dẫn.
 */
function useGate(checkUrl) {
  const [state, setState] = useState({ status: 'loading' });
  useEffect(() => {
    let cancelled = false;
    setState({ status: 'loading' });
    if (!checkUrl) { setState({ status: 'ok' }); return undefined; }
    api.get(checkUrl)
      .then((res) => { if (!cancelled) setState({ status: 'ok', data: res.data }); })
      .catch((err) => {
        if (cancelled) return;
        if (err?.response?.status === 403) setState({ status: 'denied', courseId: err.response.data?.courseId });
        else setState({ status: 'ok' });
      });
    return () => { cancelled = true; };
  }, [checkUrl]);
  return state;
}

function GateView({ state, children }) {
  if (state.status === 'loading') return <p className="empty-state">Đang tải...</p>;
  if (state.status === 'denied') return <AccessDenied courseId={state.courseId} />;
  return children || <Outlet />;
}

export function LessonGate({ banner = true }) {
  const { pathname } = useLocation();
  const lessonId = (pathname.match(/^\/lessons\/([^/]+)/) || [])[1];
  const state = useGate(lessonId ? `/lessons/${lessonId}/access` : null);
  const info = state.data || null;
  return (
    <LessonAccessContext.Provider value={info}>
      <GateView state={state}>
        {banner && info?.freeTrial && <TrialBanner info={info} />}
        {info?.freeTrial && <SaveProgressPrompt lessonId={lessonId} />}
        <Outlet />
      </GateView>
    </LessonAccessContext.Provider>
  );
}

export function LevelGate() {
  const { pathname } = useLocation();
  const levelId = (pathname.match(/^\/levels\/([^/]+)/) || [])[1];
  return <GateView state={useGate(levelId ? `/levels/${levelId}` : null)} />;
}
