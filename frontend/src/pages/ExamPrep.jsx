import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ChevronRight, Lock } from 'lucide-react';
import api from '../api/client';
import { EXAM_LEVELS, levelById } from '../constants/examLevels';
import '../styles/mockExam.css';

// Chuyên mục bài viết dùng để ôn. Bài có tên cấp trong đường dẫn (vd. luyen-nghe-hsk-3) tự vào đúng cấp đó.
const POST_CATEGORIES = ['Kinh nghiệm học tiếng Trung', 'Từ vựng HSK 3.0'];
const STRUCTURE_POST = '/bai-viet/cau-truc-de-thi-hsk-3-0';

/** Bài viết thuộc cấp nào: "...-hsk-3..." nhưng bỏ "hsk-3-0" (tên chuẩn HSK 3.0). Bài thi nói dùng cho cả HSKK. */
export function postInLevel(slug, level) {
  const n = level.id.slice(-1);
  if (!new RegExp(`(^|-)hskk?-${n}(?!-0)(-|$)`).test(slug)) return false;
  return level.room === 'hsk' || /(^|-)(thi-noi|hskk)-/.test(slug);
}

/** Những gì có sẵn trên web để ôn 1 cấp. */
export function prepOf(level, { exams, folders, posts }) {
  const mine = exams.filter((e) => e.examLevel === level.id && e.kind !== 'html' && e.allowPractice);
  const folder = level.room === 'hsk' ? folders.find((f) => f.slug === level.id && f.lessons.some((l) => l.ready)) : null;
  const prep = { strategy: mine.find((e) => e.hasStrategy) || null, exams: mine, folder, posts: posts.filter((p) => postInLevel(p.slug, level)) };
  return { ...prep, empty: !prep.exams.length && !folder && !prep.posts.length };
}

/** Tải ngữ pháp + bài viết để ôn; phần nào lỗi thì coi như chưa có, không chặn cả trang. */
export function usePrepSources(on) {
  const [data, setData] = useState(null);
  useEffect(() => {
    if (!on || data) return;
    const grammar = api.get('/courses/grammar').then((r) => r.data.folders).catch(() => []);
    const posts = Promise.all(POST_CATEGORIES.map((category) => api.get('/posts', { params: { category } }).then((r) => r.data.items).catch(() => [])));
    Promise.all([grammar, posts]).then(([folders, lists]) => setData({ folders, posts: lists.flat() }));
  }, [on, data]);
  return data;
}

const summary = (p) => [
  p.strategy && 'Mẹo làm bài',
  p.exams.length && `${p.exams.length} đề luyện từng câu`,
  p.folder && 'Ngữ pháp',
  p.posts.length && `${p.posts.length} bài đọc`
].filter(Boolean).join(' · ');

/** Ô "Ôn đề trước khi thi" ở trang chọn phòng: chọn cấp để ôn. Cấp chưa có gì thì không bấm được. */
export function PrepLevels({ exams, sources }) {
  if (!sources) return <p className="empty-state">Đang tải…</p>;
  return (
    <div className="mx-level-grid">
      {EXAM_LEVELS.map((l) => {
        const prep = prepOf(l, { exams, ...sources });
        const body = (
          <>
            <span className="mx-level-badge">{l.id.slice(-1)}</span>
            <div><b>Ôn {l.label}</b><em>{prep.empty ? 'Sắp có' : summary(prep)}</em></div>
          </>
        );
        return prep.empty
          ? <div key={l.id} className="mx-level-card empty is-off">{body}</div>
          : <Link key={l.id} to={`/phong-thi/on/${l.id}`} className="mx-level-card">{body}</Link>;
      })}
    </div>
  );
}

function Row({ to, title, sub }) {
  return <li><Link to={to} className="mx-prep-row"><span><b>{title}</b>{sub && <small>{sub}</small>}</span><ChevronRight size={20} aria-hidden="true" /></Link></li>;
}

/** /phong-thi/on/:levelId = ôn 1 cấp theo thứ tự: học mẹo, ôn kiến thức, luyện từng câu, rồi vào phòng thi. */
export default function ExamPrep() {
  const { levelId } = useParams();
  const level = levelById(levelId);
  const [exams, setExams] = useState(null);
  const [error, setError] = useState('');
  const sources = usePrepSources(true);
  useEffect(() => {
    api.get('/mock-exams').then((r) => setExams(r.data)).catch(() => setError('Không tải được phần ôn, vui lòng thử lại.'));
  }, []);
  useEffect(() => { document.title = level ? `Ôn đề ${level.label} trước khi thi | HSK360` : 'Ôn đề trước khi thi | HSK360'; }, [level]);
  const prep = useMemo(() => (level && exams && sources ? prepOf(level, { exams, ...sources }) : null), [level, exams, sources]);

  const back = <Link to="/phong-thi?phong=on" className="top-back-link" style={{ marginBottom: 10, display: 'inline-flex' }}><ArrowLeft size={14} /> Chọn cấp khác để ôn</Link>;
  if (!level) return <div className="container mx-scope">{back}<p className="empty-state">Không có cấp này.</p></div>;

  const examCount = (exams || []).filter((e) => e.examLevel === level.id).length;
  const steps = [];
  if (prep) {
    if (prep.strategy || prep.posts.length) {
      steps.push({
        title: level.room === 'hsk' && !prep.strategy && prep.posts.every((p) => p.slug.startsWith('tu-vung')) ? 'Ôn từ vựng' : 'Học cách làm bài',
        body: (
          <ul className="mx-prep-list">
            {prep.strategy && <Row to={`/phong-thi/${prep.strategy.id}?buoc=hoc&tu=on`} title="Mẹo làm bài và chiến lược" sub="Từng dạng bài: cách làm, bẫy hay gặp, chia thời gian" />}
            {prep.posts.map((p) => <Row key={p.slug} to={`/bai-viet/${p.slug}`} title={p.title} />)}
          </ul>
        )
      });
    }
    if (prep.folder) {
      steps.push({ title: 'Ôn ngữ pháp', body: <ul className="mx-prep-list"><Row to={`/ngu-phap/${prep.folder.slug}`} title={prep.folder.name} sub={`${prep.folder.lessons.filter((l) => l.ready).length} bài`} /></ul> });
    }
    if (prep.exams.length) {
      steps.push({
        title: level.room === 'hskk' ? 'Học bài mẫu và luyện nói từng câu' : 'Luyện từng câu, xem đáp án ngay',
        lead: `Không tính giờ, không lưu điểm.${prep.exams.length > 2 ? ' Nên luyện vài đề đầu, để dành các đề sau cho lúc thi thử.' : ''}`,
        body: (
          <ul className="mx-prep-list">
            {prep.exams.map((e) => (
              <li key={e.id} className="mx-prep-exam">
                <span><b>{e.locked && <Lock size={14} aria-label="Cần mở khoá" />} {e.title}</b><small>{e.questionCount} câu{e.hasTeach ? ' · có giải thích từng câu' : ''}</small></span>
                <span className="mx-prep-btns">
                  {e.hasGuide && <Link to={`/phong-thi/${e.id}?buoc=hoc&tu=on`} className="btn-secondary">Học cách làm</Link>}
                  <Link to={`/phong-thi/${e.id}?buoc=luyen&tu=on`} className="btn-secondary">Luyện từng câu</Link>
                </span>
              </li>
            ))}
          </ul>
        )
      });
    }
  }

  return (
    <div className="container mx-scope" style={{ paddingBottom: 40 }}>
      {back}
      <h1 className="mx-prep-h1">Ôn {level.label} trước khi thi</h1>
      {level.room === 'hsk' && <p className="mx-prep-lead">Chưa biết đề mới gồm những phần nào? <Link to={STRUCTURE_POST}>Xem cấu trúc đề thi HSK 3.0</Link></p>}
      {error && <p className="empty-state">{error}</p>}
      {!prep && !error && <p className="empty-state">Đang tải…</p>}
      {prep?.empty && <p className="empty-state">Phần ôn {level.label} đang được soạn.</p>}
      {steps.map((s, i) => (
        <section key={s.title} className="mx-prep-step">
          <h2><span>{i + 1}</span>{s.title}</h2>
          {s.lead && <p>{s.lead}</p>}
          {s.body}
        </section>
      ))}
      {prep && examCount > 0 && (
        <section className="mx-prep-go">
          <div><b>Ôn xong rồi?</b><p>Phòng thi {level.label} có {examCount} đề, làm bài và chấm điểm như thi thật.</p></div>
          <Link to={`/phong-thi/cap/${level.id}`} className="btn-primary">Vào phòng thi {level.label}</Link>
        </section>
      )}
    </div>
  );
}
