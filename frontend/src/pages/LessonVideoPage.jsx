import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, List, X } from 'lucide-react';
import api from '../api/client';
import Logo from '../components/Logo';
import LessonVideo from '../components/LessonVideo';
import { RoadmapList } from '../components/LessonProgress';
import { loadLessonNav } from '../components/SiteBlocks';
import { useAuth } from '../context/AuthContext';
import useStudyTimer from '../hooks/useStudyTimer';

const SEND_EVERY = 10000;

/** Màn hình xem video bài giảng: video lớn ở giữa, danh sách bài học và chuyển bài ở thanh trên. */
export default function LessonVideoPage() {
  const { lessonId } = useParams();
  const { user } = useAuth();
  const [lesson, setLesson] = useState(null);
  const [state, setState] = useState(null);
  const [nav, setNav] = useState(null);
  const [course, setCourse] = useState(null);
  const [listOpen, setListOpen] = useState(false);
  const known = useRef(new Set()); // đoạn đã ghi nhận trong lần mở trang này
  const waiting = useRef([]);
  useStudyTimer(lessonId, user);

  useEffect(() => {
    let alive = true;
    setLesson(null); setState(null); setNav(null); setListOpen(false);
    known.current = new Set();
    waiting.current = [];
    api.get(`/lessons/${lessonId}`).then((res) => { if (alive) setLesson(res.data); }).catch(() => { if (alive) setLesson({}); });
    loadLessonNav(lessonId).then((n) => { if (alive) setNav(n); }).catch(() => {});
    if (user) {
      api.get(`/progress/${lessonId}/state`).then((res) => { if (alive) setState(res.data); }).catch(() => {});
    }
    return () => { alive = false; };
  }, [lessonId, user]);

  // Gửi các đoạn vừa xem: 10 giây 1 lần, và khi rời trang / chuyển ứng dụng.
  useEffect(() => {
    if (!user) return undefined;
    let alive = true;
    const flush = () => {
      if (!waiting.current.length) return;
      const parts = waiting.current;
      waiting.current = [];
      api.post(`/progress/${lessonId}/video`, { parts })
        .then((res) => { if (alive) setState(res.data); })
        .catch(() => { if (alive) waiting.current.push(...parts); }); // mất mạng: lần sau gửi lại
    };
    const timer = setInterval(flush, SEND_EVERY);
    document.addEventListener('visibilitychange', flush);
    return () => { flush(); alive = false; clearInterval(timer); document.removeEventListener('visibilitychange', flush); };
  }, [lessonId, user]);

  const onWatched = useCallback((parts) => {
    parts.forEach((p) => { if (!known.current.has(p)) { known.current.add(p); waiting.current.push(p); } });
  }, []);

  const openList = () => {
    setListOpen(true);
    api.get('/progress/roadmap', { params: { levelId: lesson.levelId } }).then((res) => setCourse(res.data.courses[0] || null)).catch(() => {});
  };
  useEffect(() => {
    if (!listOpen) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setListOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [listOpen]);

  if (lesson && !lesson.videoUrl) return <Navigate to={`/lessons/${lessonId}`} replace />;

  const video = state?.parts.find((p) => p.kind === 'video');
  const hasPractice = state ? state.parts.some((p) => p.kind === 'html') : true;
  const list = course && (course.lessons.some((l) => l.id === lessonId) || !course.workbook.some((l) => l.id === lessonId) ? course.lessons : course.workbook);

  return (
    <div className="lv-page">
      <header className="lv-bar">
        <Link to={`/lessons/${lessonId}`} className="lv-back" aria-label="Về trang bài học"><ArrowLeft size={18} /></Link>
        <span className="lv-logo"><Logo size="sm" /></span>
        {user
          ? <button type="button" className="lv-list-btn" onClick={openList} disabled={!lesson}><List size={18} /> Danh sách bài học</button>
          : <Link to={nav?.courseHref || '/courses'} className="lv-list-btn"><List size={18} /> Danh sách bài học</Link>}
        <span className="lv-title">{nav?.courseName && <span>{nav.courseName} <ChevronRight size={14} /> </span>}<b>{lesson?.title}</b></span>
        <nav className="lv-nav" aria-label="Chuyển bài">
          {nav?.prev && <Link to={`/lessons/${nav.prev.id}`}><ChevronLeft size={17} /> Bài trước</Link>}
          {state?.done && nav?.next && <Link to={`/lessons/${nav.next.id}`} className="is-next">Bài tiếp <ChevronRight size={17} /></Link>}
        </nav>
      </header>

      <main className="lv-stage">
        {lesson ? <LessonVideo key={lesson.videoUrl} url={lesson.videoUrl} title={lesson.title} onWatched={user ? onWatched : undefined} /> : <p>Đang tải video...</p>}
      </main>

      <footer className="lv-foot">
        <span>
          {!user && 'Đăng nhập để lưu lại phần video bạn đã xem.'}
          {video && (video.done ? 'Bạn đã xem xong video này.' : `Đã xem ${video.watched}%.${video.optional ? '' : ' Cần xem từ 90% để tính xong bài.'}`)}
        </span>
        {hasPractice && <Link to={`/lessons/${lessonId}/html`} className={video?.done || !user ? 'btn-primary' : 'btn-secondary'}>Làm bài tập <ArrowRight size={16} /></Link>}
      </footer>

      {listOpen && (
        <div className="lv-drawer-back" onClick={() => setListOpen(false)}>
          <aside className="lv-drawer" role="dialog" aria-modal="true" aria-label="Danh sách bài học" onClick={(e) => e.stopPropagation()}>
            <div className="lv-drawer-head">
              <b>{course ? `${course.name}: ${course.done}/${course.total} bài đã xong` : 'Danh sách bài học'}</b>
              <button type="button" onClick={() => setListOpen(false)} aria-label="Đóng danh sách" autoFocus><X size={20} /></button>
            </div>
            {list ? <RoadmapList lessons={list} currentId={lessonId} /> : <p className="empty-state">Đang tải...</p>}
          </aside>
        </div>
      )}
    </div>
  );
}
