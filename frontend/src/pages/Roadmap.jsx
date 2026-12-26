import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Route } from 'lucide-react';
import api from '../api/client';
import ClassRoadmap from '../components/ClassRoadmap';
import GoalPanel from '../components/GoalPanel';
import PageHeader from '../components/PageHeader';
import { RoadmapList } from '../components/LessonProgress';

/**
 * "Lộ trình của tôi": lớp có giáo viên đi theo buổi học trong trang điểm danh (ClassRoadmap).
 * Phần tự học (điều kiện, thưởng) chỉ có khi quản trị mở (data.selfStudy).
 */
export default function Roadmap() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [courseId, setCourseId] = useState('');

  useEffect(() => {
    api.get('/progress/roadmap').then((res) => setData(res.data)).catch(() => setError('Không tải được lộ trình, vui lòng thử lại.'));
  }, []);

  // Khoá chưa học: tải riêng khi học viên chọn xem trước.
  const open = async (id) => {
    setError('');
    if (!data.courses.some((c) => c.courseId === id)) {
      try {
        const res = await api.get('/progress/roadmap', { params: { levelId: id } });
        setData((d) => ({ ...d, courses: [...d.courses, ...res.data.courses], others: d.others.filter((o) => o.courseId !== id) }));
      } catch { setError('Không tải được khoá này, vui lòng thử lại.'); return; }
    }
    setCourseId(id);
  };

  const course = data?.courses.find((c) => c.courseId === courseId) || data?.courses[0];
  const left = data ? Math.max(0, data.weekGoal - data.weekSessions) : 0;

  return (
    <div>
      <PageHeader icon={Route} title="Lộ trình của tôi" subtitle="Xem bạn đã học tới đâu và còn thiếu bài nào" />
      {error && <p className="empty-state">{error}</p>}
      {!data && !error && <p className="empty-state">Đang tải...</p>}
      {data?.classes.map((c) => <ClassRoadmap key={c.classId} data={c} />)}
      {data && !data.selfStudy && data.classes.length === 0 && (
        <div className="card roadmap-empty">
          <h2>Bạn chưa có lớp nào trên web</h2>
          <p>Lộ trình dành cho học viên đang học lớp có giáo viên. Nếu bạn đang học ở lớp, nhắn Zalo <a href="https://zalo.me/0971782882" target="_blank" rel="noopener noreferrer">0971782882</a> kèm tên lớp để được thêm vào.</p>
          <Link to="/courses" className="btn-secondary">Xem các khoá học</Link>
        </div>
      )}
      {data?.selfStudy && data.classes.length > 0 && <h2 className="roadmap-sub">Tự học thêm</h2>}
      {data?.selfStudy && !course && (
        <div className="card" style={{ textAlign: 'center' }}>
          <p style={{ margin: 0 }}>Bạn chưa bắt đầu khoá nào. Chọn một khoá ở dưới để xem lộ trình rồi học bài đầu tiên.</p>
        </div>
      )}
      {data?.others.length > 0 && (
        <div className="form-field roadmap-pick">
          <label htmlFor="roadmap-other">{course ? 'Xem lộ trình khoá khác' : 'Chọn khoá'}</label>
          <select id="roadmap-other" value="" onChange={(e) => open(e.target.value)}>
            <option value="" disabled>Chọn khoá học</option>
            {data.others.map((o) => <option key={o.courseId} value={o.courseId}>{o.name} ({o.total} bài)</option>)}
          </select>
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
              {!course.started ? 'Mỗi ngày học từ 10 phút tính là 1 buổi.' : left ? `Học thêm ${left} buổi nữa là đủ mục tiêu tuần này. Mỗi ngày học từ 10 phút tính là 1 buổi.` : 'Bạn đã đủ mục tiêu tuần này. Giữ nhịp nhé!'}
            </p>
            {course.next
              ? <Link to={`/lessons/${course.next.id}`} className="btn-primary roadmap-next"><span>{course.started ? 'Học tiếp' : 'Bắt đầu'}: {course.next.title}</span> <ArrowRight size={17} /></Link>
              : <p className="lesson-state is-done">Bạn đã học xong toàn bộ khoá này.</p>}
          </section>

          <GoalPanel goal={course.goal} />

          <h2 className="roadmap-sub">Danh sách bài học <span>{course.done}/{course.total} bài đã xong</span></h2>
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
