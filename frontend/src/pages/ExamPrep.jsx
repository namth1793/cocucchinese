import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ChevronRight, Lock } from 'lucide-react';
import api from '../api/client';
import ExamFold from '../components/ExamFold';
import { EXAM_LEVELS, levelById } from '../constants/examLevels';
import '../styles/mockExam.css';

/** Các file HTML của mục "Ôn đề trước khi thi" (admin tải lên ở trang Phòng thi ảo). */
export function useReviewExams() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    api.get('/mock-exams', { params: { on: 1 } }).then((r) => setItems(r.data.filter((e) => e.kind === 'html'))).catch(() => setError('Không tải được phần ôn đề, vui lòng thử lại.'));
  }, []);
  return { items, error };
}

const GROUPS = [{ name: 'Ôn HSK', room: 'hsk' }, { name: 'Ôn HSKK (thi nói)', room: 'hskk' }];
// HSKK từ cấp 3 mới có đề: không hiện "Sắp có" cho HSKK 1, 2.
const NO_EXAM = ['hskk-1', 'hskk-2'];

/** Trong mục "Ôn đề trước khi thi": 2 mục gập HSK, HSKK; mở mục nào thì chọn cấp của mục đó. Cấp chưa có file thì không bấm được. */
export function PrepLevels({ items, error, group, onGroup }) {
  if (!items) return <p className="empty-state">{error || 'Đang tải…'}</p>;
  return GROUPS.map((g) => (
    <ExamFold key={g.room} id={`on-${g.room}`} title={g.name} small open={group === g.room} onToggle={() => onGroup(group === g.room ? '' : g.room)}>
      <div className="mx-level-grid">
        {EXAM_LEVELS.filter((l) => l.room === g.room).map((l) => {
          const count = items.filter((e) => e.examLevel === l.id).length;
          if (!count && NO_EXAM.includes(l.id)) return null;
          const body = (
            <>
              <span className="mx-level-badge">{l.id.slice(-1)}</span>
              <div><b>Ôn {l.label}</b><em>{count ? `${count} đề` : 'Sắp có'}</em></div>
            </>
          );
          return count
            ? <Link key={l.id} to={`/phong-thi/on/${l.id}`} className="mx-level-card">{body}</Link>
            : <div key={l.id} className="mx-level-card empty is-off">{body}</div>;
        })}
      </div>
    </ExamFold>
  ));
}

/** /phong-thi/on/:levelId = các file ôn đề của 1 cấp; bấm vào đề là mở đúng file HTML gốc. */
export default function ExamPrep() {
  const { levelId } = useParams();
  const level = levelById(levelId);
  const { items, error } = useReviewExams();
  useEffect(() => { document.title = level ? `Ôn đề ${level.label} trước khi thi | HSK360` : 'Ôn đề trước khi thi | HSK360'; }, [level]);
  const list = level && items ? items.filter((e) => e.examLevel === level.id) : null;

  return (
    <div className="container mx-scope" style={{ paddingBottom: 40 }}>
      <Link to={`/phong-thi?phong=on${level ? `&nhom=${level.room}` : ''}`} className="top-back-link" style={{ marginBottom: 10, display: 'inline-flex' }}><ArrowLeft size={14} /> Chọn cấp khác để ôn</Link>
      <h1 className="mx-prep-h1">{level ? `Ôn đề ${level.label} trước khi thi` : 'Không có cấp này'}</h1>
      {level && !list && <p className="empty-state">{error || 'Đang tải…'}</p>}
      {list && !list.length && <p className="empty-state">Phần ôn {level.label} đang được cập nhật.</p>}
      {list && list.length > 0 && (
        <ul className="mx-prep-list">
          {list.map((e) => (
            <li key={e.id}>
              <Link to={`/phong-thi/${e.id}?tu=on`} className="mx-prep-row">
                <b>{e.locked && <Lock size={15} aria-label="Cần mở khoá" />} {e.title}</b>
                <ChevronRight size={20} aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      )}
      {level && (
        <section className="mx-prep-go">
          <div><b>Ôn xong rồi?</b><p>Vào phòng thi để làm bài có tính giờ và chấm điểm như thi thật.</p></div>
          <Link to={`/phong-thi/cap/${level.id}`} className="btn-primary">Vào phòng thi {level.label}</Link>
        </section>
      )}
    </div>
  );
}
