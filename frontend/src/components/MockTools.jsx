import { useEffect, useRef, useState } from 'react';
import { BookOpen, Headphones, Pause, Pin, Play, RotateCcw, RotateCw, ScrollText, Square } from 'lucide-react';
import useAuthMedia from '../utils/useAuthMedia';
import { MxImage } from './MockQuestion';
import StudyText from './StudyText';

/** Số chữ Hán trong 1 đoạn (bài viết HSK tính theo chữ Hán). */
export const countHan = (s) => (String(s || '').match(/[\u3400-\u9fff]/g) || []).length;

const SPEEDS = [1, 1.25, 1.5, 0.75];
const fmt = (t) => {
  const s = Math.max(0, Math.floor(t || 0));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};

/**
 * Thanh nghe của phần thi: lùi / tiến 5 giây, phát / dừng, tua, tốc độ, nút "Lời nghe" (khi chữa bài).
 * label: chữ bên trái (VD 听力). transcript: lời nghe; chỉ có nút khi được truyền vào.
 */
export function AudioBar({ src, label = '听力', transcript, pinned, onPin }) {
  const local = typeof src === 'string' && src.startsWith('blob:');
  const fetched = useAuthMedia(src && !local ? src : null);
  const url = local ? src : fetched;
  const ref = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [dur, setDur] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [showText, setShowText] = useState(false);

  useEffect(() => { setPlaying(false); setTime(0); setShowText(false); }, [src]);
  useEffect(() => { if (ref.current) ref.current.playbackRate = speed; }, [speed, url]);

  if (!src) return null;
  const a = ref.current;
  const toggle = () => { if (!a) return; if (a.paused) a.play(); else a.pause(); };
  const skip = (d) => { if (a) a.currentTime = Math.max(0, Math.min(a.duration || 0, a.currentTime + d)); };

  return (
    <div className={`mx-abar ${pinned ? 'pinned' : ''}`}>
      <div className="mx-abar-row">
        <span className="mx-abar-label"><Headphones size={15} /> {label}</span>
        <button type="button" className="mx-abar-btn" onClick={() => skip(-5)} title="Lùi 5 giây"><RotateCcw size={14} /><small>5</small></button>
        <button type="button" className="mx-abar-play" onClick={toggle} disabled={!url} title={playing ? 'Dừng' : 'Phát'}>
          {playing ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" />}
        </button>
        <button type="button" className="mx-abar-btn" onClick={() => skip(5)} title="Tiến 5 giây"><small>5</small><RotateCw size={14} /></button>
        <span className="mx-abar-time">{fmt(time)} / {fmt(dur)}</span>
        <input
          className="mx-abar-seek"
          type="range" min="0" max={dur || 0} step="0.1" value={time}
          onChange={(e) => { if (a) a.currentTime = Number(e.target.value); setTime(Number(e.target.value)); }}
        />
        <button type="button" className="mx-abar-pill" onClick={() => setSpeed(SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length])} title="Tốc độ">{speed}×</button>
        {transcript && (
          <button type="button" className={`mx-abar-pill ${showText ? 'on' : ''}`} onClick={() => setShowText((v) => !v)}><ScrollText size={14} /> Lời nghe</button>
        )}
        {onPin && <button type="button" className={`mx-abar-pill ${pinned ? 'on' : ''}`} onClick={onPin} title="Ghim thanh nghe"><Pin size={14} /></button>}
      </div>
      {showText && <div className="mx-abar-text">{transcript}</div>}
      {url && (
        <audio
          ref={ref} src={url} preload="metadata"
          onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)}
          onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
          onLoadedMetadata={(e) => { setDur(e.currentTarget.duration || 0); e.currentTarget.playbackRate = speed; }}
        />
      )}
    </div>
  );
}

/** Bài đọc dùng chung cho nhiều câu, có nút ghim đầu trang (không phải cuộn lên xuống). */
export function PassageCard({ section, range, pinned, onPin }) {
  if (!section?.passage && !section?.passageImageUrl) return null;
  return (
    <div className={`mx-passage ${pinned ? 'pinned' : ''}`}>
      <div className="mx-passage-head">
        <span><BookOpen size={16} /> Bài đọc{range ? ` · Câu ${range}` : ''}</span>
        <button type="button" className={`mx-pin ${pinned ? 'on' : ''}`} onClick={onPin}><Pin size={14} /> {pinned ? 'Đang ghim' : 'Ghim'}</button>
      </div>
      <div className="mx-passage-body">
        {section.passageImageUrl && <MxImage src={section.passageImageUrl} className="mx-passage-img" />}
        {section.passage && <div className="mx-passage-text">{section.passage}</div>}
      </div>
    </div>
  );
}

/** Nút A- / A+ đổi cỡ chữ đề (lưu trên máy). */
export function useFontScale() {
  const [scale, setScale] = useState(() => Number(localStorage.getItem('mx_font')) || 100);
  useEffect(() => { localStorage.setItem('mx_font', String(scale)); }, [scale]);
  return [scale, (d) => setScale((s) => Math.max(80, Math.min(180, s + d)))];
}

export function FontButtons({ scale, change }) {
  return (
    <div className="mx-font">
      <button type="button" onClick={() => change(-10)}>A-</button>
      <button type="button" onClick={() => change(10)}>A+ {scale}%</button>
    </div>
  );
}

/** Khung viết bài: đếm chữ Hán, so với số chữ yêu cầu. */
export function WritingBox({ value, onChange, minChars, readOnly, sampleCount }) {
  const n = countHan(value);
  const short = minChars ? Math.max(0, minChars - n) : 0;
  return (
    <div className="mx-writing">
      <div className={`mx-count ${short ? 'short' : 'ok'}`}>
        Bài của em: <b>{n}</b> chữ Hán
        {minChars ? (short ? ` — thiếu ${short} chữ so với yêu cầu ${minChars} chữ` : ` — đủ yêu cầu ${minChars} chữ`) : ''}
        {sampleCount ? ` · Bài mẫu: ${sampleCount} chữ Hán` : ''}
      </div>
      <textarea
        className="mx-text mx-text-long"
        value={value || ''}
        readOnly={readOnly}
        placeholder="Viết bài bằng chữ Hán…"
        onChange={(e) => onChange && onChange(e.target.value)}
      />
    </div>
  );
}

/**
 * Nút "Nghe câu này": phát đoạn [start, end] của file nghe cả phần (mốc do AI tách khi nhập đề).
 */
export function ClipButton({ src, start, end, label = 'Nghe câu này' }) {
  const local = typeof src === 'string' && src.startsWith('blob:');
  const fetched = useAuthMedia(src && !local ? src : null);
  const url = local ? src : fetched;
  const ref = useRef(null);
  const [on, setOn] = useState(false);
  const [left, setLeft] = useState(0);
  useEffect(() => () => { if (ref.current) ref.current.pause(); }, []);
  if (!src || !(end > start)) return null;
  const toggle = () => {
    const a = ref.current;
    if (!a) return;
    if (on) { a.pause(); setOn(false); return; }
    a.currentTime = start;
    a.play().then(() => setOn(true)).catch(() => {});
  };
  return (
    <span className="mx-clip">
      <button type="button" className={`mx-clip-btn ${on ? 'on' : ''}`} onClick={toggle} disabled={!url}>
        {on ? <Square size={13} fill="currentColor" /> : <Headphones size={14} />}
        {on ? `Dừng · ${Math.max(0, Math.ceil(left))}s` : `${label} (${fmt(start)}–${fmt(end)})`}
      </button>
      {url && (
        <audio
          ref={ref} src={url} preload="metadata"
          onTimeUpdate={(e) => {
            const t = e.currentTarget.currentTime;
            setLeft(end - t);
            if (t >= end) { e.currentTarget.pause(); setOn(false); }
          }}
          onPause={() => setOn(false)}
        />
      )}
    </span>
  );
}

/** Lời nghe riêng của 1 câu (bấm để mở). */
export function QuestionTranscript({ text, open: startOpen = false }) {
  const [open, setOpen] = useState(startOpen);
  if (!text) return null;
  return (
    <div className="mx-qtext">
      <button type="button" className={`mx-abar-pill ${open ? 'on' : ''}`} onClick={() => setOpen((v) => !v)}><ScrollText size={14} /> Lời nghe câu này</button>
      {open && <div className="mx-qtext-body"><StudyText text={text} /></div>}
    </div>
  );
}

/** Đồng hồ bấm giờ (đếm lên), có dừng / chạy tiếp / về 0. */
export function useStopwatch(autoStart = true) {
  const [sec, setSec] = useState(0);
  const [running, setRunning] = useState(autoStart);
  useEffect(() => {
    if (!running) return undefined;
    const t = setInterval(() => setSec((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [running]);
  return { sec, running, toggle: () => setRunning((r) => !r), reset: () => setSec(0), text: fmt(sec) };
}
