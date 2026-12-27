import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { BookOpen, Clock, Gift, Search } from 'lucide-react';
import api from '../api/client';
import { formatVnd } from '../constants/enrollment';
import { groupCourses } from '../constants/menuGroups';
import CourseCover from '../components/CourseCover';

const norm = (t) => String(t || '').normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/gi, 'd').toLowerCase();

function CourseCard({ course: c, index }) {
  return (
    <Link to={`/courses/${c.id}`} className="pub-course-card">
      <CourseCover course={c} colorIndex={index} />
      <span className="pub-course-body">
        <span className="pub-course-name">{c.name}</span>
        <span className="pub-course-desc">{c.description || 'Xem lộ trình và nội dung chi tiết của khoá học.'}</span>
        <span className="pub-course-meta">
          <span><BookOpen size={13} /> {c.lessonCount} bài học</span>
          {c.duration && <span><Clock size={13} /> {c.duration}</span>}
        </span>
        {c.lessonCount === 0 && !c.examOnly ? <span className="pub-course-free">Bài học đang được cập nhật</span> : c.openAccess
          ? <span className="pub-course-free"><Gift size={13} /> {Number.isInteger(c.freeExams) ? `Miễn phí ${c.freeExams} đề mỗi bộ` : 'Miễn phí toàn bộ bài học'}</span>
          : <>
            {c.freeLessons > 0 && <span className="pub-course-free"><Gift size={13} /> Học thử miễn phí {c.freeLessons} bài đầu</span>}
            <span className="pub-course-price">{formatVnd(c.price)}</span>
          </>}
      </span>
    </Link>
  );
}

/**
 * Danh sách khoá học công khai, chia theo nhóm giống menu. ?nhom=<nhóm> chỉ hiện nhóm đó ("Xem tất cả" trên menu),
 * ?q=<từ khoá> tìm trong mọi khoá.
 */
export default function Courses() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [params, setParams] = useSearchParams();
  const q = params.get('q') || '';
  // Ô tìm kiếm giữ chữ riêng: đường dẫn cập nhật chậm hơn một nhịp, gõ dấu tiếng Việt sẽ bị mất chữ nếu đọc từ đó.
  const [text, setText] = useState(q);
  const input = useRef(null);
  const chips = useRef(null);
  const term = norm(q.trim());
  const groups = groupCourses(courses);
  const picked = term ? null : groups.find((g) => g.key === params.get('nhom'));
  const found = term ? courses.filter((c) => norm(`${c.name} ${c.code} ${c.description}`).includes(term)) : [];
  const shown = term ? (found.length ? [{ key: 'tim', label: 'Kết quả tìm kiếm', items: found }] : []) : picked ? [picked] : groups;

  useEffect(() => {
    api.get('/courses').then((res) => setCourses(res.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  useEffect(() => { if (document.activeElement !== input.current) setText(q); }, [q]);

  // Điện thoại: hàng nhóm cuộn ngang, đưa nhóm đang chọn vào tầm nhìn.
  useEffect(() => {
    const on = chips.current?.querySelector('.active');
    if (on) chips.current.scrollLeft = on.offsetLeft - chips.current.offsetLeft - 16;
  }, [picked?.key, groups.length]);

  return (
    <div>
      <div className="pub-hero">
        <h1>Chọn khoá học HSK phù hợp với bạn</h1>
        <p>Lộ trình rõ ràng theo từng cấp độ. Đăng ký, thanh toán và được cấp quyền học ngay bằng email của bạn.</p>
      </div>

      <label className="free-docs-search cl-search">
        <Search size={16} />
        <input ref={input} type="search" value={text} placeholder="Tìm sách, khoá học..." aria-label="Tìm sách, khoá học"
          onChange={(e) => { setText(e.target.value); setParams(e.target.value ? { q: e.target.value } : {}, { replace: true }); }} />
      </label>
      {groups.length > 1 && (
        <nav className="cl-groups" ref={chips} aria-label="Nhóm khoá học">
          <Link to="/courses" className={`tab-btn ${!picked && !term ? 'active' : ''}`}>Tất cả ({courses.length})</Link>
          {groups.map((g) => (
            <Link key={g.key} to={`/courses?nhom=${g.key}`} className={`tab-btn ${picked?.key === g.key ? 'active' : ''}`}>{g.label} ({g.items.length})</Link>
          ))}
        </nav>
      )}

      {loading && <p className="empty-state">Đang tải...</p>}
      {shown.map((g) => (
        <section key={g.key} className="cl-section">
          <h2 className="pub-section-title">{g.label} <small>{g.items.length} khoá</small></h2>
          <div className="pub-course-grid">
            {g.items.map((c, i) => <CourseCard key={c.id} course={c} index={i} />)}
          </div>
        </section>
      ))}
      {!loading && term && !found.length && <p className="empty-state">Không tìm thấy khoá nào cho "<b>{q.trim()}</b>". <Link to="/courses">Xem tất cả</Link></p>}
      {!loading && courses.length === 0 && <p className="empty-state">Hiện chưa có khoá học nào mở đăng ký.</p>}
    </div>
  );
}
