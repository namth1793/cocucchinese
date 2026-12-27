import { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import api from '../api/client';
import StudyText from '../components/StudyText';
import { flatten } from './MockExamRoom';

/** "Mẹo làm bài và chiến lược", học trước khi thi: mỗi dạng bài 1 tab, học xong thì luyện đúng dạng đó trong đề. */
export default function ExamStrategy({ exam, onExit, onBack = onExit, backLabel = 'Về trang đề', onPractice }) {
  const [guide, setGuide] = useState(null);
  const [error, setError] = useState('');
  const [tab, setTab] = useState(0);
  useEffect(() => {
    api.get(`/mock-exams/${exam.id}/strategy`).then((r) => setGuide(r.data)).catch(() => setError('Chưa tải được bài hướng dẫn, bạn thử tải lại trang.'));
  }, [exam.id]);
  if (!guide) return <div className="page-loading">{error || 'Đang tải…'}</div>;
  const t = guide.tabs[tab];
  const next = guide.tabs[tab + 1];
  const start = t.first ? flatten(exam.sections).find((f) => f.q.id === t.first)?.index : undefined;
  const go = (i) => { setTab(i); window.scrollTo(0, 0); };
  return (
    <div className="mx-guide mx-scope">
      <button type="button" className="btn-secondary" onClick={onBack}><ArrowLeft size={15} /> {backLabel}</button>
      <h1>{guide.title}</h1>
      <div className="mx-guide-tabs" role="tablist">
        {guide.tabs.map((x, i) => (
          <button key={x.id} type="button" role="tab" aria-selected={i === tab} className={i === tab ? 'active' : ''} onClick={() => go(i)}>
            <b>{x.label}</b><span>{x.sub}</span>
          </button>
        ))}
      </div>
      <section>
        <h2>{t.title}</h2>
        <p className="mx-guide-lead">{t.lead}</p>
        <StudyText key={t.id} text={t.text} collapsible />
      </section>
      <div className="mx-guide-next">
        {start !== undefined && <button type="button" className={next ? 'btn-secondary' : 'btn-primary'} onClick={() => onPractice(start)}>Luyện dạng này trong đề</button>}
        {next ? <button type="button" className="btn-primary" onClick={() => go(tab + 1)}>Học tiếp: {next.label}</button>
          : <button type="button" className="btn-secondary" onClick={onExit}>Học xong, vào thi thử</button>}
      </div>
    </div>
  );
}
