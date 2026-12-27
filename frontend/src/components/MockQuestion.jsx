import { useEffect, useRef, useState } from 'react';
import { Mic, RotateCcw, Square, Star } from 'lucide-react';
import useAuthMedia from '../utils/useAuthMedia';
import { ClipButton, QuestionTranscript, WritingBox, countHan } from './MockTools';
import StudyText, { Rubric, SelfRubric, parseRubric } from './StudyText';

/** Ảnh / audio của đề: file trên máy chủ cần đăng nhập nên tải qua useAuthMedia. */
export function MxImage({ src, className, alt = '' }) {
  const url = useAuthMedia(src || null);
  if (!src) return null;
  return url ? <img src={url} alt={alt} className={className} loading="lazy" /> : <span className="mx-saving">Đang tải ảnh…</span>;
}

export function MxAudio({ src }) {
  // Bản ghi âm vừa thu trên máy (blob:) phát thẳng, không cần tải qua máy chủ.
  const local = typeof src === 'string' && src.startsWith('blob:');
  const fetched = useAuthMedia(src && !local ? src : null);
  const url = local ? src : fetched;
  if (!src) return null;
  return url ? <audio controls preload="metadata" src={url} controlsList="nodownload" /> : <span className="mx-saving">Đang tải audio…</span>;
}

const pickMime = () => {
  if (typeof MediaRecorder === 'undefined') return '';
  return ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'].find((t) => MediaRecorder.isTypeSupported?.(t)) || '';
};

/**
 * Câu nói HSKK: (chuẩn bị) -> bấm Ghi âm -> nói tối đa speakSeconds giây -> nghe lại giọng mình,
 * thu lại nếu muốn. onRecorded(blob, ext) do trang thi tự tải lên và trả về URL lưu vào bài làm.
 */
export function SpeakRecorder({ value, onRecorded, seconds = 30, disabled }) {
  const [state, setState] = useState('idle'); // idle | recording | saving
  const [left, setLeft] = useState(seconds);
  const [error, setError] = useState('');
  const recRef = useRef(null);
  const timerRef = useRef(null);

  useEffect(() => () => {
    clearInterval(timerRef.current);
    if (recRef.current && recRef.current.state !== 'inactive') recRef.current.stop();
  }, []);

  const stop = () => {
    clearInterval(timerRef.current);
    if (recRef.current && recRef.current.state !== 'inactive') recRef.current.stop();
  };

  const start = async () => {
    setError('');
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setError('Trình duyệt này chưa hỗ trợ ghi âm. Hãy dùng Chrome, Safari hoặc Edge bản mới.');
      return;
    }
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      setError('Chưa được phép dùng micro. Bấm vào biểu tượng ổ khoá cạnh địa chỉ web để cho phép micro rồi thử lại.');
      return;
    }
    const mime = pickMime();
    const rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
    const chunks = [];
    rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
    rec.onstop = async () => {
      stream.getTracks().forEach((t) => t.stop());
      const type = rec.mimeType || mime || 'audio/webm';
      const blob = new Blob(chunks, { type });
      const ext = type.includes('mp4') ? '.m4a' : type.includes('ogg') ? '.ogg' : '.webm';
      setState('saving');
      try {
        await onRecorded(blob, ext);
      } catch (e) {
        setError(e?.response?.data?.error || 'Chưa lưu được ghi âm, kiểm tra mạng rồi thu lại.');
      }
      setState('idle');
    };
    recRef.current = rec;
    rec.start();
    setState('recording');
    setLeft(seconds);
    const t0 = Date.now();
    timerRef.current = setInterval(() => {
      const l = seconds - Math.floor((Date.now() - t0) / 1000);
      setLeft(l);
      if (l <= 0) stop();
    }, 250);
  };

  return (
    <div className="mx-speak">
      {state === 'recording' ? (
        <button type="button" className="mx-rec on" onClick={stop}>
          <Square size={18} fill="currentColor" /> Dừng ghi âm · còn {Math.max(0, left)}s
        </button>
      ) : (
        <button type="button" className="mx-rec" onClick={start} disabled={disabled || state === 'saving'}>
          {value ? <RotateCcw size={18} /> : <Mic size={18} />}
          {state === 'saving' ? 'Đang lưu…' : value ? 'Thu âm lại' : `Bắt đầu nói (tối đa ${seconds}s)`}
        </button>
      )}
      {state === 'recording' && <div className="mx-rec-wave"><span /><span /><span /><span /><span /></div>}
      {value && state !== 'recording' && (
        <div className="mx-speak-mine">
          <span>Nghe lại giọng của bạn:</span>
          <MxAudio src={value} />
        </div>
      )}
      {error && <p className="mx-speak-err">{error}</p>}
    </div>
  );
}

export const SKILL_LABELS = { nghe: 'Nghe', doc: 'Đọc', viet: 'Viết', noi: 'Nói' };
const JUDGE = [{ key: 'true', text: '✓ Đúng' }, { key: 'false', text: '✗ Sai' }];

/** Bộ đáp án dùng chung A–F của phần: từ ngắn xếp ô, câu dài xếp từng dòng. */
export function OptionBank({ options }) {
  return (
    <div className={`mx-bank ${options.some((o) => (o.text || '').length > 8) ? 'list' : ''}`}>
      {options.map((o) => (
        <div key={o.key}>
          {o.imageUrl ? <MxImage src={o.imageUrl} /> : null}
          {o.text && <p lang="zh">{o.text}</p>}
          <span>{o.key}</span>
        </div>
      ))}
    </div>
  );
}

/**
 * 1 câu hỏi trong phòng thi. Khi review (sau khi nộp) truyền result = { given, correct } và
 * question có answer/explanation: tô xanh đáp án đúng, tô cam lựa chọn sai.
 */
export default function MockQuestion({ number, question, section, value, onChange, flagged, onFlag, review, onRecorded, gradeSlot, showClip, hideBank }) {
  const q = question;
  const options = q.type === 'judge' ? JUDGE
    : (q.options && q.options.length ? q.options : (section?.sharedOptions || []));
  const useBank = q.type === 'choice' && !(q.options && q.options.length) && options.length > 0;
  const withImg = !useBank && options.some((o) => o.imageUrl);
  const given = review ? review.given : value;
  const rubric = review ? parseRubric(q.criteria) : [];

  const stateOf = (key) => {
    if (!review) return given === key ? 'selected' : '';
    if (key === q.answer) return 'correct';
    if (given === key) return 'wrong';
    return '';
  };

  const pick = (key) => { if (!review && onChange) onChange(given === key ? '' : key); };

  return (
    <div className={`mx-q ${q.type === 'speak' ? 'mx-speakq' : ''}`}>
      <span className="mx-q-badge">Câu {number}</span>
      {onFlag && !review && (
        <button type="button" className={`mx-q-flag ${flagged ? 'on' : ''}`} onClick={onFlag} title="Đánh dấu để xem lại">
          <Star size={18} fill={flagged ? 'currentColor' : 'none'} />
        </button>
      )}
      <MxAudio src={q.audioUrl} />
      {showClip && !q.audioUrl && q.audioStart !== undefined && <ClipButton src={section?.audioUrl} start={q.audioStart} end={q.audioEnd} />}
      <MxImage src={q.imageUrl} className="mx-q-img" />
      {q.prompt && <p className="mx-q-prompt">{q.prompt}</p>}

      {useBank && !hideBank && <OptionBank options={options} />}

      {q.type === 'speak' ? (
        review ? (
          <div className="mx-speak-mine">
            {review.given ? <><span>Bài nói của học viên:</span><MxAudio src={review.given} /></> : <span>Không có ghi âm.</span>}
            {q.answer && <div className="mx-speak-ref">Câu mẫu: <b>{q.answer}</b></div>}
          </div>
        ) : (
          <SpeakRecorder value={value} seconds={q.speakSeconds || 30} onRecorded={onRecorded} />
        )
      ) : q.type === 'text' && (!q.answer || q.minChars) ? (
        <WritingBox
          value={given}
          readOnly={!!review}
          minChars={q.minChars}
          sampleCount={review && q.sampleAnswer ? countHan(q.sampleAnswer) : 0}
          onChange={(v) => onChange && onChange(v)}
        />
      ) : q.type === 'text' ? (
        <textarea
          className="mx-text"
          value={given || ''}
          readOnly={!!review}
          placeholder="Nhập câu trả lời…"
          onChange={(e) => onChange && onChange(e.target.value)}
        />
      ) : useBank ? (
        <div className="mx-keys">
          {options.map((o) => (
            <button key={o.key} type="button" className={`mx-opt ${stateOf(o.key)}`} onClick={() => pick(o.key)} disabled={!!review}>
              <span className="mx-opt-key">{o.key}</span>
            </button>
          ))}
        </div>
      ) : (
        <div className={q.type === 'judge' ? 'mx-judge' : `mx-opts ${withImg ? 'with-img' : options.every((o) => (o.text || '').length <= 6) ? 'short' : ''}`}>
          {options.map((o) => (
            <button key={o.key} type="button" className={`mx-opt ${stateOf(o.key)}`} onClick={() => pick(o.key)} disabled={!!review}>
              {q.type !== 'judge' && <span className="mx-opt-key">{o.key}</span>}
              {o.imageUrl && <MxImage src={o.imageUrl} />}
              {o.text && <span>{o.text}</span>}
            </button>
          ))}
        </div>
      )}

      {review && (
        <div className="mx-review-note">
          {review.correct === null
            ? <b className="wait">{review.practice ? 'Tự luận — em tự đối chiếu với bài mẫu và tiêu chí chấm bên dưới.' : q.type === 'speak' ? 'Bài nói: chờ giáo viên chấm.' : 'Câu tự luận: chờ giáo viên chấm.'}</b>
            : typeof review.points === 'number'
              ? <b className={review.correct ? 'ok' : 'no'}>{review.by === 'ai' ? 'AI chấm' : 'Giáo viên chấm'}: {review.points}/{review.max} điểm</b>
              : review.correct ? <b className="ok">Đúng</b>
                : <b className="no">{given ? 'Sai' : 'Chưa trả lời'}</b>}
          {review.comment && <div style={{ marginTop: 6 }}>Nhận xét: {review.comment}</div>}
          {review.transcript && <div style={{ marginTop: 6, fontFamily: 'var(--font-cn)' }}>AI nghe được: “{review.transcript}”</div>}
          {review.correct === false && q.answer && typeof review.points !== 'number' && (
            <> · Đáp án đúng: <b>{q.type === 'judge' ? (q.answer === 'true' ? '✓ Đúng' : '✗ Sai') : q.answer.split('|')[0]}</b></>
          )}
          {q.transcript && <QuestionTranscript text={q.transcript} label={section?.skill && section.skill !== 'nghe' ? 'Câu này kèm pinyin' : undefined} />}
          {q.explanation && <div className="mx-analysis"><div className="mx-note-title">🔎 Phân tích đáp án</div><span style={{ whiteSpace: 'pre-wrap' }}>{q.explanation}</span></div>}
          {q.hints && <div className="mx-note-block"><div className="mx-note-title">💡 Gợi ý làm bài</div><StudyText text={q.hints} /></div>}
          {rubric.length > 0 && (review.practice ? <SelfRubric id={q.id} items={rubric} /> : !gradeSlot && <Rubric items={rubric} parts={review.parts} />)}
          {q.criteria && !rubric.length && <div className="mx-note-block"><div className="mx-note-title">📋 Tiêu chí chấm điểm</div>{q.criteria}</div>}
          {q.sampleAnswer && <div className="mx-note-block sample"><div className="mx-note-title">📝 Bài mẫu tham khảo ({countHan(q.sampleAnswer)} chữ Hán)</div><StudyText text={q.sampleAnswer} /></div>}
          {gradeSlot}
        </div>
      )}
    </div>
  );
}
