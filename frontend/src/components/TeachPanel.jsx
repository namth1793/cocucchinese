import { useEffect, useState } from 'react';
import { Check, X } from 'lucide-react';
import api from '../api/client';
import StudyText, { Toggles } from './StudyText';

/** Nội dung chữa đề (từ mới, ngữ pháp, giải thích từng đáp án). Đề không có hoặc tải lỗi thì trả null, trang vẫn chạy như cũ. */
export function useTeach(exam) {
  const [teach, setTeach] = useState(null);
  const id = exam?.hasTeach ? exam.id : '';
  useEffect(() => {
    setTeach(null);
    if (!id) return undefined;
    let live = true;
    api.get(`/mock-exams/${id}/teach`).then((r) => { if (live) setTeach(r.data); }).catch(() => {});
    return () => { live = false; };
  }, [id]);
  return teach;
}

/** Bài viết mẫu, lời nghe kèm pinyin và bản dịch nếu phần chữa đề có. */
export const withSample = (q, teach) => {
  const { sample, transcript } = teach?.questions?.[q.id] || {};
  return sample || transcript ? { ...q, sampleAnswer: sample || q.sampleAnswer, transcript: transcript || q.transcript } : q;
};

/** Bài đọc của phần kèm bản dịch nếu phần chữa đề có. */
export const sectionText = (section, teach) => teach?.sections?.[section.id]?.transcript || section.transcript;

function Words({ words }) {
  return (
    <div className="mx-t-words">
      {words.map((w) => (
        <div key={w.zh} className="mx-t-word">
          <div className="mx-t-word-top">
            <b lang="zh">{w.zh}</b><i>{w.py}</i><span>{w.vi}</span>
            {w.pos && <em>{w.pos}</em>}{w.level && <em>HSK {w.level}</em>}
          </div>
          {w.examples?.length > 0 && <StudyText text={w.examples.join('\n')} noToggles />}
          {w.compare && <p className="mx-t-tip"><b>Dễ nhầm:</b> {w.compare}</p>}
        </div>
      ))}
    </div>
  );
}

function Grammar({ items }) {
  return items.map((g) => (
    <div key={g.pattern} className="mx-t-gram">
      <h4 lang="zh">{g.pattern}</h4>
      <p>{g.use}</p>
      <div className="mx-t-label">Câu trong bài</div>
      <StudyText text={g.example} noToggles />
    </div>
  ));
}

function Explain({ item, question, section }) {
  const options = question.options?.length ? question.options : (section.sharedOptions || []);
  return (
    <>
      {item.question && <p className="mx-t-qvi"><b>{question.type === 'text' ? 'Dịch đề bài' : 'Câu hỏi'}:</b> {item.question}</p>}
      {item.why && <p className="mx-t-qvi"><b>Vì sao chọn {question.answer}:</b> {item.why}</p>}
      {item.options && (
        <ul className="mx-t-opts">
          {item.options.map((o) => {
            const right = o.key === question.answer;
            return (
              <li key={o.key} className={right ? 'right' : ''}>
                <span className="mx-t-key">{right ? <Check size={16} /> : <X size={16} />}{o.key}</span>
                <div><b lang="zh">{options.find((x) => x.key === o.key)?.text}</b><p>{o.text}</p></div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

/** Ngữ pháp trọng tâm và cặp từ dễ nhầm của cả đề. */
function ExamPoints({ teach }) {
  return (
    <>
      {teach.grammar.map((g) => (
        <details key={g.pattern} className="mx-st-box">
          <summary>{g.pattern}</summary>
          <div className="mx-st">
            <p className="mx-t-form" lang="zh">{g.form}</p>
            <p>{g.use}</p>
            {g.note && <p style={{ whiteSpace: 'pre-line' }}>{g.note}</p>}
            <StudyText text={g.examples.join('\n')} noToggles />
            {g.mistakes.map((m) => (
              <div key={m.wrong} className="mx-t-mis">
                <p lang="zh" className="no"><X size={16} /> {m.wrong}</p>
                <p lang="zh" className="ok"><Check size={16} /> {m.right}</p>
                <p>{m.why}</p>
              </div>
            ))}
          </div>
        </details>
      ))}
      {teach.compare.map((c) => (
        <details key={c.tip} className="mx-st-box">
          <summary>Phân biệt {c.words.map((w) => w.zh).join(' / ')}</summary>
          <div><p className="mx-t-tip">{c.tip}</p><Words words={c.words.map((w) => ({ ...w, examples: [w.example] }))} /></div>
        </details>
      ))}
    </>
  );
}

/** Ô "trọng tâm cả đề" ở trang kết quả; đề chưa soạn phần này thì không hiện. */
export function WholeExam({ teach }) {
  if (!teach || teach.grammar.length + teach.compare.length === 0) return null;
  return (
    <details className="mx-st-box mx-t-whole">
      <summary>Ngữ pháp trọng tâm và từ dễ nhầm của cả đề</summary>
      <div><Toggles /><ExamPoints teach={teach} /></div>
    </details>
  );
}

/**
 * Khung chữa 1 câu, nằm dưới câu hỏi. Chưa mở đáp án (open = false) thì chỉ xem được từ mới và ngữ pháp,
 * không có phần giải thích. inReview: trang kết quả có nhiều câu nên khung đóng sẵn, bấm mới mở.
 */
export default function TeachPanel({ teach, question, section, open, inReview = false }) {
  const [tab, setTab] = useState('');
  useEffect(() => { setTab(open && !inReview ? 'explain' : ''); }, [question.id, open, inReview]);
  const item = teach?.questions?.[question.id];
  if (!teach) return null;
  const { words = [], grammar = [] } = item?.words ? item : (teach.sections[section.id] || {});
  const tabs = [
    open && item && ['explain', question.type === 'text' && !item.why ? 'Dịch đề' : 'Giải thích'],
    words.length > 0 && ['words', `Từ mới (${words.length})`],
    grammar.length > 0 && ['grammar', 'Ngữ pháp'],
    !inReview && ['exam', 'Cả đề']
  ].filter(Boolean);
  const active = tabs.some(([k]) => k === tab) ? tab : '';
  return (
    <section className="mx-teach">
      <div className="mx-teach-tabs">
        {tabs.map(([k, label]) => (
          <button key={k} type="button" aria-expanded={active === k} className={active === k ? 'on' : ''} onClick={() => setTab(active === k ? '' : k)}>{label}</button>
        ))}
      </div>
      {active && (
        <div className="mx-teach-body">
          {(active === 'grammar' || active === 'exam' || (active === 'words' && words.some((w) => w.examples))) && <Toggles withVi={active !== 'grammar'} />}
          {active === 'explain' && <Explain item={item} question={question} section={section} />}
          {active === 'words' && <Words words={words} />}
          {active === 'grammar' && <Grammar items={grammar} />}
          {active === 'exam' && <ExamPoints teach={teach} />}
        </div>
      )}
    </section>
  );
}
