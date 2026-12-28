import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, Clock, FileQuestion, Headphones, Lock, MonitorPlay, PenLine, RotateCcw } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import MockQuestion, { MxAudio, SKILL_LABELS } from '../components/MockQuestion';
import { AudioBar, PassageCard } from '../components/MockTools';
import TeachPanel, { WholeExam, sectionText, useTeach, withSample } from '../components/TeachPanel';
import { Rubric, parseRubric } from '../components/StudyText';
import { clock, flatten } from './MockExamRoom';
import { formatTime } from '../utils/score';
import { EXAM_LEVELS, levelById } from '../constants/examLevels';
import ExamFold from '../components/ExamFold';
import { PrepLevels, useReviewExams } from './ExamPrep';
import '../styles/mockExam.css';

/** Thẻ 1 đề trong danh sách. */
function ExamCard({ e, user }) {
  return (
    <Link to={user || e.free ? `/phong-thi/${e.id}` : `/login?next=${encodeURIComponent(`/phong-thi/${e.id}`)}`} className="mx-card">
      <div className="mx-card-top">
        {e.hskLabel && <span className="mx-tag">{e.hskLabel}</span>}
        {e.free ? <span className="mx-tag free">Miễn phí</span>
          : e.locked ? <span className="mx-tag lock"><Lock size={11} /> {e.courseName || 'Học viên khoá học'}</span>
            : e.courseName && <span className="mx-tag lock">{e.courseName}</span>}
      </div>
      <h3>{e.title}</h3>
      <div className="mx-card-meta">
        {e.kind === 'html' ? <span><FileQuestion size={14} /> Đề tương tác</span> : <span><FileQuestion size={14} /> {e.timedCount ?? e.questionCount} câu</span>}
        {e.kind !== 'html' && <span><Clock size={14} /> {e.durationMinutes} phút</span>}
      </div>
      <div className="mx-card-meta">{e.kind === 'html' ? (e.description || '').slice(0, 80) : e.sections.map((s) => SKILL_LABELS[s.skill]).filter((v, i, a) => a.indexOf(v) === i).join(' · ')}</div>
      <div className="mx-card-best">
        {e.best ? (
          <>
            <span>{e.attempts} lần thi · cao nhất</span>
            <b className={e.best.passed ? 'mx-pass' : 'mx-fail'}>{e.best.score}/{e.best.max}</b>
          </>
        ) : <span>{e.locked ? (user ? 'Cần mở khoá để làm' : 'Đăng nhập để làm') : (user ? 'Chưa thi lần nào' : 'Thi thử ngay, không cần tài khoản')}</span>}
      </div>
    </Link>
  );
}

const ROOM_INFO = {
  hsk: { title: 'Phòng thi HSK', sub: 'Nghe · Đọc · Viết' },
  hskk: { title: 'Phòng thi HSKK', sub: 'Nghe và nhắc lại · Nhìn tranh nói · Trả lời câu hỏi' },
  on: { title: 'Ôn đề trước khi thi', sub: 'Làm trước trên file bài tập từng đề' }
};
// Mục đang mở nằm trên địa chỉ (?phong=hsk|hskk|on, &nhom=hsk|hskk của mục ôn đề) để bấm quay lại vẫn đúng chỗ.
const fromUrl = (key, allowed) => { const v = new URLSearchParams(window.location.search).get(key); return allowed.includes(v) ? v : ''; };

/** Bên trong mục Phòng thi HSK / HSKK: các cấp của phòng đó. */
function RoomLevels({ room, items, error, user }) {
  if (!items) return <p className="empty-state">{error || 'Đang tải…'}</p>;
  const others = items.filter((e) => e.room === room && !levelById(e.examLevel));
  return (
    <>
      <div className="mx-level-grid">
        {EXAM_LEVELS.filter((l) => l.room === room).map((l) => {
          const list = items.filter((e) => e.examLevel === l.id);
          const done = list.filter((e) => e.best).length;
          return (
            <Link key={l.id} to={`/phong-thi/cap/${l.id}`} className={`mx-level-card ${list.length ? '' : 'empty'}`}>
              <span className="mx-level-badge">{l.label.replace(/^HSKK? /, '')}</span>
              <div>
                <b>{l.label}</b>
                <span>{l.hint}</span>
                <em>{list.length ? `${list.length} đề${done ? ` · đã làm ${done}` : ''}` : 'Sắp có đề'}</em>
              </div>
            </Link>
          );
        })}
      </div>
      {others.length > 0 && (
        <>
          <h2 style={{ fontSize: 17, margin: '22px 0 10px' }}>Đề khác</h2>
          <div className="mx-grid">{others.map((e) => <ExamCard key={e.id} e={e} user={user} />)}</div>
        </>
      )}
    </>
  );
}

/**
 * Phòng thi ảo: /phong-thi = chọn phòng HSK 1–6 hoặc HSKK 1–6; /phong-thi/cap/:levelId = các đề của 1 phòng.
 */
export default function MockExams() {
  const { user } = useAuth();
  const { levelId } = useParams();
  const navigate = useNavigate();
  const level = levelById(levelId);
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  const [skill, setSkill] = useState('');
  const [room, setRoom] = useState(() => (level ? level.room : fromUrl('phong', Object.keys(ROOM_INFO))));
  const [group, setGroup] = useState(() => fromUrl('nhom', ['hsk', 'hskk']));
  const { items: review, error: reviewError } = useReviewExams();

  useEffect(() => {
    api.get('/mock-exams').then((r) => setItems(r.data)).catch(() => setError('Không tải được danh sách đề, vui lòng thử lại.'));
  }, []);
  useEffect(() => { if (level) setRoom(level.room); setSkill(''); }, [levelId]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    document.title = level ? `Phòng thi ảo ${level.label} – Đề thi thử ${level.label} online | HSK360` : 'Phòng thi ảo HSK, HSKK – Thi thử online như thi thật | HSK360';
  }, [level]);

  const all = items || [];
  const inLevel = level ? all.filter((e) => e.examLevel === level.id) : [];
  const shown = inLevel.filter((e) => !skill || e.sections.some((s) => s.skill === skill));
  const toggleRoom = (r) => { const next = room === r ? '' : r; setRoom(next); setGroup(''); navigate(next ? `/phong-thi?phong=${next}` : '/phong-thi', { replace: true }); };
  const toggleGroup = (g) => { setGroup(g); navigate(`/phong-thi?phong=on${g ? `&nhom=${g}` : ''}`, { replace: true }); };
  const canPrep = level && (review || []).some((e) => e.examLevel === level.id);

  return (
    <div className="container mx-scope" style={{ paddingBottom: 40 }}>
      <div className="mx-hero">
        <h1><MonitorPlay size={24} style={{ verticalAlign: -4, marginRight: 8 }} />{level ? `Phòng thi ${level.label}` : 'Phòng thi ảo HSK · HSKK'}</h1>
        <p>{level ? `Đề thi thử ${level.label} online: có đồng hồ, kiểm tra ${level.room === 'hskk' ? 'tai nghe và micro' : 'tai nghe'} trước khi thi, chấm điểm ngay.` : 'Thi thử trên máy như thi thật: kiểm tra tai nghe và micro, có đồng hồ, chấm điểm ngay, lưu kết quả từng lần thi.'}</p>
        <ul><li>✓ Đủ phần Nghe, Nói, Đọc, Viết</li><li>✓ Ghi âm và nghe lại giọng mình</li><li>✓ Xem lại đáp án và lời giải</li><li>✓ Theo dõi điểm qua các lần thi</li></ul>
      </div>
      {level && <Link to={`/phong-thi?phong=${level.room}`} className="top-back-link" style={{ marginBottom: 10, display: 'inline-flex' }}><ArrowLeft size={14} /> Tất cả phòng {level.room === 'hskk' ? 'HSKK' : 'HSK'}</Link>}
      {!level && Object.keys(ROOM_INFO).map((r) => (
        <ExamFold key={r} id={r} title={ROOM_INFO[r].title} sub={ROOM_INFO[r].sub} open={room === r} onToggle={() => toggleRoom(r)}>
          {r === 'on'
            ? <PrepLevels items={review} error={reviewError} group={group} onGroup={toggleGroup} />
            : <RoomLevels room={r} items={items} error={error} user={user} />}
        </ExamFold>
      ))}
      {level && error && <p className="empty-state">{error}</p>}
      {level && !items && !error && <p className="empty-state">Đang tải…</p>}

      {items && level && (
        <>
          {canPrep && <p className="mx-prep-link">Chưa sẵn sàng? <Link to={`/phong-thi/on/${level.id}`}>Ôn {level.label} trước khi thi</Link></p>}
          {level.room === 'hsk' && <div className="mx-skill-tabs">
            <button type="button" className={!skill ? 'active' : ''} onClick={() => setSkill('')}>Tất cả kỹ năng</button>
            <button type="button" className={skill === 'nghe' ? 'active' : ''} onClick={() => setSkill('nghe')}><Headphones size={15} /> Nghe</button>
            <button type="button" className={skill === 'doc' ? 'active' : ''} onClick={() => setSkill('doc')}><BookOpen size={15} /> Đọc</button>
            <button type="button" className={skill === 'viet' ? 'active' : ''} onClick={() => setSkill('viet')}><PenLine size={15} /> Viết</button>
          </div>}
          {!shown.length && <p className="empty-state">Phòng {level.label} chưa có đề{skill ? ' cho kỹ năng này' : ''}. Đề mới sẽ được cập nhật sớm.</p>}
          <div className="mx-grid">{shown.map((e) => <ExamCard key={e.id} e={e} user={user} />)}</div>
          <div className="mx-level-strip">
            {EXAM_LEVELS.filter((l) => l.room === level.room).map((l) => (
              <Link key={l.id} to={`/phong-thi/cap/${l.id}`} className={l.id === level.id ? 'active' : ''}>{l.label}</Link>
            ))}
          </div>
        </>
      )}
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
  return <ResultView data={data} history={history} onUpdate={(patch) => setData((d) => ({ ...d, ...patch }))} />;
}

/** Nội dung trang kết quả (dùng cho cả học viên đăng nhập và khách thi thử). */
/** Ô chấm điểm của giáo viên dưới 1 câu nói / câu viết. */
function GradeBox({ q, r, value, onChange }) {
  const max = q.points || 1;
  const rubric = parseRubric(q.criteria);
  // Phiếu tiêu chí có tổng khác điểm tối đa của câu thì quy đổi về điểm của câu.
  const full = rubric.reduce((n, x) => n + x.max, 0);
  const setParts = (parts) => onChange({ ...value, parts, points: parts.some((n) => n !== null) ? String(Math.round((parts.reduce((n, x) => n + (x || 0), 0) / full) * max * 2) / 2) : '' });
  return (
    <div className="mx-grade">
      {rubric.length > 0 && <div style={{ flexBasis: '100%' }}><Rubric items={rubric} parts={value.parts} onChange={setParts} /></div>}
      <b>Chấm:</b>
      <input type="number" min="0" max={max} step="0.5" placeholder={`0–${max}`} value={value.points} onChange={(e) => onChange({ ...value, points: e.target.value, parts: undefined })} />
      <span>/ {max} điểm</span>
      <input type="text" placeholder="Nhận xét cho học viên (không bắt buộc)" value={value.comment} onChange={(e) => onChange({ ...value, comment: e.target.value })} />
      {r.by === 'ai' && <span style={{ fontSize: 15, color: 'var(--ink-soft)' }}>(đang là điểm AI, sửa để ghi đè)</span>}
    </div>
  );
}

export function ResultView({ data, history = [], guest = false, onRetry, onUpdate }) {
  const { user } = useAuth();
  const staff = !guest && (user?.role === 'admin' || user?.role === 'teacher');
  const [filter, setFilter] = useState('all');
  const teach = useTeach(data.exam);
  const [marks, setMarks] = useState({});
  const [busy, setBusy] = useState('');
  const [note, setNote] = useState('');
  const needsGrade = (q) => q.type === 'speak' || (q.type === 'text' && !q.answer);

  useEffect(() => {
    const m = {};
    flatten(data?.exam?.sections || []).forEach((f) => {
      const r = data.results?.[f.q.id];
      if (needsGrade(f.q)) m[f.q.id] = { points: typeof r?.points === 'number' ? String(r.points) : '', comment: r?.comment || '', parts: r?.parts };
    });
    setMarks(m);
  }, [data]);

  const saveMarks = async () => {
    setBusy('save'); setNote('');
    try {
      const { data: d } = await api.put(`/mock-exams/attempts/${data.id}/grade`, { scores: marks });
      onUpdate && onUpdate(d);
      setNote('Đã lưu điểm.');
    } catch (e) { setNote(e?.response?.data?.error || 'Lưu điểm thất bại.'); }
    setBusy('');
  };
  const aiGrade = async () => {
    setBusy('ai'); setNote('AI đang nghe và chấm, có thể mất 10–30 giây…');
    try {
      const { data: d } = await api.post(`/mock-exams/attempts/${data.id}/ai-grade`, {});
      onUpdate && onUpdate(d);
      setNote(`AI đã chấm ${d.graded} câu.${d.errors?.length ? ` ${d.errors.length} câu lỗi.` : ''} Giáo viên vẫn sửa được điểm.`);
    } catch (e) { setNote(e?.response?.data?.error || 'AI chấm chưa được.'); }
    setBusy('');
  };
  const flat = useMemo(() => flatten(data?.exam?.sections || []), [data]);

  const res = (f) => data.results[f.q.id] || { given: '', correct: false };
  const speakCount = flat.filter((f) => f.q.type === 'speak').length;
  const gradeCount = flat.filter((f) => needsGrade(f.q)).length;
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
          <div style={{ color: 'var(--ink-soft)', fontSize: 15, fontWeight: 700 }}>TỔNG ĐIỂM</div>
          <div className="mx-score-num">{data.score}<small>/{data.max}</small></div>
          {data.max === 0 || data.pendingCount > 0
            ? <span className="mx-verdict" style={{ background: 'var(--gold-soft)', color: 'var(--gold)' }}>{guest ? `CHƯA TÍNH ${data.pendingCount} CÂU TỰ LUẬN` : `CÒN ${data.pendingCount} CÂU CHỜ CHẤM`}</span>
            : <span className={`mx-verdict ${data.passed ? 'pass' : 'fail'}`}>{data.passed ? 'ĐẠT' : 'CHƯA ĐẠT'}</span>}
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

      {staff && gradeCount > 0 && (
        <div className="mx-guest-note" style={{ background: '#F0FDF4', borderColor: '#BBF7D0' }}>
          <div>
            <b>Chấm bài nói / viết{data.studentName ? ` của ${data.studentName}` : ''}:</b> nghe lại ghi âm bên dưới, nhập điểm rồi bấm "Lưu điểm".
            {speakCount > 0 && ' Không có giáo viên chấm thì bấm "AI chấm".'}
            {note && <div style={{ marginTop: 6, fontWeight: 600 }}>{note}</div>}
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {speakCount > 0 && (
              <button type="button" className="btn-secondary" onClick={aiGrade} disabled={!!busy || data.aiReady === false} title={data.aiReady === false ? 'Chưa đặt OPENAI_API_KEY trên máy chủ' : ''}>
                {busy === 'ai' ? 'AI đang chấm…' : 'AI chấm'}
              </button>
            )}
            <button type="button" className="btn-primary" onClick={saveMarks} disabled={!!busy}>{busy === 'save' ? 'Đang lưu…' : 'Lưu điểm'}</button>
          </div>
        </div>
      )}
      {!staff && !guest && data.pendingCount > 0 && (
        <div className="mx-guest-note"><div><b>{data.pendingCount} câu đang chờ giáo viên chấm.</b> Điểm tổng sẽ cập nhật khi chấm xong.</div></div>
      )}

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
          <WholeExam teach={teach} />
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
                    {f.section.audioUrl && (f.section.audioEnd
                      ? <AudioBar src={f.section.audioUrl} start={f.section.audioStart} end={f.section.audioEnd} transcript={f.section.transcript} />
                      : <div style={{ margin: '8px 0' }}><MxAudio src={f.section.audioUrl} /></div>)}
                    <PassageCard section={f.section} study={f.section.audioUrl ? '' : sectionText(f.section, teach)} />
                  </>
                )}
                <MockQuestion
                  number={f.index + 1}
                  question={withSample(f.q, teach)}
                  section={f.section}
                  review={res(f)}
                  showClip
                  gradeSlot={staff && needsGrade(f.q) && marks[f.q.id] ? (
                    <GradeBox q={f.q} r={res(f)} value={marks[f.q.id]} onChange={(v) => setMarks((m) => ({ ...m, [f.q.id]: v }))} />
                  ) : null}
                />
                <TeachPanel teach={teach} question={f.q} section={f.section} open inReview />
              </div>
            ))}
          </div>
        </>
      ) : <p className="empty-state">Đề thi này đã bị xoá nên không xem lại được từng câu.</p>}
    </div>
  );
}

