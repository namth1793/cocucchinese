import { useEffect, useMemo, useState } from 'react';
import { ChevronDown, MessageCircle } from 'lucide-react';
import api from '../../api/client';
import { RoadmapList } from '../../components/LessonProgress';

const FLAGS = {
  idle: 'Nghỉ lâu',
  new: 'Chưa học',
  ok: 'Đang học',
  done: 'Xong khoá'
};
const ORDER = { idle: 0, new: 1, ok: 2, done: 3 };
const PAGE = 50;

const fold = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase();
const dayText = (n) => (n === null ? 'chưa học buổi nào' : n === 0 ? 'hôm nay' : n === 1 ? 'hôm qua' : `${n} ngày trước`);
const zaloHref = (phone) => `https://zalo.me/${phone.replace(/\D/g, '')}`;

function StudentRow({ row }) {
  const [open, setOpen] = useState(false);
  const [detail, setDetail] = useState(null);
  const [error, setError] = useState('');
  const toggle = () => {
    setOpen(!open);
    if (!detail) {
      api.get(`/progress/roadmap/students/${row.userId}/${row.courseId}`).then((res) => setDetail(res.data)).catch(() => setError('Không tải được, vui lòng thử lại.'));
    }
  };
  return (
    <article className="track-row">
      <div className="track-main">
        <div className="track-who">
          <b>{row.name}</b> <span className={`track-flag is-${row.flag}`}>{row.flag === 'idle' ? `Nghỉ ${row.idleDays} ngày` : FLAGS[row.flag]}</span>
          <span className="track-sub">{row.courseName}{row.enrolled ? ' · Đã mua' : ' · Học miễn phí'}</span>
        </div>
        <div className="track-progress">
          <span><b>{row.done}/{row.total}</b> bài đã xong</span>
          <span className="roadmap-track"><span style={{ width: `${row.percent}%` }} /></span>
          <span className="track-sub">{row.next ? `Đang ở: ${row.next.title}` : 'Đã học hết các bài'}</span>
        </div>
        <dl className="track-facts">
          <div><dt>Điểm TB</dt><dd>{row.avgPercent ?? '—'}</dd></div>
          <div><dt>Cúp</dt><dd>{row.cups}/{row.maxCups}</dd></div>
          <div><dt>Tuần này</dt><dd>{row.weekSessions}/{row.weekGoal} buổi</dd></div>
          <div><dt>Lần học cuối</dt><dd>{dayText(row.idleDays)}</dd></div>
        </dl>
        <div className="track-actions">
          {row.phone && <a href={zaloHref(row.phone)} target="_blank" rel="noopener noreferrer" className="btn-secondary"><MessageCircle size={15} /> Nhắn Zalo</a>}
          <button type="button" className="btn-secondary" aria-expanded={open} onClick={toggle}>Xem từng bài <ChevronDown size={15} style={{ transform: open ? 'rotate(180deg)' : 'none' }} /></button>
        </div>
      </div>
      {open && (
        <div className="track-detail">
          <p className="track-sub">{[row.phone, row.email].filter(Boolean).join(' · ')}</p>
          {error && <p className="form-error">{error}</p>}
          {!detail && !error && <p className="empty-state">Đang tải...</p>}
          {detail && <RoadmapList lessons={detail.lessons.length ? detail.lessons : detail.workbook} readOnly />}
          {detail?.lessons.length > 0 && detail.workbook.length > 0 && (
            <>
              <h3 className="roadmap-sub">Sách bài tập</h3>
              <RoadmapList lessons={detail.workbook} readOnly />
            </>
          )}
        </div>
      )}
    </article>
  );
}

/** Theo dõi học viên: ai học tới đâu, thiếu bài nào, ai nghỉ lâu cần nhắn. */
export default function AdminRoadmap() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [flag, setFlag] = useState('');
  const [courseId, setCourseId] = useState('');
  const [who, setWho] = useState('');
  const [q, setQ] = useState('');
  const [shown, setShown] = useState(PAGE);

  useEffect(() => {
    api.get('/progress/roadmap/students').then((res) => setData(res.data)).catch(() => setError('Không tải được danh sách, vui lòng thử lại.'));
  }, []);

  // Lọc theo khoá, đã mua, tên trước; các nút trạng thái đếm trên phần còn lại.
  const base = useMemo(() => {
    const key = fold(q.trim());
    return (data?.rows || []).filter((r) => (!courseId || r.courseId === courseId)
      && (!who || (who === 'paid') === r.enrolled)
      && (!key || fold(`${r.name} ${r.phone} ${r.email}`).includes(key)));
  }, [data, courseId, who, q]);
  const rows = base.filter((r) => !flag || r.flag === flag)
    .sort((a, b) => Number(b.enrolled) - Number(a.enrolled) || ORDER[a.flag] - ORDER[b.flag] || (b.idleDays ?? 0) - (a.idleDays ?? 0));
  const courses = (data?.courses || []).filter((c) => data.rows.some((r) => r.courseId === c.id));
  const change = (fn) => (v) => { fn(v); setShown(PAGE); };

  return (
    <div>
      <h2 style={{ marginTop: 0 }}>Theo dõi học viên</h2>
      <p className="page-sub">Ai học tới đâu, còn thiếu bài nào. Học viên nghỉ từ {data?.idleDays ?? 5} ngày được xếp lên đầu để bạn nhắn Zalo.</p>
      {error && <p className="empty-state">{error}</p>}
      {!data && !error && <p className="empty-state">Đang tải...</p>}
      {data && (
        <>
          <div className="tabs">
            {['', 'idle', 'new', 'ok', 'done'].map((f) => (
              <button key={f} type="button" className={`tab-btn ${flag === f ? 'active' : ''}`} onClick={() => change(setFlag)(f)}>
                {f ? FLAGS[f] : 'Tất cả'} ({f ? base.filter((r) => r.flag === f).length : base.length})
              </button>
            ))}
          </div>
          <div className="admin-form-row" style={{ marginBottom: 12 }}>
            <div className="form-field"><label htmlFor="rm-q">Tìm học viên</label><input id="rm-q" value={q} onChange={(e) => change(setQ)(e.target.value)} placeholder="Tên, số điện thoại hoặc email" /></div>
            <div className="form-field">
              <label htmlFor="rm-course">Khoá học</label>
              <select id="rm-course" value={courseId} onChange={(e) => change(setCourseId)(e.target.value)}>
                <option value="">Tất cả khoá</option>
                {courses.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div className="form-field">
              <label htmlFor="rm-who">Học viên</label>
              <select id="rm-who" value={who} onChange={(e) => change(setWho)(e.target.value)}>
                <option value="">Tất cả</option>
                <option value="paid">Đã mua khoá</option>
                <option value="free">Học miễn phí</option>
              </select>
            </div>
          </div>
          {rows.slice(0, shown).map((r) => <StudentRow key={`${r.userId}-${r.courseId}`} row={r} />)}
          {rows.length > shown && <button type="button" className="btn-secondary" onClick={() => setShown(shown + PAGE)}>Xem thêm {rows.length - shown} dòng</button>}
          {rows.length === 0 && <p className="empty-state">Không có học viên nào trong mục này.</p>}
        </>
      )}
    </div>
  );
}
