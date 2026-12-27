import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Clock, Headphones, ListChecks, Lock, LogOut, MonitorPlay, Star, X } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import MockQuestion, { OptionBank, SKILL_LABELS } from '../components/MockQuestion';
import ExamAudio, { unlockExamAudio } from '../components/ExamAudio';
import ZaloAdminNote from '../components/ZaloAdminNote';
import DeviceCheck from '../components/DeviceCheck';
import { levelById } from '../constants/examLevels';
import { ResultView } from './MockExams';
import { GuestNotice, ResultActions, ResultNotice, useResultSaver } from '../components/ResultSaver';
import { API_BASE, sandboxFor } from './HtmlLesson';
import MockPractice from './MockPractice';
import MockPresent from './MockPresent';
import MockGuide from './MockGuide';
import ExamStrategy from './ExamStrategy';
import { AudioBar, FontButtons, PassageCard, useFontScale } from '../components/MockTools';
import '../styles/mockExam.css';

const pad = (n) => String(n).padStart(2, '0');
export const clock = (sec) => {
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600);
  return h ? `${h}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}` : `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;
};

const SKILL_CN = { nghe: '听力', doc: '阅读', viet: '书写', noi: '口语' };

/** Danh sách câu bên trái (dùng cả khi làm bài lẫn khi xem lại). */
export function QuestionNav({ sections, flat, current, onPick, stateOf, open, onClose }) {
  const [collapsed, setCollapsed] = useState({});
  return (
    <aside className={`mx-panel mx-nav ${open ? 'open' : ''}`}>
      <div className="mx-nav-head">
        <ListChecks size={16} /> Danh sách câu hỏi
        <button type="button" className="mx-nav-close" onClick={onClose} aria-label="Đóng"><X size={18} /></button>
      </div>
      <div className="mx-nav-scroll">
        {sections.map((s, si) => {
          const items = flat.filter((f) => f.sectionIndex === si);
          if (!items.length) return null;
          const isOpen = !collapsed[s.id];
          return (
            <div key={s.id} className="mx-nav-sec">
              <button type="button" onClick={() => setCollapsed((c) => ({ ...c, [s.id]: isOpen }))}>
                <span>{s.title}{!s.part && <small>{SKILL_LABELS[s.skill] || ''}</small>}</span>
                {isOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
              </button>
              {isOpen && (
                <div className="mx-nav-items">
                  {items.map((f) => {
                    const st = stateOf(f);
                    return (
                      <button key={f.q.id} type="button" className={`mx-nav-item ${st.cls} ${f.index === current ? 'active' : ''}`} onClick={() => onPick(f.index)}>
                        <span className="dot" /> Câu {f.index + 1}
                        {st.flag !== undefined && <Star size={13} className={`flag ${st.flag ? 'on' : ''}`} fill={st.flag ? 'currentColor' : 'none'} />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </aside>
  );
}

export const flatten = (sections) => {
  const flat = [];
  sections.forEach((s, si) => (s.questions || []).forEach((q) => flat.push({ q, section: s, sectionIndex: si, index: flat.length })));
  return flat;
};

/** Số thứ tự câu đầu tiên của kỹ năng đang thi. */
const firstOfStage = (exam, index) => flatten(exam.sections).find((f) => f.section.skill === exam.stages[index].skill)?.index || 0;

/** Màn hình trước khi bắt đầu: thông tin đề, luật thi, nút Bắt đầu / Làm tiếp. */
function Intro({ info, onStart, onPractice, onPresent, onGuide, busy, error, guest }) {
  const navigate = useNavigate();
  const level = levelById(info.examLevel);
  // Như phòng thi thật: thử tai nghe (đề có nghe / nói), thử micro (đề có phần nói) rồi mới cho vào thi.
  const skills = info.sections.map((s) => s.skill);
  const needMic = info.room === 'hskk' || skills.includes('noi');
  const needHeadphone = needMic || info.kind === 'html' || skills.includes('nghe');
  // Đề có bài hướng dẫn trong khoá học: học, luyện, trình chiếu ở bài đó, trang đề chỉ để thi.
  const withLesson = !!info.lessonId;
  const [devReady, setDevReady] = useState(!needHeadphone && !needMic);
  return (
    <div className="mx-intro">
      <button type="button" className="btn-secondary" onClick={() => navigate(level ? `/phong-thi/cap/${level.id}` : '/phong-thi')} style={{ marginBottom: 14 }}>
        <ArrowLeft size={15} /> {level ? `Phòng thi ${level.label}` : 'Danh sách đề'}
      </button>
      <div className="mx-intro-card">
        <div className="mx-card-top" style={{ justifyContent: 'center' }}>
          {info.hskLabel && <span className="mx-tag">{info.hskLabel}</span>}
          {info.free ? <span className="mx-tag free">Miễn phí</span> : info.courseName && <span className="mx-tag lock">{info.courseName}</span>}
        </div>
        <h1>{info.title}</h1>
        {info.description && <p style={{ color: 'var(--ink-soft)', margin: 0, whiteSpace: 'pre-wrap' }}>{info.description}</p>}
        {info.kind !== 'html' && <div className="mx-intro-stats">
          <div><b>{info.timedCount ?? info.questionCount}</b><span>câu hỏi</span></div>
          <div><b>{info.durationMinutes}'</b><span>thời gian</span></div>
          <div><b>{info.passPercent}%</b><span>điểm đạt</span></div>
        </div>}
        {info.kind !== 'html' && info.allowPractice && !withLesson && !info.locked && (
          <div className="mx-intro-teach">
            <div><b>Dạy trên lớp?</b><p>Chiếu từng câu chữ to, bấm hiện đáp án{info.hasTeach ? ', từ mới, ngữ pháp và giải thích' : ''}. Không tính giờ.</p></div>
            <button type="button" className="btn-primary" onClick={onPresent} disabled={busy}><MonitorPlay size={18} /> Trình chiếu</button>
          </div>
        )}
        <ul className="mx-intro-sections">
          {info.sections.map((s, i) => (
            <li key={s.id} className={info.stages && i > 0 && info.sections[i - 1].skill !== s.skill ? 'mx-new-skill' : ''}><span>{s.title} · {SKILL_LABELS[s.skill] || ''}</span><b>{s.pick && s.pick < s.count ? `${s.pick} câu (rút từ ${s.count} câu)` : `${s.count} câu`}</b></li>
          ))}
        </ul>
        {withLesson && <p className="mx-intro-learn">Chưa biết cách làm? <Link to={`/lessons/${info.lessonId}`}>Học hướng dẫn trước</Link></p>}
        {info.hasStrategy && !info.locked && info.allowPractice && <p className="mx-intro-learn">Chưa biết cách làm? <Link to="?buoc=hoc">Học mẹo và chiến lược trước</Link></p>}
        {!withLesson && !info.locked && info.hasGuide && info.allowPractice && (
          <ol className="mx-steps">
            <li><div><b>1. Học cách làm</b><p>Công thức, mẫu câu, từ vựng và bài mẫu cho từng phần.</p></div><button type="button" className="btn-primary" onClick={onGuide} disabled={busy}>Bắt đầu học</button></li>
            <li><div><b>2. Luyện từng câu</b><p>Không tính giờ. Ghi âm, nghe lại, xem gợi ý và tự chấm.</p></div><button type="button" className="btn-secondary" onClick={onPractice} disabled={busy}>Luyện nói</button></li>
            <li><div><b>3. Thi thử tính giờ</b><p>{info.timedCount} câu trong {info.durationMinutes} phút, tính cả thời gian chuẩn bị. Không có gợi ý, nộp bài mới xem bài mẫu.{info.timedCount < info.questionCount ? ' Mỗi lần thi rút câu khác nhau.' : ''} Thử thiết bị bên dưới rồi bấm Thi thử.</p></div></li>
          </ol>
        )}
        {info.locked && guest ? (
          <div className="mx-intro-rules" style={{ background: 'var(--bg-alt)' }}>
            <b><Lock size={14} style={{ verticalAlign: -2 }} /> Đăng nhập để làm đề này.</b>
            <div style={{ marginTop: 10 }}><Link className="btn-primary" to={`/login?next=${encodeURIComponent(`/phong-thi/${info.id}`)}`}>Đăng nhập</Link></div>
          </div>
        ) : info.locked ? (
          <div className="mx-intro-rules" style={{ background: 'var(--bg-alt)' }}>
            <b><Lock size={14} style={{ verticalAlign: -2 }} /> Đề thi này dành cho học viên khoá {info.courseName || 'học'}.</b>
            <ZaloAdminNote>Muốn làm đề này, bạn nhắn</ZaloAdminNote>
          </div>
        ) : (
          <div className="mx-intro-rules">
            <b>Lưu ý khi thi</b>
            <ul>
              {info.stages && <>
                <li><b>Thi lần lượt {info.stages.map((x) => `${SKILL_LABELS[x.skill]} ${x.minutes} phút`).join(' → ')}.</b> Hết giờ phần nào thì tự sang phần sau, không quay lại được.</li>
                <li>Bài nghe tự phát một lần từ đầu đến cuối, không dừng, không tua lại. Câu hỏi phần lớn chỉ đọc trong bài nghe, trên màn hình chỉ có tranh hoặc đáp án.</li>
              </>}
              <li>Đồng hồ bắt đầu chạy khi bấm "Bắt đầu" và không dừng khi thoát ra.</li>
              {guest
                ? <li>Bạn đang thi thử không cần tài khoản: chấm điểm ngay nhưng điểm không được lưu.</li>
                : <li>Bài làm tự lưu. Hết giờ hệ thống tự nộp bài.</li>}
              {withLesson && info.hasGuide && <li>Thi thử không có gợi ý, nộp bài mới xem bài mẫu.{info.timedCount < info.questionCount ? ' Mỗi lần thi rút câu khác nhau.' : ''}</li>}
              <li>Phần nghe: bật loa hoặc đeo tai nghe trước khi bắt đầu.</li>
              {info.room === 'hskk' && <li>Phần nói: cho phép trình duyệt dùng micro, nói rõ ràng. Bạn nghe lại được giọng mình và thu lại trước khi nộp.</li>}
            </ul>
          </div>
        )}
        {!info.locked && <DeviceCheck needHeadphone={needHeadphone} needMic={needMic} onChange={setDevReady} />}
        {error && <p style={{ color: 'var(--primary)', fontWeight: 600 }}>{error}</p>}
        {!info.locked && (
          <div className="mx-intro-actions">
            {info.inProgress ? (
              <>
                <button type="button" className="btn-primary" onClick={() => onStart(false)} disabled={busy || !devReady}>Làm tiếp bài đang dở</button>
                <button type="button" className="btn-secondary" onClick={() => onStart(true)} disabled={busy || !devReady}>Làm lại từ đầu</button>
              </>
            ) : (
              <button type="button" className="btn-primary" onClick={() => onStart(false)} disabled={busy || !devReady} title={devReady ? '' : 'Kiểm tra tai nghe / micro ở trên trước'}>{busy ? 'Đang mở đề…' : (info.kind === 'html' ? 'Vào thi' : 'Thi thử (tính giờ)')}</button>
            )}
            {info.kind !== 'html' && info.allowPractice && !info.hasGuide && (
              <button type="button" className="btn-secondary" onClick={onPractice} disabled={busy}>Chữa bài (không tính giờ)</button>
            )}
          </div>
        )}
        {!info.locked && !devReady && <p style={{ fontSize: 15, color: 'var(--gold)', margin: '10px 0 0', fontWeight: 600 }}>Kiểm tra thiết bị xong thì nút vào thi sẽ sáng.</p>}
        {info.introSlug && <p style={{ fontSize: 15, margin: '10px 0 0' }}><Link to={`/bai-viet/${info.introSlug}`}>Đọc hướng dẫn làm đề này</Link></p>}
        {!info.locked && info.kind !== 'html' && info.allowPractice && !info.hasGuide && (
          <p style={{ fontSize: 15, color: 'var(--ink-soft)', margin: '12px 0 0' }}>
            <b>Thi thử:</b> có đồng hồ, nộp bài mới xem điểm. <b>Chữa bài:</b> làm từng câu, xem đáp án và lời giải ngay, không lưu điểm.
          </p>
        )}
      </div>
    </div>
  );
}

/** Đề dạng file HTML: mở toàn màn hình trong khung, điểm do file tự chấm gửi về "Kết quả bài làm". */
function HtmlExam({ info, onExit }) {
  const iframeRef = useRef(null);
  const saver = useResultSaver({ source: 'mock', testId: info.id, iframeRef });
  const [src, setSrc] = useState('');
  const [error, setError] = useState('');
  useEffect(() => {
    api.get(`/mock-exams/${info.id}/html-token`)
      .then(({ data }) => setSrc(`${API_BASE}/mock-exams/${info.id}/view?token=${encodeURIComponent(data.token)}&v=${data.version}`))
      .catch((e) => setError(e?.response?.data?.error || 'Không mở được đề, vui lòng thử lại.'));
  }, [info.id]);
  return (
    <div className="mx-html-room">
      <div className="mx-bar">
        <button type="button" className="mx-bar-exit" onClick={onExit}><LogOut size={15} /> <span>Thoát</span></button>
        <div className="mx-bar-title" style={{ display: 'block' }}>{info.title}</div>
        {src && <ResultActions saver={saver} />}
      </div>
      {src && <GuestNotice saver={saver} />}
      <ResultNotice saver={saver} />
      {error && <p className="empty-state">{error}</p>}
      {src && <iframe ref={iframeRef} title={info.title} src={src} sandbox={sandboxFor(src)} allow="microphone; autoplay" />}
    </div>
  );
}

export default function MockExamRoom() {
  const { examId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [info, setInfo] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [session, setSession] = useState(null); // { attemptId, endsAt, offset, exam }
  const [answers, setAnswers] = useState({});
  const [flags, setFlags] = useState([]);
  const [current, setCurrent] = useState(0);
  const [busy, setBusy] = useState(false);
  const [startError, setStartError] = useState('');
  const [now, setNow] = useState(Date.now());
  const [confirm, setConfirm] = useState(null); // 'submit' | 'exit'
  const [navOpen, setNavOpen] = useState(false);
  const [saveState, setSaveState] = useState('');
  const [guestResult, setGuestResult] = useState(null);
  const [htmlOpen, setHtmlOpen] = useState(false);
  const [practice, setPractice] = useState(null);
  const [present, setPresent] = useState(false);
  const [guide, setGuide] = useState(false);
  const [stepDone, setStepDone] = useState(false);
  const [practiceFrom, setPracticeFrom] = useState(0);
  const [params] = useSearchParams();
  const [pinAudio, setPinAudio] = useState(true);
  const [pinPassage, setPinPassage] = useState(true);
  const [scale, changeScale] = useFontScale();
  const guest = !user;
  const dirty = useRef(false);
  const submitting = useRef(false);
  const advancing = useRef(0);
  const latest = useRef({ answers, flags });
  latest.current = { answers, flags };

  useEffect(() => {
    api.get(`/mock-exams/${examId}`).then((r) => setInfo(r.data))
      .catch((e) => setLoadError(e?.response?.status === 404 ? 'Không tìm thấy đề thi.' : 'Không tải được đề thi, vui lòng thử lại.'));
  }, [examId]);

  const start = async (restart) => {
    if (info?.kind === 'html') { setHtmlOpen(true); return; }
    if (restart && !window.confirm('Bỏ bài đang làm dở và làm lại từ đầu?')) return;
    if (info?.stages) unlockExamAudio();
    setBusy(true);
    setStartError('');
    try {
      let at = 0;
      if (guest) {
        const { data } = await api.post(`/mock-exams/${examId}/guest-start`);
        const offset = new Date(data.serverNow).getTime() - Date.now();
        const startedAt = Date.now() + offset;
        const first = data.exam.stages?.[0];
        setSession({ attemptId: null, guest: true, startedAt, endsAt: startedAt + data.exam.durationMinutes * 60 * 1000, offset, exam: data.exam, ...(first ? { stage: { index: 0, endsAt: startedAt + first.minutes * 60 * 1000 } } : {}) });
        setAnswers({});
        setFlags([]);
        setGuestResult(null);
      } else {
        const { data } = await api.post(`/mock-exams/${examId}/start`, { restart });
        setSession({ attemptId: data.attemptId, endsAt: new Date(data.endsAt).getTime(), offset: new Date(data.serverNow).getTime() - Date.now(), exam: data.exam, ...(data.stage ? { stage: { index: data.stage.index, endsAt: new Date(data.stage.endsAt).getTime() } } : {}) });
        if (data.stage) at = firstOfStage(data.exam, data.stage.index);
        setAnswers(data.answers || {});
        setFlags(data.flags || []);
      }
      submitting.current = false;
      setCurrent(at);
    } catch (e) {
      setStartError(e?.response?.data?.error || 'Không mở được đề, vui lòng thử lại.');
    } finally {
      setBusy(false);
    }
  };

  const openPractice = async (asPresent = false, asGuide = false) => {
    setBusy(true); setStartError('');
    try {
      const { data } = await api.get(`/mock-exams/${examId}/practice`);
      setPresent(asPresent === true);
      setGuide(asGuide);
      setPracticeFrom(0);
      window.scrollTo(0, 0);
      setPractice(data.exam);
    } catch (e) {
      setStartError(e?.response?.data?.error || 'Không mở được chế độ chữa bài.');
    } finally { setBusy(false); setStepDone(true); }
  };

  // Link gửi lớp và link trong bài học: ?buoc=hoc mở thẳng phần học, ?buoc=luyen phần luyện, ?buoc=chieu trình chiếu.
  const step = params.get('buoc');
  useEffect(() => {
    if (!info || info.locked || info.kind === 'html' || !info.allowPractice) return;
    if (step === 'hoc' && (info.hasGuide || info.hasStrategy)) openPractice(false, true);
    else if (step === 'luyen') openPractice();
    else if (step === 'chieu') openPractice(true);
  }, [info, step]); // eslint-disable-line react-hooks/exhaustive-deps

  const save = useCallback(async () => {
    if (!session || session.guest || !dirty.current) return;
    dirty.current = false;
    setSaveState('Đang lưu…');
    try {
      await api.put(`/mock-exams/attempts/${session.attemptId}/answers`, latest.current);
      setSaveState('Đã lưu');
    } catch {
      dirty.current = true;
      setSaveState('Chưa lưu được, đang thử lại…');
    }
  }, [session]);

  // Tự lưu 1,5 giây sau lần chọn cuối và mỗi 20 giây.
  useEffect(() => {
    if (!session) return undefined;
    const t = setTimeout(save, 1500);
    return () => clearTimeout(t);
  }, [answers, flags, session, save]);
  useEffect(() => {
    if (!session) return undefined;
    const t = setInterval(save, 20000);
    return () => clearInterval(t);
  }, [session, save]);

  const submit = useCallback(async () => {
    if (!session || submitting.current) return;
    submitting.current = true;
    setBusy(true);
    try {
      if (session.guest) {
        const timeSpent = (Math.min(Date.now() + session.offset, session.endsAt) - session.startedAt) / 1000;
        const { data } = await api.post(`/mock-exams/${examId}/guest-submit`, { answers: latest.current.answers, timeSpent, questionIds: flatten(session.exam.sections).map((f) => f.q.id) });
        setGuestResult(data);
        setSession(null);
        setBusy(false);
        setConfirm(null);
        window.scrollTo(0, 0);
        return;
      }
      await api.post(`/mock-exams/attempts/${session.attemptId}/submit`, { answers: latest.current.answers });
      navigate(`/phong-thi/ket-qua/${session.attemptId}`, { replace: true });
    } catch (e) {
      submitting.current = false;
      setBusy(false);
      setConfirm(null);
      window.alert(e?.response?.data?.error || 'Nộp bài chưa được, kiểm tra mạng rồi bấm Nộp bài lại.');
    }
  }, [session, navigate, examId]);

  // Thi như thật: sang kỹ năng tiếp theo (bấm nút hoặc hết giờ). Lưu bài trước rồi mới khoá phần cũ.
  const stages = session?.exam.stages || null;
  const stage = session?.stage || null;
  const lastStage = !stage || stage.index >= stages.length - 1;
  const nextStage = useCallback(async () => {
    if (!session?.stage || Date.now() - advancing.current < 3000) return;
    advancing.current = Date.now();
    const index = session.stage.index + 1;
    setBusy(true);
    try {
      let next;
      if (session.guest) {
        const t = Date.now() + session.offset;
        const rest = session.exam.stages.slice(index);
        next = { stage: { index, endsAt: t + rest[0].minutes * 60 * 1000 }, endsAt: t + rest.reduce((n, x) => n + x.minutes, 0) * 60 * 1000 };
      } else {
        await save();
        const { data } = await api.post(`/mock-exams/attempts/${session.attemptId}/stage`, { index });
        next = { stage: { index: data.stage.index, endsAt: new Date(data.stage.endsAt).getTime() }, endsAt: new Date(data.endsAt).getTime() };
      }
      setSession((s) => ({ ...s, ...next }));
      setCurrent(firstOfStage(session.exam, next.stage.index));
      setConfirm(null);
      setNavOpen(false);
      advancing.current = 0;
    } catch (e) {
      setSaveState(e?.response?.data?.error || 'Mất mạng, đang thử lại…');
    } finally {
      setBusy(false);
    }
  }, [session, save]);

  // Đồng hồ: theo giờ máy chủ; hết giờ tự nộp (hoặc tự sang kỹ năng sau).
  useEffect(() => {
    if (!session) return undefined;
    const t = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(t);
  }, [session]);
  const remaining = session ? ((stage ? stage.endsAt : session.endsAt) - (now + session.offset)) / 1000 : 0;
  useEffect(() => {
    if (!session || remaining > 0) return;
    if (lastStage) submit(); else nextStage();
  }, [session, remaining, submit, lastStage, nextStage]);

  // Cảnh báo khi đóng tab lúc đang thi.
  useEffect(() => {
    if (!session) return undefined;
    const h = (e) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, [session]);

  const sections = session?.exam.sections || [];
  const flat = useMemo(() => flatten(sections), [sections]);
  const scrollRef = useRef(null);
  const jump = useRef('');
  const pageId = stage ? flat[current]?.section.id : '';
  // Thi như thật: 1 trang = cả bài. Đổi trang thì về đầu trang, bấm số câu thì cuộn đến câu đó.
  useEffect(() => {
    if (!pageId || !scrollRef.current) return;
    const target = jump.current && document.getElementById(`mxq-${jump.current}`);
    jump.current = '';
    if (target) target.scrollIntoView({ block: 'nearest' });
    else [scrollRef.current, ...scrollRef.current.querySelectorAll('.mx-page-col')].forEach((el) => { el.scrollTop = 0; });
  }, [pageId, current]);

  if (loadError) return <div className="mx-intro"><p className="empty-state">{loadError}</p><Link to="/phong-thi">Về danh sách đề</Link></div>;
  if (!info) return <div className="page-loading">Đang tải…</div>;
  if (guestResult) {
    return (
      <div className="mx-guest-page mx-scope">
        <ResultView data={guestResult} guest onRetry={() => setGuestResult(null)} />
      </div>
    );
  }
  // Mở từ bài học thì thoát ra về lại bài học.
  const backToLesson = step && info.lessonId ? () => navigate(`/lessons/${info.lessonId}`) : null;
  if (['hoc', 'luyen', 'chieu'].includes(step) && !stepDone && !info.locked && info.allowPractice && info.kind !== 'html' && (step !== 'hoc' || info.hasGuide || info.hasStrategy)) return <div className="page-loading">Đang tải…</div>;
  if (practice && guide && info.hasStrategy) return <ExamStrategy exam={practice} onExit={() => { setGuide(false); setPractice(null); navigate(`/phong-thi/${info.id}`, { replace: true }); }} onPractice={(i) => { setPracticeFrom(i); setGuide(false); }} />;
  if (practice && guide) return <MockGuide exam={practice} backLabel={backToLesson ? 'Về bài học' : 'Về trang đề'} onExit={backToLesson || (() => { setGuide(false); setPractice(null); })} onPractice={(i) => { setPracticeFrom(i); setGuide(false); }} />;
  if (practice && present) return <MockPresent exam={practice} onExit={(step === 'chieu' && backToLesson) || (() => { setPresent(false); setPractice(null); })} />;
  if (practice) return <MockPractice exam={practice} onExit={backToLesson || (() => navigate('/phong-thi'))} onSwitchMode={() => setPractice(null)} onPresent={() => setPresent(true)} startAt={practiceFrom} />;
  // Mở từ mục ôn đề (?tu=on): vào thẳng file HTML, thoát ra về lại danh sách ôn của cấp đó.
  if (info.kind === 'html' && !info.locked && (info.reviewOnly || params.get('tu') === 'on')) {
    return <HtmlExam info={info} onExit={() => navigate(levelById(info.examLevel) ? `/phong-thi/on/${info.examLevel}` : '/phong-thi?phong=on')} />;
  }
  if (htmlOpen) return <HtmlExam info={info} onExit={() => setHtmlOpen(false)} />;
  if (!session) return <Intro info={info} onStart={start} onPractice={() => openPractice(false)} onPresent={() => openPractice(true)} onGuide={() => openPractice(false, true)} busy={busy} error={startError} guest={guest} />;

  const item = flat[current];
  const skill = stage ? stages[stage.index].skill : '';
  // Danh sách, số câu đã làm: thi như thật chỉ tính trong kỹ năng đang thi.
  const open = stage ? flat.filter((f) => f.section.skill === skill) : flat;
  const answeredCount = open.filter((f) => answers[f.q.id]).length;
  const setAnswer = (qid, v) => {
    dirty.current = true;
    setAnswers((a) => { const n = { ...a }; if (v) n[qid] = v; else delete n[qid]; return n; });
  };
  const toggleFlag = (qid) => {
    dirty.current = true;
    setFlags((f) => (f.includes(qid) ? f.filter((x) => x !== qid) : [...f, qid]));
  };
  // Câu nói: khách giữ bản ghi trên máy (không lưu), học viên đăng nhập tải lên máy chủ.
  const recordFor = (qid) => async (blob, ext) => {
    if (session.guest) { setAnswer(qid, URL.createObjectURL(blob)); return; }
    const fd = new FormData();
    fd.append('file', blob, `ghi-am${ext}`);
    const { data } = await api.post(`/mock-exams/attempts/${session.attemptId}/recording`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
    setAnswer(qid, data.url);
    setTimeout(save, 50);
  };
  const go = (i) => { setCurrent(Math.max(0, Math.min(flat.length - 1, i))); setNavOpen(false); };
  const exit = async () => { await save(); navigate('/phong-thi'); };
  const left = open.length - answeredCount;
  const secItems = flat.filter((f) => f.sectionIndex === item.sectionIndex);
  const passageRange = secItems.length > 1 ? `${secItems[0].index + 1}–${secItems.at(-1).index + 1}` : '';
  const initial = (user?.name || '?').trim()[0]?.toUpperCase() || '?';
  const nextName = lastStage ? '' : SKILL_LABELS[stages[stage.index + 1].skill];
  const finish = () => setConfirm(lastStage ? 'submit' : 'next');
  const pages = stage ? [...new Set(open.map((f) => f.sectionIndex))] : [];
  const page = pages.indexOf(item.sectionIndex);
  const goPage = (n) => go(flat.find((f) => f.sectionIndex === pages[n]).index);
  const bank = item.section.sharedOptions || [];
  const hasPassage = !!(item.section.passage || item.section.passageImageUrl);

  return (
    <div className="mx-room" style={{ '--mx-scale': scale / 100 }}>
      <div className="mx-bar">
        <button type="button" className="mx-bar-exit" onClick={() => setConfirm('exit')}><LogOut size={15} /> <span>Thoát</span></button>
        <button type="button" className="mx-bar-list" onClick={() => setNavOpen(true)}><ListChecks size={15} /> {stage ? `${answeredCount}/${open.length}` : `${current + 1}/${flat.length}`}</button>
        <div className="mx-bar-title">{session.exam.title}</div>
        <span className={`mx-timer ${remaining < 300 ? 'low' : ''}`}><Clock size={15} /> {clock(remaining)}</span>
        <button type="button" className="mx-bar-submit" onClick={finish} disabled={busy}>{lastStage ? 'Nộp bài' : `Sang ${nextName}`}</button>
      </div>
      {stage && (
        <ol className="mx-stages">
          {stages.map((x, i) => <li key={x.skill} className={i === stage.index ? 'on' : i < stage.index ? 'done' : ''} aria-current={i === stage.index ? 'step' : undefined}><b lang="zh">{SKILL_CN[x.skill]}</b> {SKILL_LABELS[x.skill]} <span>{x.minutes} phút</span></li>)}
        </ol>
      )}

      <div className="mx-body">
        <QuestionNav
          sections={sections}
          flat={open}
          current={current}
          onPick={(i) => { jump.current = flat[i].q.id; go(i); }}
          open={navOpen}
          onClose={() => setNavOpen(false)}
          stateOf={(f) => ({ cls: answers[f.q.id] ? 'answered' : '', flag: flags.includes(f.q.id) })}
        />

        <main className="mx-panel mx-main">
          <div className="mx-instr">
            <div className="mx-instr-text">
              {(item.section.skill || skill) === 'nghe' ? <Headphones size={17} /> : <BookOpen size={17} />}
              <span lang={stage ? 'zh' : undefined}>{item.section.title}{item.section.instruction ? ` · ${item.section.instruction}` : ''}</span>
            </div>
          </div>
          {stage && stages[stage.index].audioUrl && (
            <ExamAudio
              key={skill}
              src={stages[stage.index].audioUrl}
              sections={sections.filter((s) => s.skill === skill)}
              storeKey={session.guest ? '' : `mx_once_${session.attemptId}`}
              onSection={(id) => { const f = flat.find((x) => x.section.id === id); if (f) { jump.current = ''; setCurrent(f.index); } }}
            />
          )}
          {/* Mỗi phần 1 audio chung: giữ nguyên khi chuyển câu trong cùng phần. */}
          {item.section.audioUrl && <AudioBar key={item.section.id} src={item.section.audioUrl} pinned={pinAudio} onPin={() => setPinAudio((v) => !v)} />}
          <div className="mx-progress"><div style={{ width: `${(answeredCount / open.length) * 100}%` }} /></div>
          {stage ? (
            <div ref={scrollRef} className={`mx-q-scroll mx-scale mx-page ${hasPassage || bank.length ? 'two' : ''}`}>
              {hasPassage ? (
                <div className="mx-page-col">
                  <PassageCard section={item.section}>{bank.length > 0 && <OptionBank options={bank} />}</PassageCard>
                </div>
              ) : bank.length > 0 && (
                <div className="mx-page-col mx-bank-col"><OptionBank options={bank} /></div>
              )}
              <div className="mx-page-col">
                {secItems.map((f) => (
                  <div key={f.q.id} id={`mxq-${f.q.id}`}>
                    <MockQuestion
                      number={f.index + 1}
                      question={f.q}
                      section={f.section}
                      value={answers[f.q.id] || ''}
                      onChange={(v) => setAnswer(f.q.id, v)}
                      flagged={flags.includes(f.q.id)}
                      onFlag={() => toggleFlag(f.q.id)}
                      onRecorded={recordFor(f.q.id)}
                      hideBank
                    />
                  </div>
                ))}
              </div>
            </div>
          ) : <div className="mx-q-scroll mx-scale">
            <PassageCard section={item.section} range={passageRange} pinned={pinPassage} onPin={() => setPinPassage((v) => !v)} />
            <MockQuestion
              key={item.q.id}
              number={current + 1}
              question={item.q}
              section={item.section}
              value={answers[item.q.id] || ''}
              onChange={(v) => setAnswer(item.q.id, v)}
              flagged={flags.includes(item.q.id)}
              onFlag={() => toggleFlag(item.q.id)}
              onRecorded={recordFor(item.q.id)}
            />
          </div>}
          {stage ? (
            <div className="mx-footer">
              <button type="button" onClick={() => goPage(page - 1)} disabled={page === 0}><ChevronLeft size={15} /> Trang trước</button>
              {page < pages.length - 1
                ? <button type="button" className="next" onClick={() => goPage(page + 1)}>Trang sau <ChevronRight size={15} /></button>
                : <button type="button" className="next" onClick={finish}>{lastStage ? 'Nộp bài' : `Sang phần ${nextName}`}</button>}
            </div>
          ) : <div className="mx-footer">
            <button type="button" onClick={() => go(current - 1)} disabled={current === 0}><ChevronLeft size={15} /> Câu trước</button>
            {current < flat.length - 1
              ? <button type="button" className="next" onClick={() => go(current + 1)}>Tiếp theo <ChevronRight size={15} /></button>
              : <button type="button" className="next" onClick={() => setConfirm('submit')}>Nộp bài</button>}
          </div>}
        </main>

        <aside className="mx-panel mx-info">
          <div className="mx-info-title">Thông tin</div>
          <div className="mx-avatar">{initial}</div>
          <dl>
            <dt>Đề</dt><dd>{session.exam.title}</dd>
            {session.exam.hskLabel && <><dt>Trình độ</dt><dd>{session.exam.hskLabel}</dd></>}
            <dt>Thí sinh</dt><dd>{user?.name || 'Khách (thi thử)'}</dd>
            {(user?.email || user?.phone) && <><dt>Liên hệ</dt><dd>{user.email || user.phone}</dd></>}
          </dl>
          <FontButtons scale={scale} change={changeScale} />
          <div className="mx-info-count">Đã làm <b>{answeredCount}</b>/{open.length} câu{stage ? ` phần ${SKILL_LABELS[skill]}` : ''}</div>
          <button type="button" className="mx-submit" onClick={finish} disabled={busy}>{lastStage ? 'Nộp bài' : `Sang phần ${nextName}`}</button>
          <div className="mx-saving">{guest ? 'Thi thử không cần tài khoản · điểm không lưu' : saveState}</div>
        </aside>
      </div>

      {confirm && (
        <div className="mx-modal-bg" onClick={() => !busy && setConfirm(null)}>
          <div className="mx-modal" onClick={(e) => e.stopPropagation()}>
            {confirm === 'next' ? (
              <>
                <h3>Sang phần {nextName}?</h3>
                <p>{left > 0 ? `Phần ${SKILL_LABELS[skill]} còn ${left} câu chưa làm. ` : ''}Sang phần {nextName} rồi thì không quay lại phần {SKILL_LABELS[skill]} được nữa.</p>
                <div className="mx-modal-actions">
                  <button type="button" className="btn-secondary" onClick={() => setConfirm(null)} disabled={busy}>Làm tiếp</button>
                  <button type="button" className="btn-primary" onClick={nextStage} disabled={busy}>Sang phần {nextName}</button>
                </div>
              </>
            ) : confirm === 'submit' ? (
              <>
                <h3>Nộp bài?</h3>
                <p>{left > 0 ? `Bạn còn ${left} câu chưa làm. ` : 'Bạn đã làm hết các câu. '}Sau khi nộp sẽ không sửa được nữa.</p>
                <div className="mx-modal-actions">
                  <button type="button" className="btn-secondary" onClick={() => setConfirm(null)} disabled={busy}>Làm tiếp</button>
                  <button type="button" className="btn-primary" onClick={submit} disabled={busy}>{busy ? 'Đang chấm…' : 'Nộp bài'}</button>
                </div>
              </>
            ) : (
              <>
                <h3>Thoát phòng thi?</h3>
                <p>{guest ? 'Bạn đang thi thử không cần tài khoản, thoát ra bài làm sẽ mất.' : 'Bài làm đã được lưu, bạn có thể vào làm tiếp. Đồng hồ vẫn tiếp tục chạy.'}</p>
                <div className="mx-modal-actions">
                  <button type="button" className="btn-secondary" onClick={() => setConfirm(null)}>Ở lại</button>
                  <button type="button" className="btn-primary" onClick={exit}>Thoát</button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
