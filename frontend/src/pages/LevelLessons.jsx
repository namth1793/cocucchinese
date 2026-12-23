import { useEffect, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { FileCheck2, FileText, ExternalLink } from 'lucide-react';
import api from '../api/client';
import { TEST_KINDS } from '../constants/testKinds';
import ProgressBar from '../components/ProgressBar';
import { LessonThumb, hasLessonCovers } from '../components/LessonCover';

export default function LevelLessons() {
  const { levelId } = useParams();
  const [level, setLevel] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [summaries, setSummaries] = useState({});
  const [examGroups, setExamGroups] = useState([]);
  const [tests, setTests] = useState([]);

  useEffect(() => {
    api.get('/course-tests', { params: { levelId } }).then((res) => setTests(res.data.filter((t) => t.published))).catch(() => setTests([]));
    api.get(`/levels/${levelId}`).then((res) => setLevel(res.data));
    api.get('/lessons', { params: { levelId } }).then(async (res) => {
      const sorted = [...res.data].sort((a, b) => a.order - b.order);
      setLessons(sorted);
      const entries = await Promise.all(sorted.map(async (l) => {
        try {
          const r = await api.get(`/progress/${l.id}/summary`);
          return [l.id, r.data.overallPercent];
        } catch (e) {
          return [l.id, 0];
        }
      }));
      setSummaries(Object.fromEntries(entries));
    });
    api.get('/exam-papers', { params: { levelId } }).then((res) => {
      const byGroup = {};
      res.data.forEach((p) => {
        if (!byGroup[p.group]) byGroup[p.group] = [];
        byGroup[p.group].push(p);
      });
      const groups = Object.keys(byGroup).sort().map((g) => ({
        group: g,
        papers: byGroup[g].sort((a, b) => (a.order || 0) - (b.order || 0)),
      }));
      setExamGroups(groups);
    });
  }, [levelId]);

  const withCovers = hasLessonCovers(lessons);
  if (level?.type === 'GRAMMAR') return <Navigate to={`/ngu-phap/${level.grammarLevel ? `hsk-${level.grammarLevel}` : level.id}`} replace />;

  return (
    <div>
      <Link to="/" className="top-back-link">← Khoá học của tôi</Link>
      <h1 className="page-title">{level ? level.name : '...'}</h1>

      {examGroups.length > 0 && (
        <div className="card" style={{ marginBottom: 20 }}>
          <h2 style={{ marginTop: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
            <FileText size={19} /> Đề thi thử
          </h2>
          {examGroups.map(({ group, papers }) => (
            <div key={group} style={{ marginBottom: 14 }}>
              <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 8 }}>{group}</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {papers.filter((p) => p.url).map((p) => (
                  <Link
                    key={p.id}
                    to={`/exam/${p.id}`}
                    className="btn-secondary"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                  >
                    {p.title} <ExternalLink size={14} />
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {!level?.examOnly && lessons.map((lesson) => (
        <Link to={lesson.htmlOnly ? `/lessons/${lesson.id}/html` : `/lessons/${lesson.id}`} key={lesson.id} className="lesson-row">
          <span className="lesson-row-num">{String(lesson.order).padStart(2, '0')}</span>
          {withCovers && <LessonThumb lesson={lesson} courseCover={level?.coverUrl} />}
          <div className="lesson-row-main">
            <div className="lesson-row-title">{lesson.title}</div>
            <div className="lesson-row-desc">{lesson.description}</div>
          </div>
          <div style={{ width: 84, flexShrink: 0 }}>
            <ProgressBar percent={summaries[lesson.id] || 0} />
          </div>
        </Link>
      ))}
      {TEST_KINDS.map((k) => {
        const items = tests.filter((t) => (t.kind || 'test') === k.value);
        if (!items.length) return null;
        return (
          <div key={k.value}>
            <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}><FileCheck2 size={19} /> {k.label}</h2>
            {items.map((t, i) => (
              <Link to={`/tests/${t.id}`} key={t.id} className="lesson-row">
                <span className="lesson-row-num">{String(i + 1).padStart(2, '0')}</span>
                <div className="lesson-row-main"><div className="lesson-row-title">{t.title}</div></div>
              </Link>
            ))}
          </div>
        );
      })}
      {lessons.length === 0 && examGroups.length === 0 && tests.length === 0 && <p className="empty-state">Chưa có bài học trong cấp độ này.</p>}
    </div>
  );
}
