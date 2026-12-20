import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, Clock, FileQuestion, Headphones, Lock, Mic, MonitorPlay, PenLine, RotateCcw } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import MockQuestion, { MxAudio, SKILL_LABELS } from '../components/MockQuestion';
import { clock, flatten } from './MockExamRoom';
import { formatTime } from '../utils/score';
import '../styles/mockExam.css';

/** Danh sách đề trong phòng thi ảo, lọc theo cấp độ HSK. */
export default function MockExams() {
  const { user } = useAuth();
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('');
  const [skill, setSkill] = useState('');

  useEffect(() => {
    api.get('/mock-exams').then((r) => setItems(r.data)).catch(() => setError('Không tải được danh sách đề, vui lòng thử lại.'));
  }, []);

  const labels = useMemo(() => [...new Set((items || []).map((e) => e.hskLabel).filter(Boolean))], [items]);
  const shown = (items || []).filter((e) => (!filter || e.hskLabel === filter) && (!skill || e.sections.some((s) => s.skill === skill)));

  return (
    <div className="container mx-scope" style={{ paddingBottom: 40 }}>
      <div className="mx-hero">
        <h1><MonitorPlay size={24} style={{ verticalAlign: -4, marginRight: 8 }} />Phòng thi ảo HSK</h1>
        <p>Thi thử trên máy như thi thật: có đồng hồ, chấm điểm ngay, lưu kết quả từng lần thi.</p>
        <ul><li>✓ Đủ phần Nghe, Đọc, Viết</li><li>✓ Xem lại đáp án và lời giải</li><li>✓ Theo dõi điểm qua các lần thi</li></ul>
      </div>
      <div className="mx-skill-tabs">
        <button type="button" className={!skill ? 'active' : ''} onClick={() => setSkill('')}>Tất cả kỹ năng</button>
        <button type="button" className={skill === 'nghe' ? 'active' : ''} onClick={() => setSkill('nghe')}><Headphones size={15} /> Nghe</button>
        <button type="button" className={skill === 'noi' ? 'active' : ''} onClick={() => setSkill('noi')}><Mic size={15} /> Nói</button>
        <button type="button" className={skill === 'doc' ? 'active' : ''} onClick={() => setSkill('doc')}><BookOpen size={15} /> Đọc</button>
        <button type="button" className={skill === 'viet' ? 'active' : ''} onClick={() => setSkill('viet')}><PenLine size={15} /> Viết</button>
      </div>
      {labels.length > 1 && (
        <div className="mx-filter">
          <button type="button" className={`tab-btn ${!filter ? 'active' : ''}`} onClick={() => setFilter('')}>Tất cả</button>
          {labels.map((l) => (
            <button key={l} type="button" className={`tab-btn ${filter === l ? 'active' : ''}`} onClick={() => setFilter(l)}>{l}</button>
          ))}
        </div>
      )}
      {error && <p className="empty-state">{error}</p>}
      {!items && !error && <p className="empty-state">Đang tải…</p>}
      {items && !shown.length && <p className="empty-state">Chưa có đề thi nào. Đề mới sẽ được cập nhật sớm.</p>}
      <div className="mx-grid">
        {shown.map((e) => (
          <Link key={e.id} to={user || e.free ? `/phong-thi/${e.id}` : `/login?next=${encodeURIComponent(`/phong-thi/${e.id}`)}`} className="mx-card">
            <div className="mx-card-top">
              {e.hskLabel && <span className="mx-tag">{e.hskLabel}</span>}
              {e.free ? <span className="mx-tag free">Miễn phí</span>
                : e.locked ? <span className="mx-tag lock"><Lock size={11} /> {e.courseName || 'Học viên khoá học'}</span>
                  : e.courseName && <span className="mx-tag lock">{e.courseName}</span>}
            </div>
            <h3>{e.title}</h3>
            <div className="mx-card-meta">
              <span><FileQuestion size={14} /> {e.questionCount} câu</span>
              <span><Clock size={14} /> {e.durationMinutes} phút</span>
            </div>
            <div className="mx-card-meta">{e.sections.map((s) => SKILL_LABELS[s.skill]).filter((v, i, a) => a.indexOf(v) === i).join(' · ')}</div>
            <div className="mx-card-best">
              {e.best ? (
                <>
                  <span>{e.attempts} lần thi · cao nhất</span>
                  <b className={e.best.passed ? 'mx-pass' : 'mx-fail'}>{e.best.score}/{e.best.max}</b>
                </>
              ) : <span>{e.locked ? (user ? 'Cần mở khoá để làm' : 'Đăng nhập để làm') : (user ? 'Chưa thi lần nào' : 'Thi thử ngay, không cần tài khoản')}</span>}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

/** Kết quả 1 lượt thi: điểm tổng, điểm từng phần, xem lại từng câu với đáp án. */
export function MockExamResult() {
  const { attemptId } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [history, setHistory] = useState([]);

  useEffect(() => {
    setData(null);
    api.get(`/mock-exams/attempts/${attemptId}`).then((r) => {
      setData(r.data);
      api.get('/mock-exams/attempts/mine', { params: { examId: r.data.examId } }).then((h) => setHistory(h.data)).catch(() => {});
    }).catch(() => setError('Không tìm thấy kết quả bài thi.'));
  }, [attemptId]);

  if (error) return <div className="container"><p className="empty-state">{error}</p></div>;
  if (!data) return <div className="container"><p className="empty-state">Đang tải…</p></div>;
  return <ResultView data={data} history={history} />;
}

/** Nội dung trang kết quả (dùng cho cả học viên đăng nhập và khách thi thử). */
export function ResultView({ data, history = [], guest = false, onRetry }) {
  const [filter, setFilter] = useState('all');
  const flat = useMemo(() => flatten(data?.exam?.sections || []), [data]);

  const res = (f) => data.results[f.q.id] || { given: '', correct: false };
  const shown = flat.filter((f) => {
    const r = res(f);
    if (filter === 'wrong') return r.correct === false;
    if (filter === 'right') return r.correct === true;
    return true;
  });
  const wrongCount = flat.filter((f) => res(f).correct === false).length;
  const minutes = clock(data.timeSpent);

  return (
    <div className="container mx-scope" style={{ paddingBottom: 40 }}>
      <Link to="/phong-thi" className="top-back-link"><ArrowLeft size={14} /> Phòng thi ảo</Link>
      <h1 style={{ margin: '8px 0 16px', fontSize: 22 }}>{data.examTitle}</h1>
      <div className="mx-result-head">
        <div className="mx-score">
          <div style={{ color: 'var(--ink-soft)', fontSize: 13, fontWeight: 700 }}>TỔNG ĐIỂM</div>
          <div className="mx-score-num">{data.score}<small>/{data.max}</small></div>
          <span className={`mx-verdict ${data.passed ? 'pass' : 'fail'}`}>{data.passed ? 'ĐẠT' : 'CHƯA ĐẠT'}</span>
          <div className="mx-score-sub">Làm trong {minutes} · nộp lúc {formatTime(data.submittedAt)}</div>
          <div className="mx-intro-actions" style={{ marginTop: 14 }}>
            {onRetry
              ? <button type="button" className="btn-secondary" onClick={onRetry}><RotateCcw size={14} /> Thi lại</button>
              : <Link to={`/phong-thi/${data.examId}`} className="btn-secondary"><RotateCcw size={14} /> Thi lại</Link>}
          </div>
        </div>
        <div className="mx-secs">
          {data.sections.map((s) => (
            <div key={s.id}>
              <div className="mx-sec-row-top">
                {s.title} · {SKILL_LABELS[s.skill] || ''}
                <span>{s.rawMax ? `${s.correct}/${s.total} câu đúng · ${s.scaled}/100` : `${s.pending} câu chờ chấm`}</span>
              </div>
              <div className="mx-bar-track"><div style={{ width: `${s.rawMax ? s.scaled : 0}%` }} /></div>
            </div>
          ))}
        </div>
      </div>

      {guest && (
        <div className="mx-guest-note">
          <div><b>Điểm này chưa được lưu.</b> Đăng nhập (hoặc đăng ký miễn phí bằng Google) để lưu điểm từng lần thi, theo dõi tiến bộ và mở thêm đề.</div>
          <Link to={`/login?next=${encodeURIComponent('/phong-thi')}`} className="btn-primary">Đăng nhập để lưu điểm</Link>
        </div>
      )}

      {history.length > 1 && (
        <section className="result-group">
          <h2 style={{ fontSize: 16 }}>Các lần thi đề này</h2>
          <table className="mx-table">
            <tbody>
              {history.map((h, i) => (
                <tr key={h.id} style={h.id === data.id ? { background: '#EFF6FF' } : undefined}>
                  <td>Lần {history.length - i}</td>
                  <td>{formatTime(h.submittedAt)}</td>
                  <td><b className={h.passed ? 'mx-pass' : 'mx-fail'}>{h.score}/{h.max}</b></td>
                  <td>{h.id !== data.id && <Link to={`/phong-thi/ket-qua/${h.id}`}>Xem</Link>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {data.exam ? (
        <>
          <h2 style={{ fontSize: 18, margin: '24px 0 10px' }}>Xem lại bài làm</h2>
          <div className="mx-review-filter">
            <button type="button" className={`tab-btn ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>Tất cả ({flat.length})</button>
            <button type="button" className={`tab-btn ${filter === 'wrong' ? 'active' : ''}`} onClick={() => setFilter('wrong')}>Câu sai ({wrongCount})</button>
            <button type="button" className={`tab-btn ${filter === 'right' ? 'active' : ''}`} onClick={() => setFilter('right')}>Câu đúng</button>
          </div>
          <div className="mx-review-list">
            {shown.map((f, i) => (
              <div key={f.q.id}>
                {(i === 0 || shown[i - 1].sectionIndex !== f.sectionIndex) && (
                  <>
                    <h3 className="mx-review-sec">{f.section.title}{f.section.instruction ? ` · ${f.section.instruction}` : ''}</h3>
                    {f.section.audioUrl && <div style={{ margin: '8px 0' }}><MxAudio src={f.section.audioUrl} /></div>}
                  </>
                )}
                <MockQuestion number={f.index + 1} question={f.q} section={f.section} review={res(f)} />
              </div>
            ))}
          </div>
        </>
      ) : <p className="empty-state">Đề thi này đã bị xoá nên không xem lại được từng câu.</p>}
    </div>
  );
}

