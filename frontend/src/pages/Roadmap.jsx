import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Route } from 'lucide-react';
import api from '../api/client';
import PageHeader from '../components/PageHeader';
import { RoadmapList } from '../components/LessonProgress';

/** "Lộ trình của tôi": học tới đâu, bài nào xong, bài nào còn thiếu, tuần này học mấy buổi. */
export default function Roadmap() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [courseId, setCourseId] = useState('');

  useEffect(() => {
    api.get('/progress/roadmap').then((res) => setData(res.data)).catch(() => setError('Không tải được lộ trình, vui lòng thử lại.'));
  }, []);

  const course = data?.courses.find((c) => c.courseId === courseId) || data?.courses[0];
  const left = data ? Math.max(0, data.weekGoal - data.weekSessions) : 0;

  return (
    <div>
      <PageHeader icon={Route} title="Lộ trình của tôi" subtitle="Xem bạn đã học tới đâu và còn thiếu bài nào" />
      {error && <p className="empty-state">{error}</p>}
      {!data && !error && <p className="empty-state">Đang tải...</p>}
      {data && !course && (
        <div className="card" style={{ textAlign: 'center' }}>
          <p style={{ marginTop: 0 }}>Bạn chưa bắt đầu khoá nào. Chọn một khoá và học bài đầu tiên, lộ trình sẽ hiện ở đây.</p>
          <Link to="/courses" className="btn-primary">Chọn khoá học</Link>
        </div>
      )}
      {course && (
        <>
          {data.courses.length > 1 && (
            <div className="tabs">
              {data.courses.map((c) => (
                <button key={c.courseId} type="button" className={`tab-btn ${c === course ? 'active' : ''}`} onClick={() => setCourseId(c.courseId)}>{c.name}</button>
              ))}
            </div>
          )}

          <section className="roadmap-head">
            <h2>{course.name}</h2>
            <p className="roadmap-count"><b>{course.done}/{course.total}</b> bài đã xong</p>
            <div className="roadmap-track" role="progressbar" aria-valuenow={course.percent} aria-valuemin={0} aria-valuemax={100} aria-label="Tiến độ khoá học">
              <span style={{ width: `${course.percent}%` }} />
            </div>
            <dl className="roadmap-facts">
              <div><dt>Cúp</dt><dd>{course.cups}/{course.maxCups}</dd></div>
              <div><dt>Điểm trung bình</dt><dd>{course.avgPercent ?? '—'}</dd></div>
              <div>
                <dt>Tuần này</dt>
                <dd>{data.weekSessions}/{data.weekGoal} buổi</dd>
              </div>
            </dl>
            <p className="roadmap-week">
              {left ? `Học thêm ${left} buổi nữa là đủ mục tiêu tuần này. Mỗi ngày học từ 10 phút tính là 1 buổi.` : 'Bạn đã đủ mục tiêu tuần này. Giữ nhịp nhé!'}
            </p>
            {course.next
              ? <Link to={`/lessons/${course.next.id}`} className="btn-primary roadmap-next"><span>{course.started ? 'Học tiếp' : 'Bắt đầu'}: {course.next.title}</span> <ArrowRight size={17} /></Link>
              : <p className="lesson-state is-done">Bạn đã học xong toàn bộ khoá này.</p>}
          </section>

          <RoadmapList lessons={course.lessons.length ? course.lessons : course.workbook} />
          {course.workbook.length > 0 && course.lessons.length > 0 && (
            <>
              <h2 className="roadmap-sub">Sách bài tập <span>{course.workbook.filter((l) => l.done).length}/{course.workbook.length} bài đã xong</span></h2>
              <RoadmapList lessons={course.workbook} />
            </>
          )}
          <p className="roadmap-rule">Làm hết các phần và bài kiểm tra trong bài được 1 cúp, từ 70 điểm được 2 cúp, từ 90 điểm được 3 cúp. Làm lại thì tính điểm cao nhất.</p>
        </>
      )}
    </div>
  );
}
