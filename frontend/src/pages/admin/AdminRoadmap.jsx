import { useEffect, useMemo, useState } from 'react';
import { ChevronDown, Copy, MessageCircle } from 'lucide-react';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import GoalPanel, { money } from '../../components/GoalPanel';
import { RoadmapList } from '../../components/LessonProgress';
import ClassTracking from './ClassTracking';
import RoadmapGoals from './RoadmapGoals';

const FLAGS = {
  idle: 'Nghỉ lâu',
  new: 'Chưa học',
  ok: 'Đang học',
  done: 'Xong khoá'
};
// Nút lọc thêm: đã đạt đủ điều kiện lộ trình.
const FILTERS = { ...FLAGS, goal: 'Đủ điều kiện' };
const matches = (r, f) => (f === 'goal' ? !!r.goal?.complete : r.flag === f);
const ORDER = { idle: 0, new: 1, ok: 2, done: 3 };
const PAGE = 50;

const fold = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase();
const dayText = (n) => (n === null ? 'chưa học buổi nào' : n === 0 ? 'hôm nay' : n === 1 ? 'hôm qua' : `${n} ngày trước`);
const zaloHref = (phone) => `https://zalo.me/${phone.replace(/\D/g, '')}`;

/** Lời nhắn soạn sẵn để dán vào Zalo. */
const reminder = (row) => {
  const start = `Chào ${row.name}, `;
  const link = `Bạn vào ${window.location.origin}/lo-trinh để học tiếp nhé.`;
  if (row.flag === 'new') return `${start}bạn đã có khoá ${row.courseName} nhưng chưa học bài nào. Mỗi tuần học ${row.weekGoal} buổi là theo kịp lộ trình. ${link}`;
  if (!row.next) return `${start}chúc mừng bạn đã học xong ${row.courseName}, trung bình ${row.avgPercent ?? 0} điểm.`;
  const away = row.flag === 'idle' ? ` Đã ${row.idleDays} ngày bạn chưa vào học.` : '';
  return `${start}bạn đã xong ${row.done}/${row.total} bài khoá ${row.courseName}.${away} Bài tiếp theo là "${row.next.title}". ${link}`;
};

function StudentRow({ row, isAdmin }) {
  const [copied, setCopied] = useState('');
  const [givenAt, setGivenAt] = useState(row.goal?.givenAt || null);
  const copy = async () => {
    try { await navigator.clipboard.writeText(reminder(row)); setCopied('ok'); } catch { setCopied('fail'); }
  };
  const setGiven = async (given) => {
    if (given && !window.confirm(`Xác nhận đã trao thưởng ${money(row.goal.reward)} cho ${row.name}?`)) return;
    try {
      const { data } = await api.put(`/progress/roadmap/awards/${row.userId}/${row.courseId}`, { given });
      setGivenAt(data.givenAt);
    } catch { setError('Chưa lưu được, vui lòng thử lại.'); setOpen(true); }
  };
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
          {row.goal && (
            <span className={`track-goal ${row.goal.complete ? 'is-met' : row.goal.behind.length ? 'is-missed' : ''}`}>
              {row.goal.complete ? 'Đã đạt đủ điều kiện lộ trình' : `Điều kiện lộ trình: đạt ${row.goal.met}/${row.goal.total}`}
              {!row.goal.complete && row.goal.behind.length > 0 && `. Không đạt: ${row.goal.behind.join(', ').toLowerCase()}`}
            </span>
          )}
        </div>
        <dl className="track-facts">
          <div><dt>Điểm TB</dt><dd>{row.avgPercent ?? '—'}</dd></div>
          <div><dt>Cúp</dt><dd>{row.cups}/{row.maxCups}</dd></div>
          <div><dt>Tuần này</dt><dd>{row.weekSessions}/{row.weekGoal} buổi</dd></div>
          <div><dt>Lần học cuối</dt><dd>{dayText(row.idleDays)}</dd></div>
        </dl>
        <div className="track-actions">
          {row.phone && <a href={zaloHref(row.phone)} target="_blank" rel="noopener noreferrer" className="btn-secondary"><MessageCircle size={15} /> Nhắn Zalo</a>}
          <button type="button" className="btn-secondary" onClick={copy}><Copy size={15} /> {copied === 'ok' ? 'Đã chép lời nhắn' : 'Chép lời nhắn'}</button>
          {isAdmin && row.goal?.complete && row.goal.reward > 0 && (
            <button type="button" className="btn-secondary" onClick={() => setGiven(!givenAt)}>{givenAt ? 'Đã trao thưởng (bỏ dấu)' : `Trao thưởng ${money(row.goal.reward)}`}</button>
          )}
          <button type="button" className="btn-secondary" aria-expanded={open} onClick={toggle}>Xem từng bài <ChevronDown size={15} style={{ transform: open ? 'rotate(180deg)' : 'none' }} /></button>
        </div>
      </div>
      {copied === 'fail' && <textarea className="track-copy" readOnly rows={3} value={reminder(row)} onFocus={(e) => e.target.select()} aria-label="Lời nhắn, chép bằng tay" />}
      {open && (
        <div className="track-detail">
          <p className="track-sub">{[row.phone, row.email].filter(Boolean).join(' · ')}</p>
          {error && <p className="form-error">{error}</p>}
          {!detail && !error && <p className="empty-state">Đang tải...</p>}
          <GoalPanel goal={detail?.goal} readOnly />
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
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [tab, setTab] = useState('classes');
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
  const rows = base.filter((r) => !flag || matches(r, flag))
    .sort((a, b) => Number(b.enrolled) - Number(a.enrolled) || ORDER[a.flag] - ORDER[b.flag] || (b.idleDays ?? 0) - (a.idleDays ?? 0));
  const courses = (data?.courses || []).filter((c) => data.rows.some((r) => r.courseId === c.id));
  const change = (fn) => (v) => { fn(v); setShown(PAGE); };

  return (
    <div>
      <h2 style={{ marginTop: 0 }}>Theo dõi học viên</h2>
      <div className="tabs track-tabs">
        {[['classes', 'Lớp có giáo viên'], ['students', 'Tự học'], ...(isAdmin ? [['goals', 'Cài đặt tự học']] : [])].map(([id, label]) => (
          <button key={id} type="button" className={`tab-btn ${tab === id ? 'active' : ''}`} onClick={() => setTab(id)}>{label}</button>
        ))}
      </div>
      {tab === 'classes' && <ClassTracking />}
      {tab === 'students' && <p className="page-sub">Học viên tự học trên web: ai học tới đâu, còn thiếu bài nào. Người nghỉ từ {data?.idleDays ?? 5} ngày được xếp lên đầu.</p>}
      {tab === 'goals' && <RoadmapGoals />}
      {tab === 'students' && error && <p className="empty-state">{error}</p>}
      {tab === 'students' && !data && !error && <p className="empty-state">Đang tải...</p>}
      {tab === 'students' && data && (
        <>
          <div className="tabs">
            {['', 'idle', 'new', 'ok', 'done', 'goal'].map((f) => (
              <button key={f} type="button" className={`tab-btn ${flag === f ? 'active' : ''}`} onClick={() => change(setFlag)(f)}>
                {f ? FILTERS[f] : 'Tất cả'} ({f ? base.filter((r) => matches(r, f)).length : base.length})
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
          {rows.slice(0, shown).map((r) => <StudentRow key={`${r.userId}-${r.courseId}`} row={r} isAdmin={isAdmin} />)}
          {rows.length > shown && <button type="button" className="btn-secondary" onClick={() => setShown(shown + PAGE)}>Xem thêm {rows.length - shown} dòng</button>}
          {rows.length === 0 && <p className="empty-state">Không có học viên nào trong mục này.</p>}
        </>
      )}
    </div>
  );
}
