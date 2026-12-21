import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Headphones, Mic, Play, Square } from 'lucide-react';

/**
 * Kiểm tra thiết bị trước khi vào thi, giống bước "thử tai nghe / thử micro" ở phòng thi HSK thật:
 *  1. Tai nghe: phát âm thanh thử (tiếng chuông + giọng đọc tiếng Trung nếu máy có) -> "Nghe rõ".
 *  2. Micro (đề có phần nói): bật micro, xem vạch âm lượng nhảy, ghi thử 5 giây rồi nghe lại.
 * Đã kiểm tra xong thì nhớ trong phiên (sessionStorage), thi đề khác không phải làm lại.
 */
const KEY = 'hsk360_device_check';
const saved = () => { try { return JSON.parse(sessionStorage.getItem(KEY) || '{}'); } catch { return {}; } };
const remember = (patch) => { try { sessionStorage.setItem(KEY, JSON.stringify({ ...saved(), ...patch })); } catch { /* bỏ qua */ } };

const pickMime = () => {
  if (typeof MediaRecorder === 'undefined') return '';
  return ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'].find((t) => MediaRecorder.isTypeSupported?.(t)) || '';
};

/** Tiếng chuông 3 nốt (Đô - Mi - Son) tạo bằng Web Audio, không cần file. */
function playChime() {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return 0;
  const ctx = new Ctx();
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((f, i) => {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sine';
    o.frequency.value = f;
    const t = ctx.currentTime + i * 0.32;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.35, t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
    o.connect(g).connect(ctx.destination);
    o.start(t);
    o.stop(t + 0.55);
  });
  setTimeout(() => ctx.close().catch(() => {}), 2000);
  return 1500;
}

function speakTest() {
  const synth = window.speechSynthesis;
  if (!synth || typeof SpeechSynthesisUtterance === 'undefined') return;
  const u = new SpeechSynthesisUtterance('你好，欢迎参加考试。请调整音量。');
  u.lang = 'zh-CN';
  u.rate = 0.9;
  const zh = synth.getVoices().find((v) => /zh[-_]CN/i.test(v.lang));
  if (zh) u.voice = zh;
  synth.cancel();
  synth.speak(u);
}

function HeadphoneStep({ state, onDone }) {
  const [played, setPlayed] = useState(false);
  const [bad, setBad] = useState(false);
  const play = () => {
    setBad(false);
    const wait = playChime();
    setTimeout(speakTest, wait);
    setPlayed(true);
  };
  return (
    <div className={`mx-dev-step ${state === true ? 'ok' : bad ? 'bad' : ''}`}>
      <span className="mx-dev-ico">{state === true ? <CheckCircle2 size={20} /> : <Headphones size={19} />}</span>
      <div className="mx-dev-body">
        <b>1. Kiểm tra tai nghe / loa</b>
        {state === true ? <span className="mx-dev-done">Tai nghe hoạt động tốt.</span> : (
          <>
            <p>Đeo tai nghe, bấm "Phát âm thanh thử" và chỉnh âm lượng vừa nghe.</p>
            <div className="mx-dev-row">
              <button type="button" className="btn-secondary" onClick={play}><Play size={14} /> {played ? 'Phát lại' : 'Phát âm thanh thử'}</button>
              {played && <button type="button" className="btn-primary" onClick={() => onDone(true)}>Tôi nghe rõ</button>}
              {played && <button type="button" className="btn-secondary" onClick={() => setBad(true)}>Không nghe thấy</button>}
            </div>
            {bad && <div className="mx-dev-tip">Kiểm tra: tai nghe đã cắm chắc / đã kết nối Bluetooth, âm lượng máy không tắt tiếng, tab trình duyệt không bị tắt tiếng. Sau đó bấm "Phát lại".</div>}
          </>
        )}
      </div>
    </div>
  );
}

function MicStep({ state, onDone }) {
  const [level, setLevel] = useState(0);
  const [phase, setPhase] = useState('idle'); // idle | live | recording | recorded
  const [left, setLeft] = useState(5);
  const [clip, setClip] = useState('');
  const [error, setError] = useState('');
  const [bad, setBad] = useState(false);
  const streamRef = useRef(null);
  const rafRef = useRef(0);
  const ctxRef = useRef(null);
  const audioRef = useRef(null);

  const release = () => {
    cancelAnimationFrame(rafRef.current);
    if (streamRef.current) streamRef.current.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (ctxRef.current) ctxRef.current.close().catch(() => {});
    ctxRef.current = null;
    setLevel(0);
  };
  useEffect(() => () => { release(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { if (clip) URL.revokeObjectURL(clip); }, [clip]);

  const open = async () => {
    setError(''); setBad(false);
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setError('Trình duyệt này chưa hỗ trợ micro. Hãy dùng Chrome, Safari hoặc Edge bản mới.');
      return null;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) {
        const ctx = new Ctx();
        ctxRef.current = ctx;
        const an = ctx.createAnalyser();
        an.fftSize = 512;
        ctx.createMediaStreamSource(stream).connect(an);
        const buf = new Uint8Array(an.fftSize);
        const tick = () => {
          an.getByteTimeDomainData(buf);
          let peak = 0;
          for (let i = 0; i < buf.length; i += 1) peak = Math.max(peak, Math.abs(buf[i] - 128));
          setLevel(Math.min(100, Math.round((peak / 128) * 160)));
          rafRef.current = requestAnimationFrame(tick);
        };
        tick();
      }
      setPhase('live');
      return stream;
    } catch {
      setError('Chưa được phép dùng micro. Bấm vào biểu tượng ổ khoá cạnh địa chỉ web, chọn "Cho phép" micro rồi thử lại.');
      return null;
    }
  };

  const record = async () => {
    const stream = streamRef.current || await open();
    if (!stream) return;
    const mime = pickMime();
    const rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
    const chunks = [];
    rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
    rec.onstop = () => {
      const url = URL.createObjectURL(new Blob(chunks, { type: rec.mimeType || mime || 'audio/webm' }));
      setClip(url);
      setPhase('recorded');
      release();
      setTimeout(() => audioRef.current && audioRef.current.play().catch(() => {}), 100);
    };
    rec.start();
    setPhase('recording');
    setLeft(5);
    const t0 = Date.now();
    const timer = setInterval(() => {
      const l = 5 - Math.floor((Date.now() - t0) / 1000);
      setLeft(l);
      if (l <= 0) { clearInterval(timer); if (rec.state !== 'inactive') rec.stop(); }
    }, 200);
  };

  return (
    <div className={`mx-dev-step ${state === true ? 'ok' : bad || error ? 'bad' : ''}`}>
      <span className="mx-dev-ico">{state === true ? <CheckCircle2 size={20} /> : <Mic size={19} />}</span>
      <div className="mx-dev-body">
        <b>2. Kiểm tra micro</b>
        {state === true ? <span className="mx-dev-done">Micro hoạt động tốt.</span> : (
          <>
            <p>Bấm "Ghi thử 5 giây" rồi đọc to: <span lang="zh" style={{ fontFamily: 'var(--font-cn)', color: 'var(--ink)' }}>我准备好了，现在开始考试。</span> Máy sẽ phát lại cho bạn nghe.</p>
            <div className="mx-dev-row">
              {phase === 'recording' ? (
                <button type="button" className="btn-secondary" disabled><Square size={13} fill="currentColor" /> Đang ghi… {Math.max(0, left)}s</button>
              ) : (
                <button type="button" className="btn-secondary" onClick={record}><Mic size={14} /> {phase === 'recorded' ? 'Ghi thử lại' : 'Ghi thử 5 giây'}</button>
              )}
              {(phase === 'live' || phase === 'recording') && <span className="mx-dev-meter" title="Âm lượng micro"><i style={{ width: `${level}%` }} /></span>}
            </div>
            {phase === 'recorded' && clip && (
              <div className="mx-dev-row" style={{ marginTop: 8 }}>
                <audio ref={audioRef} src={clip} controls style={{ height: 36, maxWidth: 260 }} />
                <button type="button" className="btn-primary" onClick={() => onDone(true)}>Nghe rõ giọng mình</button>
                <button type="button" className="btn-secondary" onClick={() => setBad(true)}>Không nghe rõ</button>
              </div>
            )}
            {error && <div className="mx-dev-tip">{error}</div>}
            {bad && <div className="mx-dev-tip">Đưa micro gần miệng hơn, kiểm tra đã chọn đúng micro trong cài đặt máy (tai nghe có mic thì cắm chắc), rồi ghi thử lại.</div>}
          </>
        )}
      </div>
    </div>
  );
}

/** onChange(ready): ready = đã kiểm tra xong các bước cần (hoặc đã bỏ qua). */
export default function DeviceCheck({ needHeadphone = true, needMic = false, onChange }) {
  const [st, setSt] = useState(saved);
  const ready = st.skip || ((!needHeadphone || st.head) && (!needMic || st.mic));
  useEffect(() => { onChange && onChange(!!ready); }, [ready]); // eslint-disable-line react-hooks/exhaustive-deps
  const set = (patch) => { remember(patch); setSt((s) => ({ ...s, ...patch })); };
  if (!needHeadphone && !needMic) return null;
  return (
    <div className="mx-dev">
      <div className="mx-dev-head">
        <Headphones size={17} /> Kiểm tra thiết bị trước khi thi
        {ready && !st.skip && <span style={{ marginLeft: 'auto', fontSize: 13 }}>✓ Sẵn sàng</span>}
      </div>
      {needHeadphone && <HeadphoneStep state={st.head} onDone={(v) => set({ head: v })} />}
      {needMic && <MicStep state={st.mic} onDone={(v) => set({ mic: v })} />}
      {!ready && (
        <div style={{ padding: '0 14px 10px', textAlign: 'right' }}>
          <button type="button" className="mx-dev-skip" onClick={() => set({ skip: true })}>Bỏ qua kiểm tra</button>
        </div>
      )}
    </div>
  );
}
