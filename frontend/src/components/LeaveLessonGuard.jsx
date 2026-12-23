import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

/**
 * Hỏi lại khi học sinh lỡ thoát giữa lúc đang làm bài (nút lùi / vuốt lùi của điện thoại, nút trên thanh
 * tiêu đề, thanh "Bài trước / Bài tiếp"). File bài học tự báo có đang làm dở không (resume.client.js):
 * { hsk360: 'busy', busy, kept, done } - kept = thoát ra vào lại bài vẫn còn nguyên, done = đã nộp / có điểm.
 *
 * Trình duyệt không cho chặn nút lùi, nên khi bắt đầu làm bài ta thêm 1 bước lịch sử trùng trang hiện tại:
 * bấm lùi lần đầu chỉ mất bước đó và hiện câu hỏi, bấm lùi thêm lần nữa là thoát thật.
 */
export function useLeaveGuard({ iframeRef, frameKey, backTo }) {
  const navigate = useNavigate();
  const [ask, setAsk] = useState(null); // { go } = việc sẽ làm nếu học sinh vẫn muốn thoát
  const [kept, setKept] = useState(false);
  const busy = useRef(false);
  const [working, setWorking] = useState(false); // như busy, để vẽ lại giao diện
  const [done, setDone] = useState(false); // đã có điểm: lúc này mới mời sang bài tiếp
  // Đang có bước lịch sử thêm vào. Dấu nằm trong history.state nên tải lại trang vẫn biết, không thêm lần nữa.
  const armed = useRef(!!window.history.state?.hskGuard);

  const arm = useCallback(() => {
    if (armed.current) return;
    armed.current = true;
    const s = window.history.state;
    window.history.pushState({ ...s, idx: (s?.idx ?? 0) + 1, hskGuard: true }, '');
  }, []);

  useEffect(() => {
    busy.current = false;
    setWorking(false);
    setDone(false);
    setAsk(null);
    const onMessage = (e) => {
      if (!iframeRef.current || e.source !== iframeRef.current.contentWindow) return;
      if (e.data?.hsk360 === 'result') setDone(true);
      if (!e.data || e.data.hsk360 !== 'busy') return;
      busy.current = !!e.data.busy;
      setWorking(busy.current);
      setKept(!!e.data.kept);
      if (e.data.busy) setDone(false); else if (e.data.done) setDone(true);
      if (busy.current) arm();
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [iframeRef, frameKey, arm]);

  useEffect(() => {
    const onPop = () => {
      if (!armed.current) return;
      armed.current = false;
      // Không dùng navigate(-1): mỗi lần đổi thẻ trong bài cũng là 1 bước lịch sử, lùi 1 bước chỉ đổi thẻ chứ không thoát.
      const exit = () => navigate(backTo, { replace: true });
      if (busy.current) setAsk({ go: exit });
      else exit(); // đã làm xong: thoát luôn, không bắt bấm 2 lần
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [navigate, backTo]);

  // Vuốt ngang trong bài không bị trình duyệt hiểu là "quay lại trang trước".
  useEffect(() => {
    const root = document.documentElement;
    const old = root.style.overscrollBehaviorX;
    root.style.overscrollBehaviorX = 'none';
    return () => { root.style.overscrollBehaviorX = old; };
  }, []);

  /** Chạy việc rời trang; đang làm dở thì hỏi trước. */
  const leave = useCallback((go) => { if (busy.current) setAsk({ go }); else go(); }, []);
  /** Chuyển trang, thay luôn bước lịch sử đã thêm để nút lùi về sau không bị thừa. */
  const leaveTo = useCallback((path) => {
    leave(() => { const replace = armed.current; armed.current = false; navigate(path, { replace }); });
  }, [leave, navigate]);

  const stay = () => { setAsk(null); arm(); };
  const confirm = () => { const { go } = ask; busy.current = false; setAsk(null); go(); };

  return { ask, kept, working, done, leave, leaveTo, stay, confirm };
}

export function LeaveLessonDialog({ guard }) {
  if (!guard.ask) return null;
  return (
    <div className="classroom-overlay" role="dialog" aria-modal="true" aria-labelledby="leave-lesson-title">
      <div className="classroom-panel leave-lesson">
        <h2 id="leave-lesson-title">Bạn đang làm bài dở</h2>
        <p>{guard.kept
          ? 'Các câu đã làm được giữ lại, lần sau mở bài này sẽ làm tiếp.'
          : 'Nếu thoát bây giờ, các câu đang làm có thể bị mất.'}</p>
        <button type="button" className="btn-primary" onClick={guard.stay} autoFocus>Làm tiếp</button>
        <button type="button" className="btn-secondary" onClick={guard.confirm}>Thoát ra</button>
      </div>
    </div>
  );
}
