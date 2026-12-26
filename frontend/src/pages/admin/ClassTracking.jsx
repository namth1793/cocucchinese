import { useEffect, useState } from 'react';
import { ChevronDown, Copy, MessageCircle } from 'lucide-react';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { dayLabel, MARKS, partText } from '../../components/ClassRoadmap';

const PACES = [['1/3', '3 buổi học 1 bài'], ['1/2', '2 buổi học 1 bài'], ['1', 'Mỗi buổi 1 bài'], ['2', 'Mỗi buổi 2 bài'], ['3', 'Mỗi buổi 3 bài']];
const HOMEWORK = { done: 'làm đủ', incomplete: 'làm thiếu', not_done: 'chưa làm' };
const errorOf = (e, text) => e?.response?.data?.error || text;

/** Lời nhắn soạn sẵn để dán vào Zalo. */
function reminder(cls, s, titles) {
  const parts = [`Chào ${s.name}, lớp ${cls.name} đã học ${cls.held} buổi.`];
  if (s.awayRun) parts.push(`Bạn nghỉ ${s.awayRun} buổi gần nhất.`);
  if (s.todo.length) parts.push(`Bạn còn ${s.todo.length} bài tập chưa làm trên web: ${s.todo.slice(0, 3).map((id) => titles.get(id)).join('; ')}${s.todo.length > 3 ? '; ...' : ''}.`);
  if (cls.next) parts.push(`Buổi tới: ${dayLabel(cls.next.date)}${cls.next.lessonIds.length ? `, ${cls.next.lessonIds.map((id) => titles.get(id)).join(' và ')}` : ''}.`);
  parts.push(`Xem lộ trình tại ${window.location.origin}/lo-trinh nhé.`);
  return parts.join(' ');
}

function Student({ cls, s, titles, accounts, onLink }) {
  const [copied, setCopied] = useState('');
  const [open, setOpen] = useState(false);
  const text = reminder(cls, s, titles);
  const copy = async () => { try { await navigator.clipboard.writeText(text); setCopied('ok'); } catch { setCopied('fail'); } };
  const phone = s.account?.phone;
  return (
    <div className="class-student">
      <div>
        <b>{s.name}</b> {s.need && <span className="track-flag is-idle">Cần nhắc</span>}
        {accounts
          ? (
            <select aria-label={`Tài khoản web của ${s.name}`} value={s.account ? s.account.id : s.manual ? 'none' : ''} onChange={(e) => onLink(s, e.target.value)}>
              <option value="">Chưa nối tài khoản web</option>
              <option value="none">Không nối</option>
              {accounts.map((a) => <option key={a.id} value={a.id}>{a.name} · {a.phone || a.email}</option>)}
            </select>
          )
          : <span className="track-sub">{s.account ? `Tài khoản: ${s.account.phone || s.account.email}` : 'Chưa nối tài khoản web'}</span>}
        {accounts && s.account && !s.manual && <span className="track-sub">Tự nối theo tên và số điện thoại</span>}
      </div>
      <div>
        <p>Có mặt <b>{s.attended}</b> buổi, nghỉ <b>{s.absent}</b> buổi{s.awayRun > 1 ? `, nghỉ liền ${s.awayRun} buổi gần nhất` : ''}</p>
        {s.account
          ? <p>Bài tập trên web: <b>{s.homeworkDone}/{s.taught}</b> bài{s.todo.length > 0 && <span className="roadmap-missing">. Thiếu: {s.todo.slice(0, 2).map((id) => titles.get(id)).join('; ')}{s.todo.length > 2 ? ` và ${s.todo.length - 2} bài nữa` : ''}</span>}</p>
          : <p className="track-sub">Nối tài khoản để xem bài tập và cho học viên thấy lộ trình</p>}
        {open && <p className="track-sub">{s.marks.map((m) => `Buổi ${m.number}: ${MARKS[m.mark].toLowerCase()}${m.homework ? `, bài tập về nhà ${HOMEWORK[m.homework] || ''}` : ''}`).join(' · ') || 'Chưa có buổi nào được điểm danh'}</p>}
      </div>
      <div className="track-actions">
        {phone && <a href={`https://zalo.me/${phone.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer" className="btn-secondary"><MessageCircle size={15} /> Nhắn Zalo</a>}
        <button type="button" className="btn-secondary" onClick={copy}><Copy size={15} /> {copied === 'ok' ? 'Đã chép lời nhắn' : 'Chép lời nhắn'}</button>
        <button type="button" className="btn-secondary" aria-expanded={open} onClick={() => setOpen(!open)}>Từng buổi</button>
      </div>
      {copied === 'fail' && <textarea className="track-copy" readOnly rows={3} value={text} onFocus={(e) => e.target.select()} aria-label="Lời nhắn, chép bằng tay" />}
    </div>
  );
}

function ClassCard({ cls, courses, accounts, onData }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const editor = !!accounts;
  const titles = new Map(cls.lessons.map((l) => [l.id, l.title]));
  const linked = cls.students.filter((s) => s.account).length;
  const need = cls.students.filter((s) => s.need).length;
  const skip = cls.sessions.filter((s) => s.review).map((s) => s.id);

  const send = async (url, body) => {
    setBusy(true); setError('');
    try { onData((await api.put(url, body)).data); } catch (e) { setError(errorOf(e, 'Chưa lưu được, vui lòng thử lại.')); }
    setBusy(false);
  };
  const base = `/progress/roadmap/classes/${encodeURIComponent(cls.classId)}`;
  const save = (patch) => send(base, { courseId: cls.courseId, pace: cls.pace, startLesson: cls.startLesson, skip, ...patch });
  const link = (s, value) => send(`${base}/students/${encodeURIComponent(s.studentId)}`, { userId: value === 'none' ? null : value || 'auto' });

  return (
    <article className="class-card">
      <button type="button" className="class-top" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span>
          <b className="class-name">{cls.name}</b>
          <span className="track-sub">{cls.days || 'Chưa xếp lịch'} · {cls.students.length} học viên{cls.courseId ? ` · ${cls.courseName} · Đã học ${cls.held}/${cls.total} buổi` : ''}</span>
          {!cls.courseId && <span className="track-goal">Chưa nối khoá học</span>}
          {cls.courseId && linked < cls.students.length && <span className="track-goal">{cls.students.length - linked} học viên chưa nối tài khoản web</span>}
          {need > 0 && <span className="track-goal is-missed">{need} học viên cần nhắc</span>}
        </span>
        <ChevronDown size={18} style={{ transform: open ? 'rotate(180deg)' : 'none' }} />
      </button>
      {open && (
        <div className="class-body" aria-busy={busy}>
          {editor && (
            <div className="class-form">
              <div className="goal-fields">
                <div className="form-field">
                  <label htmlFor={`cl-course-${cls.classId}`}>Khoá học trên web</label>
                  <select id={`cl-course-${cls.classId}`} value={cls.courseId || ''} disabled={busy} onChange={(e) => save({ courseId: e.target.value || null, startLesson: 1 })}>
                    <option value="">Chưa nối</option>
                    {courses.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.lessons.length} bài)</option>)}
                  </select>
                </div>
                {cls.courseId && (
                  <>
                    <div className="form-field">
                      <label htmlFor={`cl-pace-${cls.classId}`}>Tốc độ học</label>
                      <select id={`cl-pace-${cls.classId}`} value={cls.pace} disabled={busy} onChange={(e) => save({ pace: e.target.value })}>
                        {PACES.map(([v, label]) => <option key={v} value={v}>{label}</option>)}
                      </select>
                    </div>
                    <div className="form-field">
                      <label htmlFor={`cl-start-${cls.classId}`}>Buổi 1 bắt đầu từ</label>
                      <select id={`cl-start-${cls.classId}`} value={cls.startLesson} disabled={busy} onChange={(e) => save({ startLesson: Number(e.target.value) })}>
                        {cls.lessons.map((l, i) => <option key={l.id} value={i + 1}>{l.title}</option>)}
                      </select>
                    </div>
                  </>
                )}
              </div>
              {cls.courseId && <p className="page-sub" style={{ margin: 0 }}>Lịch lớp: {cls.days ? `${cls.days} (${cls.daysPerWeek} buổi mỗi tuần)` : 'chưa xếp, đặt ngày học trong trang điểm danh để web tính ngày các buổi tới'}{cls.next && cls.endDate ? `. Dự kiến xong ${dayLabel(cls.endDate)}.` : '.'}</p>}
            </div>
          )}
          {error && <p className="form-error" role="alert">{error}</p>}
          {!cls.courseId && !editor && <p className="empty-state">Lớp này chưa được nối với khoá học. Nhờ quản trị chính nối giúp.</p>}
          {cls.courseId && (
            <>
              <h4>Học viên</h4>
              {cls.students.map((s) => <Student key={s.studentId} cls={cls} s={s} titles={titles} accounts={accounts} onLink={link} />)}
              {cls.students.length === 0 && <p className="empty-state">Lớp chưa có học viên trong trang điểm danh.</p>}
              <h4>Các buổi học</h4>
              <ol className="roadmap-list session-list class-sessions">
                {cls.sessions.map((s) => (
                  <li key={s.number}>
                    <div className={`roadmap-row ${s.number === cls.next?.number ? 'is-soon' : ''}`}>
                      <span className={`done-mark ${s.state === 'held' ? 'is-done' : ''}`}>{s.number}</span>
                      <span className="roadmap-body">
                        <span className="roadmap-score">{dayLabel(s.date)}{s.state === 'unmarked' ? ' · Chưa điểm danh' : s.planned ? ' · Dự kiến' : ''}</span>
                        <span className="session-lesson">{s.lessonIds.length ? `${s.lessonIds.map((id) => titles.get(id)).join(' và ')}${partText(s.part)}` : 'Ôn tập'}</span>
                        {s.content && <span className="roadmap-score">Giáo viên ghi: {s.content}</span>}
                      </span>
                      {editor && s.id && (
                        <button type="button" className="btn-secondary" disabled={busy} onClick={() => save({ skip: s.review ? skip.filter((id) => id !== s.id) : [...skip, s.id] })}>{s.review ? 'Tính là học bài mới' : 'Đổi thành buổi ôn tập'}</button>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            </>
          )}
        </div>
      )}
    </article>
  );
}

/** Lớp có giáo viên: nối lớp trong trang điểm danh với khoá học, xem ai nghỉ, ai thiếu bài tập. */
export default function ClassTracking() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    api.get('/progress/roadmap/classes').then((res) => setData(res.data)).catch((e) => setError(errorOf(e, 'Không tải được danh sách lớp, vui lòng thử lại.')));
  }, []);
  if (error) return <p className="empty-state">{error}</p>;
  if (!data) return <p className="empty-state">Đang tải...</p>;
  if (!data.ready) return <p className="empty-state">Dữ liệu điểm danh chưa chuyển về máy chủ web nên chưa nối được. Vào Điểm danh, Cập nhật HTML, Nơi lưu dữ liệu để chuyển.</p>;
  return (
    <>
      <p className="page-sub">Lớp, học viên và điểm danh lấy từ trang điểm danh. {user?.role === 'admin' ? 'Mỗi lớp mới, bạn chọn khoá học một lần, sau đó mỗi buổi điểm danh tự cộng vào lộ trình.' : 'Bấm vào lớp để xem ai cần nhắc.'}</p>
      {data.classes.map((c) => <ClassCard key={c.classId} cls={c} courses={data.courses} accounts={data.accounts} onData={setData} />)}
      {data.classes.length === 0 && <p className="empty-state">Trang điểm danh chưa có lớp nào.</p>}
    </>
  );
}
