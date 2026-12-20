import { Star } from 'lucide-react';
import useAuthMedia from '../utils/useAuthMedia';

/** Ảnh / audio của đề: file trên máy chủ cần đăng nhập nên tải qua useAuthMedia. */
export function MxImage({ src, className, alt = '' }) {
  const url = useAuthMedia(src || null);
  if (!src) return null;
  return url ? <img src={url} alt={alt} className={className} loading="lazy" /> : <span className="mx-saving">Đang tải ảnh…</span>;
}

export function MxAudio({ src }) {
  const url = useAuthMedia(src || null);
  if (!src) return null;
  return url ? <audio controls preload="metadata" src={url} controlsList="nodownload" /> : <span className="mx-saving">Đang tải audio…</span>;
}

export const SKILL_LABELS = { nghe: 'Nghe', doc: 'Đọc', viet: 'Viết', noi: 'Nói' };
const JUDGE = [{ key: 'true', text: '✓ Đúng' }, { key: 'false', text: '✗ Sai' }];

/**
 * 1 câu hỏi trong phòng thi. Khi review (sau khi nộp) truyền result = { given, correct } và
 * question có answer/explanation: tô xanh đáp án đúng, tô cam lựa chọn sai.
 */
export default function MockQuestion({ number, question, section, value, onChange, flagged, onFlag, review }) {
  const q = question;
  const options = q.type === 'judge' ? JUDGE
    : (q.options && q.options.length ? q.options : (section?.sharedOptions || []));
  const useBank = q.type === 'choice' && !(q.options && q.options.length) && options.length > 0;
  const withImg = !useBank && options.some((o) => o.imageUrl);
  const given = review ? review.given : value;

  const stateOf = (key) => {
    if (!review) return given === key ? 'selected' : '';
    if (key === q.answer) return 'correct';
    if (given === key) return 'wrong';
    return '';
  };

  const pick = (key) => { if (!review && onChange) onChange(given === key ? '' : key); };

  return (
    <div className="mx-q">
      <span className="mx-q-badge">Câu {number}</span>
      {onFlag && !review && (
        <button type="button" className={`mx-q-flag ${flagged ? 'on' : ''}`} onClick={onFlag} title="Đánh dấu để xem lại">
          <Star size={18} fill={flagged ? 'currentColor' : 'none'} />
        </button>
      )}
      <MxAudio src={q.audioUrl} />
      <MxImage src={q.imageUrl} className="mx-q-img" />
      {q.prompt && <p className="mx-q-prompt">{q.prompt}</p>}

      {useBank && (
        <div className="mx-bank">
          {options.map((o) => (
            <div key={o.key}>
              {o.imageUrl ? <MxImage src={o.imageUrl} /> : null}
              {o.text && <p>{o.text}</p>}
              <span>{o.key}</span>
            </div>
          ))}
        </div>
      )}

      {q.type === 'text' ? (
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
        <div className={q.type === 'judge' ? 'mx-judge' : `mx-opts ${withImg ? 'with-img' : ''}`}>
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
            ? <b className="wait">Câu tự luận: chờ giáo viên chấm.</b>
            : review.correct ? <b className="ok">Đúng</b>
              : <b className="no">{given ? 'Sai' : 'Chưa trả lời'}</b>}
          {review.correct === false && q.answer && (
            <> · Đáp án đúng: <b>{q.type === 'judge' ? (q.answer === 'true' ? '✓ Đúng' : '✗ Sai') : q.answer.split('|')[0]}</b></>
          )}
          {q.explanation && <div style={{ marginTop: 6, whiteSpace: 'pre-wrap' }}>{q.explanation}</div>}
        </div>
      )}
    </div>
  );
}
