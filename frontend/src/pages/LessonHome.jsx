import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { BookOpen, ChevronRight, Mic, MonitorPlay, Timer, Trophy } from 'lucide-react';
import api from '../api/client';
import { assetUrl } from '../utils/assetUrl';
import { LESSON_MODULES } from '../constants/lessonModules';
import { useLessonAccess } from '../components/CourseGate';
import { useAuth } from '../context/AuthContext';
import { NextLessonBar } from '../components/SiteBlocks';
import { Cups, DoneMark, VideoRow, missingText } from '../components/LessonProgress';

/** Lời giới thiệu thu gọn 4 dòng (đủ đoạn tóm tắt mở đầu) để học viên vào bài được ngay; chữ đầy đủ vẫn nằm trong trang. */
function LessonIntro({ text }) {
  const ref = useRef(null);
  const [open, setOpen] = useState(false);
  const [long, setLong] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (el) setLong(el.scrollHeight > el.clientHeight + 2);
  }, [text]);
  return (
    <section className="card lesson-intro">
      <div ref={ref} className={open ? '' : 'lesson-intro-short'}>{text}</div>
      {long && (
        <button type="button" className="lesson-intro-more" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? 'Thu gọn' : 'Xem thêm'}
        </button>
      )}
    </section>
  );
}

/** Bài viết trên web có link tới bài học này (backend tự tìm). Không có thì không hiện gì. */
function RelatedArticles({ lessonId }) {
  const [items, setItems] = useState([]);
  useEffect(() => {
    let alive = true;
    setItems([]);
    api.get(`/lessons/${lessonId}/meta`).then((r) => { if (alive) setItems(r.data.articles || []); }).catch(() => {});
    return () => { alive = false; };
  }, [lessonId]);
  if (!items.length) return null;
  return (
    <section className="card" style={{ marginTop: 18 }}>
      <strong>Đọc thêm về bài này</strong>
      {items.map((a) => (
        <Link key={a.slug} to={`/bai-viet/${a.slug}`} style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 10, minHeight: 28 }}>
          <BookOpen size={18} style={{ flexShrink: 0 }} />{a.title}
        </Link>
      ))}
    </section>
  );
}

/** Bài hướng dẫn của 1 đề trong phòng thi (lesson.examId): học, luyện, trình chiếu ở đây; thi thử sang trang đề. */
const EXAM_STEPS = [
  { q: '?buoc=hoc', icon: BookOpen, label: 'Học cách làm', sub: 'Công thức, từ vựng và bài mẫu từng phần' },
  { q: '?buoc=luyen', icon: Mic, label: 'Luyện từng câu', sub: 'Ghi âm, nghe lại, xem gợi ý, không tính giờ' },
  { q: '?buoc=chieu', icon: MonitorPlay, label: 'Trình chiếu', sub: 'Giáo viên mở từng câu trên lớp' },
  { q: '', icon: Timer, label: 'Thi thử tính giờ', sub: 'Học xong rồi vào phòng thi làm đề' }
];

function ExamSteps({ examId }) {
  return EXAM_STEPS.map((s) => (
    <Link to={`/phong-thi/${examId}${s.q}`} key={s.label} className="module-row module-row-cta">
      <span className="module-row-icon"><s.icon size={22} /></span>
      <span className="module-row-body"><span className="module-row-label">{s.label}</span><span className="module-row-sub">{s.sub}</span></span>
      <ChevronRight size={22} className="module-row-chevron" />
    </Link>
  ));
}

export default function LessonHome() {
  const { lessonId } = useParams();
  const [data, setData] = useState(null);
  const [summary, setSummary] = useState(null);
  const [state, setState] = useState(null); // trạng thái bài trong lộ trình (chỉ khi đã đăng nhập)
  const trial = useLessonAccess()?.freeTrial;
  const { user } = useAuth();
  // Khách chưa đăng nhập (học thử, hoặc khoá mở toàn bộ OPEN_ACCESS) không vào được /levels (cần đăng nhập)
  // -> quay về trang giới thiệu khoá, nơi có đủ danh sách bài.
  const toCoursePage = trial || !user;

  // Từ trang đề hoặc bài khác sang: luôn xem từ đầu trang.
  useEffect(() => { window.scrollTo(0, 0); }, [lessonId]);

  useEffect(() => {
    api.get(`/lessons/${lessonId}/full`).then((res) => setData(res.data));
    api.get(`/progress/${lessonId}/summary`).then((res) => setSummary(res.data));
    setState(null);
    if (user) api.get(`/progress/${lessonId}/state`).then((res) => setState(res.data)).catch(() => {});
  }, [lessonId, user]);

  const lesson = data?.lesson;
  // Trang bài học chỉ còn "Bài học tương tác" (bài HTML), hiện khi bài có ít nhất 1 bài HTML.
  const counts = { html: data?.htmlPages?.length || 0 };
  const modules = data ? LESSON_MODULES.filter((m) => counts[m.key] > 0) : [];
  const htmlTarget = counts.html === 1 ? `html/${data.htmlPages[0].id}` : 'html';

  const done = !!summary && !summary.guest && typeof summary.scores?.html === 'number';

  return (
    <div>
      <Link to={!lesson ? '/' : toCoursePage ? `/courses/${lesson.levelId}` : `/levels/${lesson.levelId}`} className="top-back-link">
        {toCoursePage ? '← Về trang khoá học' : '← Danh sách bài học'}
      </Link>
      <h1 className="page-title">{lesson ? lesson.title : '...'}</h1>
      {state && state.parts.length > 0 && (
        <p className={`lesson-state ${state.done ? 'is-done' : ''}`}>
          {state.done ? <><DoneMark status="done" /> Đã học xong <Cups count={state.cups} /></> : missingText(state)}
        </p>
      )}

      {lesson?.videoUrl && <VideoRow lessonId={lessonId} watched={state?.parts.find((p) => p.kind === 'video')?.watched} step />}
      <div className="module-list" style={{ marginTop: 18 }}>
        {lesson?.examId && <ExamSteps examId={lesson.examId} />}
        {modules.map((m) => {
          const Icon = m.icon;
          const path = m.key === 'html' ? htmlTarget : m.path;
          return (
            <Link to={`/lessons/${lessonId}/${path}`} key={m.key} className="module-row module-row-cta">
              <span className="module-row-icon"><Icon size={22} /></span>
              <span className="module-row-body">
                <span className="module-row-label">{lesson?.videoUrl ? 'Bước 2: Làm bài tập' : m.label}</span>
                {counts[m.key] > 1 && <span className="module-row-sub">{counts[m.key]} mục</span>}
              </span>
              <ChevronRight size={22} className="module-row-chevron" />
            </Link>
          );
        })}
        {data && modules.length === 0 && !lesson?.videoUrl && !lesson?.examId && <p className="empty-state">Bài này chưa có bài học tương tác.</p>}
      </div>

      {lesson?.coverUrl && <img className="lesson-cover" src={assetUrl(lesson.coverUrl)} alt={`Ảnh bìa ${lesson.title}`} />}

      {lesson?.content && <LessonIntro key={lessonId} text={lesson.content} />}

      <RelatedArticles lessonId={lessonId} />

      <NextLessonBar lessonId={lessonId} hideNext={user?.role === 'student' && !!state && state.parts.length > 0 && !state.done} />

      {/* Chỉ hiện khi đã có điểm: chưa làm bài thì chưa có kết quả để xem. */}
      {done && (
        <Link to={`/lessons/${lessonId}/result`} className="btn-primary btn-block" style={{ display: 'flex', textAlign: 'center', marginTop: 18 }}>
          <Trophy size={17} />
          Xem kết quả cuối bài
        </Link>
      )}
    </div>
  );
}
