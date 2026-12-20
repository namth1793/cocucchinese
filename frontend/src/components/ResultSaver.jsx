import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { History, Save } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { scoreText } from '../utils/score';

/**
 * Nhận kết quả từ file bài thi trong iframe và lưu vào lịch sử của học sinh.
 * source: 'test' (bài kiểm tra/đề thi của khoá) | 'exam' (đề thi thử).
 */
export function useResultSaver({ source, testId, iframeRef }) {
  const { user } = useAuth();
  const [state, setState] = useState(null);
  const pending = useRef(null);

  const save = useCallback(async () => {
    const result = pending.current;
    if (!result) return;
    setState({ status: 'saving' });
    try {
      const { data } = await api.post('/test-results', { source, testId, ...result });
      if (pending.current === result) pending.current = null;
      setState({ status: 'saved', result: data });
    } catch (err) {
      setState({ status: 'error', message: err?.response?.data?.error || 'Chưa lưu được kết quả' });
    }
  }, [source, testId]);

  useEffect(() => {
    setState(null);
    pending.current = null;
    const onMessage = (e) => {
      // Chỉ nhận từ đúng khung bài thi đang mở.
      if (!iframeRef.current || e.source !== iframeRef.current.contentWindow) return;
      const d = e.data;
      if (!d || (d.hsk360 !== 'result' && d.hsk360 !== 'manual')) return;
      if (!user) { setState({ status: 'guest' }); return; }
      pending.current = { score: d.score, max: d.max, snapshot: d.snapshot, part: typeof d.part === 'string' ? d.part : '' };
      save();
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [iframeRef, save, user]);

  const capture = () => {
    if (!user) { setState({ status: 'guest' }); return; }
    iframeRef.current?.contentWindow?.postMessage({ hsk360: 'capture' }, '*');
  };

  return { state, save, capture, dismiss: () => setState(null), loggedIn: !!user };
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
      {state.status === 'error' && <span>{state.message}. <button type="button" className="link-btn" onClick={save}>Thử lại</button></span>}
      {state.status === 'guest' && <span>Kết quả chưa được lưu vì bạn chưa đăng nhập. Hãy đăng nhập trước khi làm bài lần sau.</span>}
      {state.status !== 'saving' && <button type="button" className="result-notice-close" aria-label="Đóng thông báo" onClick={dismiss}>×</button>}
    </div>
  );
}
