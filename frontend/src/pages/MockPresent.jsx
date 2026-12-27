import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Eye, EyeOff, LogOut, Maximize, Minimize, Pause, Play, RotateCcw, Timer } from 'lucide-react';
import MockQuestion from '../components/MockQuestion';
import { AudioBar, PassageCard } from '../components/MockTools';
import TeachPanel, { sectionText, useTeach, withSample } from '../components/TeachPanel';
import { flatten } from './MockExamRoom';
import { checkOne } from './MockPractice';

const SKILL_CN = { nghe: '听力', doc: '阅读', viet: '书写', noi: '口语' };
const TIMES = [0, 30, 60, 120, 180, 300, 600];
const fmt = (t) => `${String(Math.floor(Math.max(0, t) / 60)).padStart(2, '0')}:${String(Math.max(0, t) % 60).padStart(2, '0')}`;

/**
 * Trình chiếu đề lên máy chiếu / TV khi dạy trên lớp: mỗi màn 1 câu, chữ to (chỉnh cỡ chữ), đồng hồ
 * bấm giờ hoặc đếm ngược, nghe cả bài / nghe từng câu, bấm "Đáp án" hiện đáp án + lời nghe + phân tích.
 * Đề có phần chữa đề: thêm từ mới, ngữ pháp, giải thích từng đáp án ngay dưới câu.
 * Phím tắt: ← → chuyển câu, D / phím cách / Enter hiện đáp án, F toàn màn hình.
 */
export default function MockPresent({ exam, onExit }) {
  const flat = useMemo(() => flatten(exam.sections || []), [exam]);
  const teach = useTeach(exam);
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState({});
  const [shown, setShown] = useState({});
  const [scale, setScale] = useState(() => Number(localStorage.getItem('mx_present_font')) || (window.innerWidth <= 640 ? 100 : 140));
  const [sec, setSec] = useState(0);
  const [running, setRunning] = useState(false);
  const [limit, setLimit] = useState(0); // 0 = bấm giờ đếm lên; >0 = đếm ngược số giây
  const [full, setFull] = useState(false);
  const rootRef = useRef(null);
  const bodyRef = useRef(null);

  useEffect(() => { localStorage.setItem('mx_present_font', String(scale)); }, [scale]);
  useEffect(() => {
    if (!running) return undefined;
    const t = setInterval(() => setSec((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [running]);
  useEffect(() => { if (limit && sec >= limit) setRunning(false); }, [sec, limit]);
  useEffect(() => {
    const onFs = () => setFull(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  // Điện thoại: dãy số câu nằm 1 hàng cuộn ngang, luôn giữ câu đang xem ở giữa.
  const dotsRef = useRef(null);
  useEffect(() => {
    const box = dotsRef.current;
    const el = box?.children[i];
    if (el) box.scrollLeft = el.offsetLeft - box.offsetLeft - (box.clientWidth - el.clientWidth) / 2;
  }, [i]);

  const item = flat[i];
  const go = (n) => { setI(Math.max(0, Math.min(flat.length - 1, n))); if (bodyRef.current) bodyRef.current.scrollTop = 0; };
  const toggleFull = () => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else if (rootRef.current?.requestFullscreen) rootRef.current.requestFullscreen().catch(() => {});
  };
  const qid = item?.q.id;
  const toggleAns = () => qid && setShown((m) => ({ ...m, [qid]: !m[qid] }));

  useEffect(() => {
    const onKey = (e) => {
      if (/input|textarea|select/i.test(e.target.tagName)) return;
      if (e.key === 'ArrowRight' || e.key === 'PageDown') go(i + 1);
      else if (e.key === 'ArrowLeft' || e.key === 'PageUp') go(i - 1);
      else if (e.key === 'd' || e.key === 'D') toggleAns();
      // Đang chọn 1 nút thì phím cách / Enter là bấm nút đó, không hiện đáp án.
      else if ((e.key === ' ' || e.key === 'Enter') && !/^(button|a|summary)$/i.test(e.target.tagName)) { e.preventDefault(); toggleAns(); }
      else if (e.key === 'f' || e.key === 'F') toggleFull();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }); // eslint-disable-line react-hooks/exhaustive-deps

  if (!item) return null;
  const q = item.q;
  const open = !!shown[q.id];
  const left = limit ? limit - sec : sec;
  const sectionItems = flat.filter((f) => f.sectionIndex === item.sectionIndex);
  const range = sectionItems.length > 1 ? `${sectionItems[0].index + 1}–${sectionItems.at(-1).index + 1}` : '';

  return (
    <div ref={rootRef} className="mx-present mx-scope" style={{ '--mx-scale': scale / 100 }}>
      <div className="mx-present-bar">
        <button type="button" onClick={() => { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); onExit(); }}><LogOut size={16} /> Thoát</button>
        <b className="mx-present-title">{exam.title}</b>
        <span className="mx-present-count">Câu {i + 1} / {flat.length}</span>
        <span className={`mx-present-clock ${limit && left <= 10 ? 'low' : ''}`}>
          <Timer size={18} /> {fmt(left)}
          <button type="button" onClick={() => setRunning((r) => !r)} title={running ? 'Dừng' : 'Chạy'}>{running ? <Pause size={15} /> : <Play size={15} />}</button>
          <button type="button" onClick={() => { setSec(0); setRunning(false); }} title="Về 0"><RotateCcw size={14} /></button>
          <select value={limit} onChange={(e) => { setLimit(Number(e.target.value)); setSec(0); setRunning(false); }} title="Chọn bấm giờ / đếm ngược">
            {TIMES.map((t) => <option key={t} value={t}>{t ? `Đếm ngược ${t < 60 ? `${t}s` : `${t / 60} phút`}` : 'Bấm giờ'}</option>)}
          </select>
        </span>
        <span className="mx-present-font">
          <button type="button" onClick={() => setScale((s) => Math.max(80, s - 10))}>A-</button>
          <button type="button" onClick={() => setScale((s) => Math.min(250, s + 10))}>A+ {scale}%</button>
        </span>
        <button type="button" className="mx-present-full" onClick={toggleFull}>{full ? <Minimize size={16} /> : <Maximize size={16} />} {full ? 'Thu nhỏ' : 'Toàn màn hình'}</button>
      </div>

      <div ref={bodyRef} className="mx-present-body">
        <div className="mx-present-sec">{SKILL_CN[item.section.skill]} · {item.section.title}{item.section.instruction ? ` · ${item.section.instruction}` : ''}</div>
        {item.section.audioUrl && <AudioBar key={item.section.id} src={item.section.audioUrl} label="Nghe cả bài" transcript={open ? item.section.transcript : ''} start={item.section.audioStart} end={item.section.audioEnd} />}
        <PassageCard section={item.section} range={range} pinned={false} study={open && !item.section.audioUrl ? sectionText(item.section, teach) : ''} />
        <div className="mx-scale mx-present-q">
          <MockQuestion
            key={q.id}
            number={i + 1}
            question={withSample(q, teach)}
            section={item.section}
            value={answers[q.id] || ''}
            onChange={(v) => setAnswers((a) => ({ ...a, [q.id]: v }))}
            review={open ? checkOne(q, answers[q.id]) : null}
            onRecorded={async (blob) => setAnswers((a) => ({ ...a, [q.id]: URL.createObjectURL(blob) }))}
            showClip
          />
          <TeachPanel teach={teach} question={q} section={item.section} open={open} />
        </div>
      </div>

      <div className="mx-present-foot">
        <button type="button" onClick={() => go(i - 1)} disabled={i === 0}><ChevronLeft size={20} /> Câu trước</button>
        <button type="button" className={`ans ${open ? 'on' : ''}`} onClick={toggleAns}>{open ? <><EyeOff size={18} /> Ẩn đáp án</> : <><Eye size={18} /> Đáp án</>}</button>
        <button type="button" onClick={() => go(i + 1)} disabled={i === flat.length - 1}>Câu sau <ChevronRight size={20} /></button>
      </div>
      <div ref={dotsRef} className="mx-present-dots">
        {flat.map((f) => (
          <button key={f.q.id} type="button" className={`${f.index === i ? 'active' : ''} ${shown[f.q.id] ? 'seen' : ''}`} onClick={() => go(f.index)}>{f.index + 1}</button>
        ))}
      </div>
    </div>
  );
}
