import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowLeft, ChevronLeft, ChevronRight, FileCode2, RotateCw } from 'lucide-react';
import useStudyTimer from '../hooks/useStudyTimer';
import api from '../api/client';
import PageHeader from '../components/PageHeader';
import { Cups, VideoRow } from '../components/LessonProgress';
import { useAuth } from '../context/AuthContext';
import { GuestNotice, ResultActions, ResultNotice, useResultSaver } from '../components/ResultSaver';
import { scoreText } from '../utils/score';
import { ExamSetBar, ExamSetDialog, useExamSetLock } from '../components/ExamSetLock';
import { LeaveLessonDialog, useLeaveGuard } from '../components/LeaveLessonGuard';

export const API_BASE = import.meta.env.VITE_API_URL || '/api';

/**
 * Khung iframe chỉ được cấp quyền chạy script/biểu mẫu. Chỉ khi file được phục vụ từ một
 * origin KHÁC trang web (backend riêng / R2) mới cho thêm allow-same-origin (để file dùng
 * được localStorage của chính nó) - cùng origin thì không, tránh file HTML đọc được phiên
 * đăng nhập của học viên.
 */
export function sandboxFor(src) {
  const base = 'allow-scripts allow-forms allow-popups allow-modals allow-downloads';
  const origin = new URL(src, window.location.href).origin;
  return origin === window.location.origin ? base : `${base} allow-same-origin`;
}

/**
 * Dữ liệu file bài học tự lưu (tiến độ, sao, điểm cao nhất...) được máy chủ thay localStorage
 * bằng kho riêng của học viên (backend/src/utils/storageBridge.client.js). File gửi kho lên đây
 * qua postMessage, trang web lưu lên máy chủ. Bộ lắng nghe dùng chung, không gỡ khi rời trang,
 * để lần ghi cuối lúc học viên thoát ra vẫn được lưu.
 */
const bridges = new WeakMap(); // cửa sổ khung bài học -> { path: '/html-pages/<id>', every: ms }
const saving = {}; // path -> lượt lưu đang chạy (lưu lần lượt, bản mới nhất ghi sau cùng)
const waiting = {}; // path -> { data, timer }: bản mới nhất đang chờ tới lượt lưu
const lastSent = {};
// Máy chủ khởi động lại (web lên bản mới) mất chừng 1 phút: thử lại đủ lâu để không mất các câu vừa làm.
const queued = {}; // path -> số bản đang lưu hoặc xếp hàng
const RETRY_MS = [3000, 7000, 15000, 30000, 60000];
const canRetry = (err) => !err?.response || err.response.status >= 500;
async function putState(path, data) {
  for (let i = 0; ; i += 1) {
    try {
      await api.put(`${path}/state`, { data }, { background: true });
      return;
    } catch (err) {
      if (!canRetry(err) || i >= RETRY_MS.length) return;
      await new Promise((r) => { setTimeout(r, RETRY_MS[i]); });
      if (queued[path] > 1) return; // đã có bản mới hơn chờ lưu, bản này thừa
    }
  }
}
function sendState(path) {
  const { data, timer } = waiting[path];
  clearTimeout(timer);
  delete waiting[path];
  lastSent[path] = Date.now();
  queued[path] = (queued[path] || 0) + 1;
  saving[path] = (saving[path] || Promise.resolve())
    .then(() => putState(path, data))
    .finally(() => { queued[path] -= 1; });
}
let bridgeReady = false;
function listenBridge() {
  if (bridgeReady) return;
  bridgeReady = true;
  window.addEventListener('message', (e) => {
    const d = e.data;
    if (!d || d.hsk360 !== 'storage' || !d.data || typeof d.data !== 'object') return;
    const frame = e.source && bridges.get(e.source);
    if (!frame) return;
    const { path, every } = frame;
    if (waiting[path]) { waiting[path].data = d.data; if (!document.hidden) return; }
    const left = document.hidden ? 0 : every - (Date.now() - (lastSent[path] || 0));
    waiting[path] = waiting[path] || { data: d.data };
    if (left > 0) waiting[path].timer = setTimeout(() => sendState(path), left);
    else sendState(path);
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) Object.keys(waiting).forEach(sendState); });
}

/** Ghi nhận khung để lưu dữ liệu file tự ghi của học viên. every: lưu thưa nhất cách nhau bao nhiêu ms. */
export function registerFrame(win, path, every = 0) {
  if (!win) return;
  listenBridge();
  bridges.set(win, { path, every });
}
/** Dùng ở nơi khác (phòng học online). */
export const registerHtmlFrame = (win, pageId) => registerFrame(win, `/html-pages/${pageId}`);

/** Danh sách bài học HTML của 1 bài (khi có nhiều hơn 1). */
export function HtmlLessonList() {
  const { lessonId } = useParams();
  const [pages, setPages] = useState(null);
  const [lesson, setLesson] = useState(null); // null = đang tải
  const [latest, setLatest] = useState({}); // id phần -> { result mới nhất, số lần làm }
  const { user } = useAuth();

  useEffect(() => {
    api.get('/html-pages', { params: { lessonId } }).then((res) => setPages(res.data)).catch(() => setPages([]));
    api.get(`/lessons/${lessonId}`).then((res) => setLesson(res.data)).catch(() => setLesson({}));
  }, [lessonId]);

  // Điểm lần làm gần nhất của từng phần (lịch sử đã sắp mới nhất trước).
  useEffect(() => {
    if (!user) return;
    api.get('/test-results').then((res) => {
      const map = {};
      res.data.filter((r) => r.source === 'html' && r.lessonId === lessonId).forEach((r) => {
        if (!map[r.testId]) map[r.testId] = { last: r, count: 0 };
        map[r.testId].count += 1;
      });
      setLatest(map);
    }).catch(() => {});
  }, [lessonId, user]);

  // Bài có video bài giảng: hiện danh sách để học viên xem video trước, không vào thẳng bài tập.
  if (pages && lesson && pages.length === 1 && !lesson.videoUrl) return <Navigate to={`/lessons/${lessonId}/html/${pages[0].id}`} replace />;

  return (
    <div>
      <PageHeader icon={FileCode2} color="#C2410C" title="Bài học tương tác" subtitle="Chọn phần muốn học" backTo={`/lessons/${lessonId}`} />
      {lesson?.videoUrl && <VideoRow lessonId={lessonId} />}
      {(pages === null || lesson === null) && <p className="empty-state">Đang tải...</p>}
      <div className="module-list">
        {lesson && pages?.map((p, i) => (
          <Link key={p.id} to={`/lessons/${lessonId}/html/${p.id}`} className="module-row">
            <span className="module-row-icon" style={{ background: '#C2410C' }}>{i + 1}</span>
            <span className="module-row-body">
              <span className="module-row-label">{p.title}</span>
              {latest[p.id] && (
                <span className="module-row-sub">Lần gần nhất: {scoreText(latest[p.id].last)} · {latest[p.id].count} lần làm</span>
              )}
            </span>
            <ChevronRight size={18} className="module-row-chevron" />
          </Link>
        ))}
      </div>
      {pages?.length === 0 && !lesson?.videoUrl && <p className="empty-state">Bài này chưa có bài học tương tác.</p>}
    </div>
  );
}

/** Xem 1 bài học HTML toàn màn hình, có chuyển nhanh sang phần trước/sau. */
export default function HtmlLessonViewer() {
  const { lessonId: urlLessonId, pageId } = useParams();
  const [moved, setMoved] = useState(null); // link cũ mà file đã chuyển sang bài khác: { pageId, lessonId }
  const lessonId = moved?.pageId === pageId ? moved.lessonId : urlLessonId;
  const [pages, setPages] = useState([]);
  const [src, setSrc] = useState('');
  const [error, setError] = useState('');
  const [frameLoaded, setFrameLoaded] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const iframeRef = useRef(null);
  const guard = useLeaveGuard({ iframeRef, frameKey: src, backTo: `/lessons/${lessonId}` });
  const { user } = useAuth();
  const examSet = useExamSetLock({ iframeRef, frameKey: src });
  // Lưu từng lần làm vào "Lịch sử kết quả" (xem lại được điểm + bài làm), giống bài kiểm tra / đề thi.
  const saver = useResultSaver({ source: 'html', testId: pageId, iframeRef, lessonId });
  const [last, setLast] = useState(null); // lần làm gần nhất đã lưu của phần này
  // Thời gian học thật cho "Hồ sơ học tập".
  const [noScore, setNoScore] = useState(false); // file không tự chấm điểm -> tính theo thời gian mở
  useStudyTimer(lessonId, user, noScore ? pageId : '');
  const [progress, setProgress] = useState(null); // trạng thái bài trong lộ trình sau khi vừa có điểm
  useEffect(() => { setNoScore(false); setProgress(null); }, [pageId]);

  useEffect(() => {
    setLast(null);
    if (!user) return;
    api.get('/test-results')
      .then((res) => setLast(res.data.find((r) => r.source === 'html' && r.testId === pageId) || null))
      .catch(() => {});
  }, [pageId, user]);
  useEffect(() => {
    if (saver.state?.status !== 'saved') return;
    setLast(saver.state.result);
    if (saver.state.progress) setProgress(saver.state.progress);
  }, [saver.state]);

  useEffect(() => {
    if (!user) return undefined;
    const onMessage = (e) => {
      if (iframeRef.current && e.source === iframeRef.current.contentWindow && e.data?.hsk360 === 'noscore') setNoScore(true);
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [pageId, user]);

  // Bài học bật trình chiếu: ẩn các thanh của web để bài chiếm trọn màn hình.
  const [presenting, setPresenting] = useState(false);
  useEffect(() => {
    setPresenting(false);
    const onMessage = (e) => {
      if (iframeRef.current && e.source === iframeRef.current.contentWindow && e.data?.hsk360 === 'present') setPresenting(!!e.data.on);
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [src]);

  useEffect(() => {
    let alive = true;
    api.get('/html-pages', { params: { lessonId } }).then(async (res) => {
      if (!alive) return;
      setPages(res.data);
      if (res.data.some((p) => p.id === pageId)) return;
      // Link cũ, file đã chuyển sang bài khác: đổi địa chỉ sang bài đang giữ file. Không dùng navigate vì
      // LessonGate sẽ kiểm tra lại quyền và mở lại khung, học sinh phải tải bài 2 lần.
      const { data: page } = await api.get(`/html-pages/${pageId}`);
      if (!alive || !page.lessonId || page.lessonId === lessonId) return;
      window.history.replaceState(window.history.state, '', `/lessons/${page.lessonId}/html/${pageId}`);
      setMoved({ pageId, lessonId: page.lessonId });
    }).catch(() => {});
    return () => { alive = false; };
  }, [lessonId, pageId]);

  // Ghi nhận khung bài học vừa tạo để nhận dữ liệu file tự lưu (xem listenBridge).
  useEffect(() => {
    if (!src || !user || !iframeRef.current) return;
    registerHtmlFrame(iframeRef.current.contentWindow, pageId);
  }, [src, user, pageId]);

  useEffect(() => {
    setSrc('');
    setError('');
    setFrameLoaded(false);
    api.get(`/html-pages/${pageId}/token`)
      .then((res) => setSrc(`${API_BASE}/html-pages/${pageId}/view?token=${encodeURIComponent(res.data.token)}&v=${res.data.version}`))
      .catch((err) => setError(err?.response?.status === 403 ? 'Bạn chưa được cấp quyền xem bài học này.' : 'Không tải được bài học, vui lòng thử lại.'));
  }, [pageId, reloadKey]);

  const index = pages.findIndex((p) => p.id === pageId);
  const current = pages[index];
  const prev = index > 0 ? pages[index - 1] : null;
  const next = index >= 0 && index < pages.length - 1 ? pages[index + 1] : null;

  return (
    <div className={`html-viewer${presenting ? ' is-presenting' : ''}`}>
      <div className="html-viewer-bar">
        <button type="button" className="html-viewer-back" onClick={() => guard.leaveTo(`/lessons/${lessonId}`)}>
          <ArrowLeft size={16} /> <span>Về bài học</span>
        </button>
        <div className="html-viewer-title">{current?.title || ''}</div>
        {last && last.score !== null && (
          <Link to={`/results/${last.id}`} target="_blank" className="result-bar-score" title="Xem lại lần làm gần nhất">
            {last.part ? `${last.part.split(' · ').pop()}: ` : 'Lần trước: '}{scoreText(last)}
          </Link>
        )}
        <div className="html-viewer-nav">
          {pages.length > 1 && (
            <>
              <button type="button" disabled={!prev} onClick={() => guard.leaveTo(`/lessons/${lessonId}/html/${prev.id}`)} title="Phần trước"><ChevronLeft size={18} /></button>
              <span>{index + 1}/{pages.length}</span>
              <button type="button" disabled={!next} onClick={() => guard.leaveTo(`/lessons/${lessonId}/html/${next.id}`)} title="Phần sau"><ChevronRight size={18} /></button>
            </>
          )}
          <button type="button" onClick={() => guard.leave(() => setReloadKey((k) => k + 1))} title="Tải lại"><RotateCw size={16} /></button>
        </div>
        <ResultActions saver={saver} />
      </div>
      <ExamSetBar lock={examSet} />
      {src && <GuestNotice saver={saver} />}
      {error && <p className="empty-state" style={{ padding: 24 }}>{error}</p>}
      {!error && !src && <p className="empty-state" style={{ padding: 24 }}>Đang tải bài học...</p>}
      {/* File bài học có thể nặng hàng chục MB: báo đang tải tới khi trình duyệt nhận đủ file. */}
      {src && !frameLoaded && <p className="html-viewer-loading" role="status">Đang tải bài học, mạng chậm có thể mất một lúc…</p>}
      {src && (
        <iframe
          key={src}
          ref={iframeRef}
          title={current?.title || 'Bài học'}
          src={src}
          onLoad={() => setFrameLoaded(true)}
          sandbox={sandboxFor(src)}
          allow="autoplay; fullscreen; microphone"
          className="html-viewer-frame"
        />
      )}
      <p className="html-viewer-brand"><b>HSK360</b> · Dạy tận tâm, học thực chiến</p>
      {progress?.done && (
        <div className="result-notice is-saved" role="status">
          <span className="lesson-done-note">Bạn đã học xong bài này <Cups count={progress.cups} /> <Link to="/lo-trinh">Xem lộ trình</Link></span>
          <button type="button" className="result-notice-close" aria-label="Đóng thông báo" onClick={() => setProgress(null)}>×</button>
        </div>
      )}
      <ResultNotice saver={saver} />
      <ExamSetDialog lock={examSet} />
      <LeaveLessonDialog guard={guard} />
    </div>
  );
}
