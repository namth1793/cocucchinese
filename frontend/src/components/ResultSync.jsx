import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { flushResults, onResultSent, waitingCount } from '../utils/resultQueue';
import { isShownByViewer } from './ResultSaver';

const RETRY_MS = 30 * 1000;

/** Chạy ngầm ở mọi trang: lưu nốt các điểm còn chờ trên máy (xem utils/resultQueue.js) và báo khi lưu xong. */
export default function ResultSync() {
  const { user } = useAuth();
  const [saved, setSaved] = useState(0);

  useEffect(() => {
    if (!user) return undefined;
    const run = () => { if (waitingCount()) flushResults(user); };
    run();
    const timer = setInterval(run, RETRY_MS);
    window.addEventListener('online', run);
    return () => { clearInterval(timer); window.removeEventListener('online', run); };
  }, [user]);

  // Bài đang mở đã có thông báo riêng (ResultNotice), ở đây chỉ báo các bài làm từ trước.
  useEffect(() => onResultSent((e) => { if (e.status === 'saved' && !isShownByViewer(e.id)) setSaved((n) => n + 1); }), []);

  if (!saved) return null;
  return (
    <div className="result-notice result-sync" role="status">
      <span>Đã lưu {saved} kết quả bạn làm trước đó vào tài khoản. <Link to="/results" onClick={() => setSaved(0)}>Xem điểm</Link></span>
      <button type="button" className="result-notice-close" aria-label="Đóng thông báo" onClick={() => setSaved(0)}>×</button>
    </div>
  );
}
