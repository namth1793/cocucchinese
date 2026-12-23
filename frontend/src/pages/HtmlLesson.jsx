import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowLeft, ChevronLeft, ChevronRight, FileCode2, RotateCw } from 'lucide-react';
import useStudyTimer from '../hooks/useStudyTimer';
import api from '../api/client';
import PageHeader from '../components/PageHeader';
import { useAuth } from '../context/AuthContext';
import { ResultActions, ResultNotice, useResultSaver } from '../components/ResultSaver';
import { scoreText } from '../utils/score';
import { NextLessonBar } from '../components/SiteBlocks';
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
const bridges = new WeakMap(); // cửa sổ khung bài học -> id file
const saving = {}; // id file -> lượt lưu đang chạy (lưu lần lượt, bản mới nhất ghi sau cùng)
let bridgeReady = false;
function listenBridge() {
  if (bridgeReady) return;
  bridgeReady = true;
  window.addEventListener('message', (e) => {
    const d = e.data;
    if (!d || d.hsk360 !== 'storage' || !d.data || typeof d.data !== 'object') return;
    const pageId = e.source && bridges.get(e.source);
    if (!pageId) return;
    saving[pageId] = (saving[pageId] || Promise.resolve())
      .then(() => {
        const put = () => api.put(`/html-pages/${pageId}/state`, { data: d.data });
        // Mạng chập chờn: thử lại 1 lần, không thì mất các câu vừa làm nếu học sinh thoát ngay sau đó.
        return put().catch((err) => (err?.response ? null : new Promise((r) => { setTimeout(r, 3000); }).then(put)));
      })
      .catch(() => {});
  });
}

/** Dùng ở nơi khác (phòng học online): ghi nhận khung để lưu dữ liệu file tự ghi của học viên. */
export function registerHtmlFrame(win, pageId) {
  if (!win) return;
  listenBridge();
  bridges.set(win, pageId);
}

/** Danh sách bài học HTML của 1 bài (khi có nhiều hơn 1). */
export function HtmlLessonList() {
  const { lessonId } = useParams();
  const [pages, setPages] = useState(null);
  const [latest, setLatest] = useState({}); // id phần -> { result mới nhất, số lần làm }
  const { user } = useAuth();

  useEffect(() => {
    api.get('/html-pages', { params: { lessonId } }).then((res) => setPages(res.data)).catch(() => setPages([]));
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

  if (pages && pages.length === 1) return <Navigate to={`/lessons/${lessonId}/html/${pages[0].id}`} replace />;

  return (
    <div>
      <PageHeader icon={FileCode2} color="#C2410C" title="Bài học tương tác" subtitle="Chọn phần muốn học" backTo={`/lessons/${lessonId}`} />
      {pages === null && <p className="empty-state">Đang tải...</p>}
      <div className="module-list">
        {pages?.map((p, i) => (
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
      {pages?.length === 0 && <p className="empty-state">Bài này chưa có bài học tương tác.</p>}
    </div>
  );
}

/** Xem 1 bài học HTML toàn màn hình, có chuyển nhanh sang phần trước/sau. */
export default function HtmlLessonViewer() {
  const { lessonId, pageId } = useParams();
  const [pages, setPages] = useState([]);
  const [src, setSrc] = useState('');
  const [error, setError] = useState('');
  const [frameLoaded, setFrameLoaded] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const iframeRef = useRef(null);
  const guard = useLeaveGuard({ iframeRef, frameKey: src, backTo: `/lessons/${lessonId}` });
  const [showNav, setShowNav] = useState(false); // tự mở thanh chuyển bài khi chưa làm xong
  useEffect(() => { setShowNav(false); }, [src, guard.done]);
  const { user } = useAuth();
  // Lưu từng lần làm vào "Lịch sử kết quả" (xem lại được điểm + bài làm), giống bài kiểm tra / đề thi.
  const saver = useResultSaver({ source: 'html', testId: pageId, iframeRef });
  const [last, setLast] = useState(null); // lần làm gần nhất đã lưu của phần này
  // Thời gian học thật cho "Hồ sơ học tập".
  useStudyTimer(lessonId, user);

  useEffect(() => {
    setLast(null);
    if (!user) return;
    api.get('/test-results')
      .then((res) => setLast(res.data.find((r) => r.source === 'html' && r.testId === pageId) || null))
      .catch(() => {});
  }, [pageId, user]);
  useEffect(() => {
    if (saver.state?.status === 'saved') setLast(saver.state.result);
  }, [saver.state]);

  // Đồng thời ghi điểm (dạng x/y) vào "Kết quả cuối bài" của bài học như trước.
  useEffect(() => {
    if (!user) return undefined;
    const onMessage = (e) => {
      if (!iframeRef.current || e.source !== iframeRef.current.contentWindow) return;
      const d = e.data;
      if (!d || d.hsk360 !== 'result' || typeof d.score !== 'number' || !d.max) return;
      api.post(`/progress/${lessonId}/html-result`, { htmlPageId: pageId, score: d.score, max: d.max }).catch(() => {});
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [lessonId, pageId, user]);

  useEffect(() => {
    api.get('/html-pages', { params: { lessonId } }).then((res) => setPages(res.data)).catch(() => {});
  }, [lessonId]);

  // Ghi nhận khung bài học vừa tạo để nhận dữ liệu file tự lưu (xem listenBridge).
  useEffect(() => {
    if (!src || !user || !iframeRef.current) return;
    listenBridge();
    bridges.set(iframeRef.current.contentWindow, pageId);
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
    <div className="html-viewer">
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
      {!user && src && (
        <div className="result-notice is-guest">
          <span>Chưa đăng nhập: vẫn làm bài và xem điểm được, nhưng không lưu điểm để xem lại sau. <Link to={`/login?next=${encodeURIComponent(`/lessons/${lessonId}/html/${pageId}`)}`}>Đăng nhập</Link></span>
        </div>
      )}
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
      <ResultNotice saver={saver} />
      {/* Thanh "Bài trước / Bài tiếp" nằm sát nút "Trang trước / Trang sau" của file, học sinh hay bấm nhầm:
          từ lúc mở bài tới khi có điểm thì cất đi, muốn chuyển bài phải bấm mở ra, và vẫn hỏi lại trước khi rời bài. */}
      {!guard.done && !showNav ? (
        <button type="button" className="html-viewer-switch" onClick={() => setShowNav(true)}>Chuyển sang bài khác</button>
      ) : (
      <div onClickCapture={(e) => {
        const a = e.target.closest('a');
        if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
        e.preventDefault();
        e.stopPropagation();
        guard.leaveTo(a.getAttribute('href'));
      }}>
        <NextLessonBar lessonId={lessonId} variant="footer" />
      </div>
      )}
      <LeaveLessonDialog guard={guard} />
    </div>
  );
}
