import { useEffect, useRef, useState } from 'react';
import { Headphones, Play, Volume2 } from 'lucide-react';
import useAuthMedia from '../utils/useAuthMedia';

// 1 thẻ audio dùng chung: Safari chỉ cho tự phát thẻ đã được bấm phát 1 lần, nên lúc bấm "Bắt đầu" mở khoá trước.
let player = null;
const SILENCE = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';
const getPlayer = () => {
  if (!player) { player = new Audio(); player.preload = 'auto'; }
  return player;
};
export function unlockExamAudio() {
  const el = getPlayer();
  el.src = SILENCE;
  el.play().catch(() => {});
}

/**
 * Phần nghe khi thi như thật: tự phát 1 lần từ đầu đến cuối, không tua, không dừng, không nghe lại.
 * storeKey: nhớ chỗ đang nghe để tải lại trang thì nghe tiếp. onSection(id): đang đọc đến bài nào.
 */
export default function ExamAudio({ src, sections, storeKey, onSection }) {
  const url = useAuthMedia(src);
  const [state, setState] = useState('loading'); // loading | playing | blocked | ended
  const [now, setNow] = useState('');
  const [volume, setVolume] = useState(1);
  const latest = useRef({});
  latest.current = { sections, onSection };

  useEffect(() => {
    if (!url) return undefined;
    const el = getPlayer();
    const saved = storeKey ? localStorage.getItem(storeKey) : null;
    if (saved === 'end') { setState('ended'); return undefined; }
    let from = Number(saved) || 0;
    let active = '';
    let stored = 0;
    let closed = false;
    const seek = () => { if (from) { el.currentTime = from; from = 0; } };
    const tick = () => {
      if (from) return;
      const t = el.currentTime;
      if (storeKey && Math.abs(t - stored) >= 1) { stored = t; localStorage.setItem(storeKey, t.toFixed(1)); }
      const s = latest.current.sections.find((x) => t >= x.audioStart && t < x.audioEnd);
      if (s && s.id !== active) { active = s.id; setNow(s.title); latest.current.onSection(s.id); }
    };
    const onPlay = () => setState('playing');
    const onPause = () => { if (!closed && !el.ended) setState('blocked'); };
    const onEnd = () => { setState('ended'); if (storeKey) localStorage.setItem(storeKey, 'end'); };
    const on = { loadedmetadata: seek, timeupdate: tick, playing: onPlay, pause: onPause, ended: onEnd };
    el.src = url;
    Object.entries(on).forEach(([k, f]) => el.addEventListener(k, f));
    el.play().catch(() => { if (!closed) setState('blocked'); });
    return () => {
      closed = true;
      Object.entries(on).forEach(([k, f]) => el.removeEventListener(k, f));
      el.pause();
    };
  }, [url, storeKey]);

  return (
    <div className={`mx-once ${state}`}>
      <Headphones size={20} />
      {state === 'loading' && <span>Đang tải phần nghe…</span>}
      {state === 'playing' && <span>Đang phát{now ? <b lang="zh"> {now}</b> : ''}<small>Phát một lần, không tua lại</small></span>}
      {state === 'ended' && <span>Đã hết phần nghe. Kiểm tra lại rồi sang phần tiếp theo.</span>}
      {state === 'blocked' && <button type="button" onClick={() => getPlayer().play().catch(() => {})}><Play size={18} fill="currentColor" /> Bấm để nghe tiếp</button>}
      <label title="Âm lượng"><Volume2 size={18} /><input type="range" min="0" max="1" step="0.05" value={volume} aria-label="Âm lượng" onChange={(e) => { setVolume(Number(e.target.value)); getPlayer().volume = Number(e.target.value); }} /></label>
    </div>
  );
}
