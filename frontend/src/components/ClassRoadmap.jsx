import { Link } from 'react-router-dom';
import { Cups, DoneMark, missingText } from './LessonProgress';

const WEEKDAYS = ['Chủ Nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];
/** "2026-12-30" -> "Thứ 4, 30/12/2026". */
export const dayLabel = (key) => (key ? `${WEEKDAYS[new Date(`${key}T00:00:00Z`).getUTCDay()]}, ${key.split('-').reverse().join('/')}` : 'Chưa có lịch');
export const MARKS = { present: 'Có mặt', late: 'Đi muộn', excused: 'Nghỉ có phép', unexcused: 'Nghỉ không phép', before: 'Trước khi vào lớp', none: 'Chưa điểm danh' };
export const partText = (part) => (part ? ` (buổi ${part} của bài)` : '');

function ExerciseLine({ lesson, held, missed }) {
  if (lesson.done) return <span className="roadmap-score">Bài tập đã xong{lesson.percent !== null ? `, ${lesson.percent} điểm` : ''} <Cups count={lesson.cups} /></span>;
  if (!held) return null;
  return <span className="roadmap-missing">{missed ? 'Bạn nghỉ buổi này, học bù trên web. ' : ''}{missingText(lesson) || 'Chưa làm bài tập'}</span>;
}

/** Lộ trình của học viên trong 1 lớp có giáo viên: từng buổi học, có mặt hay nghỉ, bài tập đã làm chưa. */
export default function ClassRoadmap({ data }) {
  const lessonOf = new Map(data.lessons.map((l) => [l.id, l]));
  const title = (ids) => ids.map((id) => lessonOf.get(id)?.title).filter(Boolean).join(' và ');
  const percent = data.total ? Math.round((data.held / data.total) * 100) : 0;
  const todo = data.todo.map((id) => lessonOf.get(id)).filter(Boolean);
  const nextNumber = data.next?.number;
  return (
    <>
      <section className="roadmap-head">
        <h2>{data.name}</h2>
        <p className="track-sub">{data.courseName}{data.days ? ` · Học ${data.days}` : ''}</p>
        <p className="roadmap-count"><b>{data.held}/{data.total}</b> buổi lớp đã học</p>
        <div className="roadmap-track" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-label="Số buổi lớp đã học"><span style={{ width: `${percent}%` }} /></div>
        <dl className="roadmap-facts">
          <div><dt>Bạn có mặt</dt><dd>{data.attended} buổi</dd></div>
          <div><dt>Bạn nghỉ</dt><dd>{data.absent} buổi</dd></div>
          <div><dt>Bài tập trên web</dt><dd>{data.homeworkDone}/{data.taught} bài</dd></div>
        </dl>
        {data.next && (
          <p className="class-next">
            <b>Buổi tới: {dayLabel(data.next.date)}</b>
            {data.next.lessonIds.length ? `${title(data.next.lessonIds)}${partText(data.next.part)}` : 'Ôn tập'}
          </p>
        )}
        {!data.next && data.total > 0 && <p className="lesson-state is-done">Lớp đã học hết chương trình.</p>}
      </section>

      {todo.length > 0 && (
        <>
          <h2 className="roadmap-sub">Bài tập cần làm <span>{todo.length} bài</span></h2>
          <ul className="roadmap-list">
            {todo.map((l) => (
              <li key={l.id}>
                <Link to={`/lessons/${l.id}`} className="roadmap-row">
                  <DoneMark status="doing">!</DoneMark>
                  <span className="roadmap-body">
                    <span className="roadmap-title">{l.title}</span>
                    <span className="roadmap-missing">{data.missedLessons.includes(l.id) ? 'Bạn nghỉ buổi này, học bù trên web. ' : ''}{missingText(l)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}

      <h2 className="roadmap-sub">Các buổi học {data.endDate && data.next && <span>Dự kiến xong {dayLabel(data.endDate)}</span>}</h2>
      <ol className="roadmap-list session-list">
        {data.sessions.map((s) => {
          const held = s.state === 'held';
          const lessons = s.lessonIds.map((id) => lessonOf.get(id)).filter(Boolean);
          return (
            <li key={s.number}>
              <div className={`roadmap-row ${s.number === nextNumber ? 'is-soon' : ''}`}>
                <DoneMark status={held ? 'done' : 'new'}>{s.number}</DoneMark>
                <span className="roadmap-body">
                  <span className="roadmap-score">Buổi {s.number} · {dayLabel(s.date)}</span>
                  {lessons.length === 0 && <span className="roadmap-title">Ôn tập</span>}
                  {lessons.map((l) => (
                    <span key={l.id} className="roadmap-body">
                      <Link to={`/lessons/${l.id}`} className="session-lesson">{l.title}{partText(s.part)}</Link>
                      <ExerciseLine lesson={l} held={data.todo.includes(l.id)} missed={data.missedLessons.includes(l.id)} />
                    </span>
                  ))}
                </span>
                {held ? <span className={`session-tag is-${s.mark}`}>{MARKS[s.mark]}</span> : s.number === nextNumber ? <span className="session-tag">Buổi tới</span> : null}
              </div>
            </li>
          );
        })}
      </ol>
      <p className="roadmap-rule">Buổi học và điểm danh do giáo viên ghi. Ngày của các buổi chưa học được tính theo lịch lớp, lớp nghỉ thì ngày sẽ lùi lại.</p>
    </>
  );
}
