import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Eye, EyeOff, Lightbulb, LogOut, MonitorPlay, Pause, Pin, Play, Repeat, Star, Timer, Trash2 } from 'lucide-react';
import MockQuestion, { SKILL_LABELS } from '../components/MockQuestion';
import { AudioBar, FontButtons, PassageCard, useFontScale, useStopwatch } from '../components/MockTools';
import TeachPanel, { sectionText, useTeach, withSample } from '../components/TeachPanel';
import StudyText from '../components/StudyText';
import { flatten } from './MockExamRoom';

const SKILL_CN = { nghe: '听力', doc: '阅读', viet: '书写', noi: '口语' };
const norm = (s) => String(s || '').toLowerCase().replace(/[\s。，、,.!?！？;；:："'“”‘’()（）]/g, '');

/** Kết quả 1 câu khi học viên bấm "Đáp án" (chấm ngay trên máy, không lưu). */
export function checkOne(q, given) {
  if (q.type === 'speak' || (q.type === 'text' && !q.answer)) return { given, correct: null, practice: true };
  const ok = q.type === 'text'
    ? !!given && q.answer.split('|').map(norm).filter(Boolean).includes(norm(given))
    : !!given && given === q.answer;
  return { given, correct: ok };
}

/**
 * Chế độ chữa bài: không tính giờ, không lưu điểm. Học viên làm từng câu, bấm "Đáp án" để xem đáp án
 * và lời giải của câu đó, hoặc "Hiện tất cả đáp án". Lưới số câu bên phải: đã làm / chưa làm / đánh dấu.
 */
export default function MockPractice({ exam, onExit, onSwitchMode, onPresent, startAt = 0 }) {
  const flat = useMemo(() => flatten(exam.sections || []), [exam]);
  const storeKey = `mx_practice_${exam.id}`;
  const saved = useMemo(() => { try { return JSON.parse(localStorage.getItem(storeKey) || '{}'); } catch { return {}; } }, [storeKey]);
  const [answers, setAnswers] = useState(saved.answers || {});
  const [flags, setFlags] = useState(saved.flags || []);
  const [revealed, setRevealed] = useState({});
  const [showAll, setShowAll] = useState(false);
  const [current, setCurrent] = useState(startAt);
  const [hintFor, setHintFor] = useState('');
  const [pinAudio, setPinAudio] = useState(true);
  const [pinPassage, setPinPassage] = useState(true);
  const [scale, changeScale] = useFontScale();
  const teach = useTeach(exam);
  const [help, setHelp] = useState(false);
  const watch = useStopwatch(true);

  useEffect(() => { localStorage.setItem(storeKey, JSON.stringify({ answers, flags })); }, [answers, flags, storeKey]);

  const item = flat[current];
  if (!item) return null;
  const q = item.q;
  const isOpen = showAll || revealed[q.id];
  const done = flat.filter((f) => answers[f.q.id]).length;
  const setAnswer = (v) => setAnswers((a) => { const n = { ...a }; if (v) n[q.id] = v; else delete n[q.id]; return n; });
  const go = (i) => setCurrent(Math.max(0, Math.min(flat.length - 1, i)));
  const sectionItems = flat.filter((f) => f.sectionIndex === item.sectionIndex);
  const range = sectionItems.length > 1 ? `${sectionItems[0].index + 1}–${sectionItems.at(-1).index + 1}` : '';
  const shown = flat.filter((f) => showAll || revealed[f.q.id]);
  const right = shown.filter((f) => checkOne(f.q, answers[f.q.id]).correct === true).length;
  const objective = shown.filter((f) => checkOne(f.q, answers[f.q.id]).correct !== null).length;

  const skills = [];
  flat.forEach((f) => {
    let g = skills.find((x) => x.skill === f.section.skill);
    if (!g) { g = { skill: f.section.skill, items: [] }; skills.push(g); }
    g.items.push(f);
  });

  const cellClass = (f) => {
    const open = showAll || revealed[f.q.id];
    const r = open ? checkOne(f.q, answers[f.q.id]) : null;
    return [
      answers[f.q.id] ? 'done' : '',
      f.index === current ? 'active' : '',
      r && r.correct === true ? 'right' : '',
      r && r.correct === false ? 'wrong' : ''
    ].join(' ');
  };

  return (
    <div className="mx-room mx-practice" style={{ '--mx-scale': scale / 100 }}>
      <div className="mx-bar">
        <button type="button" className="mx-bar-exit" onClick={onExit}><LogOut size={15} /> <span>Thoát</span></button>
        <div className="mx-bar-title">{exam.title}</div>
        <button type="button" className="mx-timer" style={{ background: '#DCFCE7', color: '#15803D', border: 'none' }} onClick={watch.toggle} title={watch.running ? 'Dừng đồng hồ' : 'Chạy tiếp'}>
          <Timer size={15} /> {watch.text} {watch.running ? <Pause size={13} /> : <Play size={13} />}
        </button>
        {onPresent && <button type="button" className="mx-bar-exit" onClick={onPresent}><MonitorPlay size={15} /> <span>Trình chiếu</span></button>}
      </div>

      <div className="mx-body mx-body-practice">
        <main className="mx-main-col">
          {item.section.audioUrl && (
            <AudioBar
              key={item.section.id}
              src={item.section.audioUrl}
              label={SKILL_CN[item.section.skill] || '听力'}
              transcript={item.section.transcript}
              start={item.section.audioStart}
              end={item.section.audioEnd}
              pinned={pinAudio}
              onPin={() => setPinAudio((v) => !v)}
            />
          )}
          <PassageCard section={item.section} range={range} pinned={pinPassage} onPin={() => setPinPassage((v) => !v)} study={isOpen && !item.section.audioUrl ? sectionText(item.section, teach) : ''} />
          <div className="mx-panel mx-practice-q">
            <div className="mx-practice-q-head">
              <span>{item.section.title}{item.section.instruction ? ` · ${item.section.instruction}` : ''}</span>
              {q.hints && !isOpen && <button type="button" className={`mx-answer-btn ${hintFor === q.id ? 'on' : ''}`} onClick={() => setHintFor((v) => (v === q.id ? '' : q.id))}>Gợi ý</button>}
              <button type="button" className={`mx-answer-btn ${isOpen ? 'on' : ''}`} onClick={() => setRevealed((r) => ({ ...r, [q.id]: !r[q.id] }))} disabled={showAll}>
                {q.type === 'speak' ? (isOpen ? 'Ẩn bài mẫu' : 'Bài mẫu') : (isOpen ? 'Ẩn đáp án' : 'Đáp án')}
              </button>
            </div>
            <div className="mx-scale">
              <MockQuestion
                key={q.id}
                number={current + 1}
                question={withSample(q, teach)}
                section={item.section}
                value={answers[q.id] || ''}
                onChange={setAnswer}
                flagged={flags.includes(q.id)}
                onFlag={() => setFlags((f) => (f.includes(q.id) ? f.filter((x) => x !== q.id) : [...f, q.id]))}
                review={isOpen ? checkOne(q, answers[q.id]) : null}
                onRecorded={async (blob) => setAnswer(URL.createObjectURL(blob))}
                showClip
              />
              {hintFor === q.id && !isOpen && <div className="mx-note-block"><StudyText text={q.hints} /></div>}
              <TeachPanel teach={teach} question={q} section={item.section} open={!!isOpen} />
            </div>
            <div className="mx-footer">
              <button type="button" onClick={() => go(current - 1)} disabled={current === 0}><ChevronLeft size={15} /> Quay lại</button>
              <button type="button" className="next" onClick={() => go(current + 1)} disabled={current === flat.length - 1}>Tiếp theo <ChevronRight size={15} /></button>
            </div>
          </div>
        </main>

        <aside className="mx-panel mx-grid-panel">
          <div className="mx-grid-title">🧑‍🏫 Chữa bài</div>
          <div className="mx-grid-sub">Đã chọn {done}/{flat.length} câu · đồng hồ {watch.text}</div>
          {objective > 0 && <div className="mx-grid-sub"><b style={{ color: '#15803D' }}>Đúng {right}/{objective}</b> câu đã xem đáp án</div>}
          <div className="mx-grid-scroll">
            {skills.map((g) => (
              <div key={g.skill}>
                <div className="mx-grid-skill">{SKILL_CN[g.skill]} <b>{SKILL_LABELS[g.skill]}</b></div>
                <div className="mx-numgrid">
                  {g.items.map((f) => (
                    <button key={f.q.id} type="button" className={`mx-cell ${cellClass(f)}`} onClick={() => go(f.index)}>
                      {f.index + 1}
                      {flags.includes(f.q.id) && <Star size={9} className="mx-cell-star" fill="currentColor" />}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="mx-legend"><span><i className="d" /> Đã làm</span><span><i /> Chưa làm</span><span><Star size={11} fill="currentColor" style={{ color: 'var(--gold-light)' }} /> Đánh dấu</span></div>
          <button type="button" className="mx-showall" onClick={() => setShowAll((v) => !v)}>
            {showAll ? <><EyeOff size={16} /> Ẩn tất cả đáp án</> : <><Eye size={16} /> Hiện tất cả đáp án</>}
          </button>
          <div className="mx-tool-grid">
            <button type="button" onClick={() => setHelp((v) => !v)}><Lightbulb size={14} /> Hướng dẫn</button>
            <button type="button" className={pinAudio ? 'on' : ''} onClick={() => setPinAudio((v) => !v)}><Pin size={14} /> Ghim</button>
          </div>
          <FontButtons scale={scale} change={changeScale} />
          <div className="mx-tool-grid">
            <button type="button" onClick={() => { if (window.confirm('Xoá hết lựa chọn đã làm?')) { setAnswers({}); setRevealed({}); setShowAll(false); setFlags([]); } }}><Trash2 size={14} /> Xoá lựa chọn</button>
            <button type="button" onClick={onSwitchMode}><Repeat size={14} /> Đổi chế độ</button>
          </div>
          {help && (
            <div className="mx-help">
              Làm từng câu rồi bấm <b>Đáp án</b> để xem đáp án và lời giải câu đó, hoặc <b>Hiện tất cả đáp án</b>.
              Chế độ này không tính giờ, không lưu điểm. Muốn thi như thật (có giờ, lưu điểm) bấm <b>Đổi chế độ</b>.
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
