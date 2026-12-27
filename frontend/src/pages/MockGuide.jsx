import { useState } from 'react';
import { ArrowLeft, Lightbulb, ScrollText } from 'lucide-react';
import StudyText from '../components/StudyText';
import { MxAudio, MxImage } from '../components/MockQuestion';
import { flatten } from './MockExamRoom';

/** 1 câu trong màn học: đề, bài mẫu hiện sẵn để giáo viên dạy, nút mở gợi ý và lời bài nghe. */
function GuideCard({ f }) {
  const [open, setOpen] = useState('');
  const { q } = f;
  const pick = (k) => setOpen((v) => (v === k ? '' : k));
  return (
    <article className="mx-guide-card">
      <span className="mx-q-badge">Câu {f.index + 1}</span>
      <MxImage src={q.imageUrl} className="mx-q-img" alt={q.prompt.split('\n')[0]} />
      <p className="mx-q-prompt">{q.prompt}</p>
      <MxAudio src={q.audioUrl} />
      <div className="mx-guide-btns">
        {q.hints && <button type="button" className={open === 'hints' ? 'on' : ''} onClick={() => pick('hints')}><Lightbulb size={15} /> Gợi ý và từ khoá</button>}
        {q.transcript && <button type="button" className={open === 'transcript' ? 'on' : ''} onClick={() => pick('transcript')}><ScrollText size={15} /> Lời bài nghe</button>}
      </div>
      {open && <div className="mx-guide-extra"><StudyText key={open} text={q[open]} /></div>}
      {q.sampleAnswer && <><h3>Bài mẫu</h3><StudyText text={q.sampleAnswer} /></>}
    </article>
  );
}

/** Bước 1 "Học cách làm": mỗi phần thi 1 tab, trên là hướng dẫn, dưới là các câu kèm bài mẫu. */
export default function MockGuide({ exam, onExit, onPractice, backLabel = 'Về trang đề' }) {
  const [tab, setTab] = useState(0);
  const flat = flatten(exam.sections);
  const section = exam.sections[tab];
  const items = flat.filter((f) => f.sectionIndex === tab);
  const go = (i) => { setTab(i); window.scrollTo(0, 0); };
  return (
    <div className="mx-guide mx-scope">
      <button type="button" className="btn-secondary" onClick={onExit}><ArrowLeft size={15} /> {backLabel}</button>
      <h1>Học cách làm · {exam.title}</h1>
      <div className="mx-guide-tabs" role="tablist">
        {exam.sections.map((s, i) => (
          <button key={s.id} type="button" role="tab" aria-selected={i === tab} className={i === tab ? 'active' : ''} onClick={() => go(i)}>
            <b>Phần {i + 1}</b><span>{(s.title.match(/\(([^)]+)\)/) || [])[1] || s.title}</span>
          </button>
        ))}
      </div>
      <section>
        <h2>{section.title}</h2>
        {section.instruction && <p className="mx-guide-lead">{section.instruction}</p>}
        {section.guide && <StudyText key={section.id} text={section.guide} collapsible />}
      </section>
      <h2>Các câu trong đề và bài mẫu</h2>
      <div className="mx-guide-list">{items.map((f) => <GuideCard key={f.q.id} f={f} />)}</div>
      <div className="mx-guide-next">
        <button type="button" className="btn-primary" onClick={() => onPractice(items[0].index)}>Luyện nói {items.length} câu phần này</button>
        {tab < exam.sections.length - 1 && <button type="button" className="btn-secondary" onClick={() => go(tab + 1)}>Học tiếp phần {tab + 2}</button>}
      </div>
    </div>
  );
}
