import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { History, Save } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { addResult, flushResults, onResultSent } from '../utils/resultQueue';
import { scoreText } from '../utils/score';

// Điểm mà bài đang mở tự báo trên màn hình, để thông báo chung (ResultSync) không báo lần nữa.
const shown = new Set();
export const isShownByViewer = (id) => shown.has(id);

/**
 * Nhận kết quả từ file bài thi trong iframe và lưu vào lịch sử của học sinh (qua hàng chờ utils/resultQueue.js).
 * source: 'test' (bài kiểm tra/đề thi của khoá) | 'exam' (đề thi thử) | 'html' (bài học) | 'mock' (phòng thi).
 * lessonId: có thì ghi thêm điểm (dạng x/y) vào tiến độ của bài học đó.
 */
export function useResultSaver({ source, testId, iframeRef, lessonId }) {
  const { user } = useAuth();
  const [state, setState] = useState(null);
  const current = useRef(null); // id trong hàng chờ của kết quả vừa nhận

  const save = useCallback(() => {
    setState({ status: 'saving' });
    flushResults(user);
  }, [user]);

  useEffect(() => onResultSent((e) => {
    if (e.id !== current.current) return;
    setState(e.status === 'saved' ? { status: 'saved', result: e.result, progress: e.progress } : { status: 'error', retry: e.retry, message: e.message });
  }), []);

  // Rời trang khi chưa lưu xong: để thông báo chung báo giúp.
  useEffect(() => () => { shown.delete(current.current); }, [testId]);

  useEffect(() => {
    setState(null);
    current.current = null;
    const onMessage = (e) => {
      // Chỉ nhận từ đúng khung bài thi đang mở.
      if (!iframeRef.current || e.source !== iframeRef.current.contentWindow) return;
      const d = e.data;
      if (!d || (d.hsk360 !== 'result' && d.hsk360 !== 'manual')) return;
      const scored = typeof d.score === 'number' && d.max > 0;
      current.current = addResult({
        userId: user?.id,
        body: { source, testId, score: d.score, max: d.max, snapshot: d.snapshot, part: typeof d.part === 'string' ? d.part : '', stage: d.stage },
        // stage / testKey / testTotal: điểm thuộc mục nào của file, để lộ trình biết bài đã xong chưa.
        progress: lessonId && scored ? { lessonId, htmlPageId: testId, score: d.score, max: d.max, stage: d.stage, testKey: d.testKey, testTotal: d.testTotal } : null
      });
      if (!user) { setState({ status: 'guest' }); return; }
      shown.add(current.current);
      save();
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [iframeRef, save, user, source, testId, lessonId]);

  const capture = () => iframeRef.current?.contentWindow?.postMessage({ hsk360: 'capture' }, '*');

  return { state, save, capture, dismiss: () => setState(null), loggedIn: !!user };
}

function LoginLink({ children }) {
  const { pathname } = useLocation();
  return <Link to={`/login?next=${encodeURIComponent(pathname)}`}>{children}</Link>;
}

/** Báo ngay khi mở bài mà chưa đăng nhập trên trình duyệt này (tên gõ trong đề không phải là đăng nhập web). */
export function GuestNotice({ saver }) {
  const [closed, setClosed] = useState(false);
  if (closed || saver.loggedIn || saver.state?.status === 'guest') return null;
  return (
    <div className="result-notice is-guest is-hint">
      <span><span className="hint-long">Bạn chưa đăng nhập HSK 360 trên trình duyệt này nên điểm chưa vào tài khoản. </span><span className="hint-short">Chưa đăng nhập, điểm chưa lưu. </span><LoginLink>Đăng nhập</LoginLink></span>
      <button type="button" className="result-notice-close" aria-label="Đóng thông báo" onClick={() => setClosed(true)}>×</button>
    </div>
  );
}

/** Nút trên thanh tiêu đề: lưu thủ công + mở lịch sử. */
export function ResultActions({ saver }) {
  return (
    <div className="html-viewer-nav result-actions">
      <button type="button" onClick={saver.capture} title="Lưu kết quả"><Save size={16} /><span>Lưu kết quả</span></button>
      {saver.loggedIn && <Link to="/results" target="_blank" title="Lịch sử kết quả"><History size={16} /><span>Lịch sử</span></Link>}
    </div>
  );
}

export function ResultNotice({ saver }) {
  const { state, save, dismiss } = saver;
  if (!state) return null;
  return (
    <div className={`result-notice is-${state.status}`} role="status">
      {state.status === 'saving' && <span>Đang lưu kết quả...</span>}
      {state.status === 'saved' && (
        <span>Đã lưu kết quả{state.result.part ? ` ${state.result.part}` : ''}{state.result.score !== null ? `: ${scoreText(state.result)}` : ''}. <Link to={`/results/${state.result.id}`} target="_blank">Xem lại</Link></span>
      )}
      {state.status === 'error' && (state.retry
        ? <span>Mạng đang lỗi, điểm đã được giữ trên máy này và web sẽ tự lưu lại. <button type="button" className="link-btn" onClick={save}>Lưu lại ngay</button></span>
        : <span>{state.message}.</span>)}
      {state.status === 'guest' && <span>Điểm đang được giữ trên máy này vì bạn chưa đăng nhập. <LoginLink>Đăng nhập</LoginLink> để lưu vào tài khoản.</span>}
      {state.status !== 'saving' && <button type="button" className="result-notice-close" aria-label="Đóng thông báo" onClick={dismiss}>×</button>}
    </div>
  );
}
