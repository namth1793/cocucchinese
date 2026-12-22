import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarCheck, ExternalLink, ImagePlus, Pencil, Plus, Trash2, UserPlus, Users, Video, X } from 'lucide-react';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { assetUrl } from '../../utils/assetUrl';

const EMPTY = { name: '', meetUrl: '', schedule: '', description: '', imageUrl: '', teacherIds: [], levelIds: [], active: true };

/**
 * Quản trị → Lớp học online.
 * Admin: thêm/xoá phòng, gán giáo viên, giới hạn khoá học được vào.
 * Giáo viên: chỉ thấy phòng mình phụ trách, sửa link Meet / lịch / mô tả / ảnh, xem điểm danh.
 */
export default function AdminOnlineRooms() {
  const { user } = useAuth();
  const isAdmin = user.role === 'admin';
  const [rooms, setRooms] = useState(null);
  const [editing, setEditing] = useState(null);
  const [attOf, setAttOf] = useState(null);
  const [staff, setStaff] = useState([]);
  const [courses, setCourses] = useState([]);

  const load = () => api.get('/rooms/admin/list').then((r) => setRooms(r.data)).catch(() => setRooms([]));
  useEffect(() => {
    load();
    if (isAdmin) api.get('/rooms/admin/staff').then((r) => setStaff(r.data)).catch(() => {});
    api.get('/courses/catalog').then((r) => setCourses(r.data.courses || [])).catch(() => {});
  }, [isAdmin]);

  const remove = async (r) => {
    if (!window.confirm(`Xoá phòng "${r.name}"? Bảng trắng của phòng cũng bị xoá.`)) return;
    await api.delete(`/rooms/${r.id}`);
    load();
  };

  return (
    <div className="admin-page">
      <h1 className="page-title">Lớp học online</h1>
      <p className="page-sub">
        Mỗi phòng có <b>link Google Meet cố định</b> (học qua video) và <b>bảng trắng dùng chung</b> trên web: cô viết - học viên thấy ngay, học viên viết được khi cô cho phép.
        Học viên vào ở trang <a href="/lop-hoc-online" target="_blank" rel="noopener noreferrer">/lop-hoc-online</a>.
      </p>
      <div className="hpa-quick card">
        <b>Cách lấy link Google Meet cố định (làm 1 lần, dùng mãi):</b>
        <ol>
          <li>Mở <a href="https://meet.google.com" target="_blank" rel="noopener noreferrer">meet.google.com</a> bằng tài khoản Google của giáo viên.</li>
          <li>Bấm <b>"Cuộc họp mới"</b> → <b>"Tạo cuộc họp để dùng sau"</b> → bấm biểu tượng sao chép link.</li>
          <li>Quay lại đây, bấm <b>"Sửa"</b> ở phòng của giáo viên, dán link vào ô "Link Google Meet" → <b>Lưu</b>.</li>
        </ol>
        <b>Thêm file bài học HTML cho phòng:</b> bấm <b>"Mở phòng"</b> → tab <b>"Bài học"</b> → <b>"Tải file HTML lên"</b> (chọn nhiều file cùng lúc được).
        Trong giờ học bấm <b>"Mở cho cả lớp"</b> để màn hình mọi học viên tự mở đúng bài đó.
      </div>

      {isAdmin && (
        <div className="room-admin-top">
          <button type="button" className="btn-primary" onClick={() => setEditing({ ...EMPTY, newTeacher: true })}><UserPlus size={16} /> Thêm phòng cho cô mới</button>
          <button type="button" className="btn-secondary" onClick={() => setEditing({ ...EMPTY })}><Plus size={16} /> Thêm phòng (cô đã có tài khoản)</button>
        </div>
      )}

      {!rooms && <p className="empty-state">Đang tải...</p>}
      {rooms && !rooms.length && <p className="empty-state">{isAdmin ? 'Chưa có phòng nào. Bấm "Thêm phòng học" để tạo phòng đầu tiên (VD: GV Cúc).' : 'Bạn chưa được gán phòng học nào. Nhờ quản trị viên gán bạn vào phòng.'}</p>}
      <div className="room-admin-list">
        {(rooms || []).map((r) => (
          <div key={r.id} className="room-admin-item card">
            <div className="room-admin-img">{r.imageUrl ? <img src={assetUrl(r.imageUrl)} alt="" /> : <Video size={26} />}</div>
            <div className="room-admin-info">
              <b>{r.name}</b> {r.active === false && <span className="rm-badge">Đang ẩn</span>}
              <small><Users size={13} /> {r.teachers.length ? r.teachers.join(', ') : 'Chưa gán giáo viên'}</small>
              <small>{r.meetUrl ? <>✅ Đã có link Meet</> : <span className="text-warn">⚠️ Chưa có link Google Meet</span>} · {r.lessonCount || 0} bài học HTML · {r.online} người đang trong phòng · hôm nay {r.todayCount} học viên vào</small>
              {r.schedule && <small>🗓 {r.schedule}</small>}
            </div>
            <div className="room-admin-actions">
              <Link className="btn-secondary" to={`/lop-hoc-online/${r.id}`} target="_blank"><ExternalLink size={15} /> Mở phòng</Link>
              <button type="button" className="btn-secondary" onClick={() => setAttOf(r)}><CalendarCheck size={15} /> Điểm danh</button>
              <button type="button" className="btn-secondary" onClick={() => setEditing({ ...EMPTY, ...r })}><Pencil size={15} /> Sửa</button>
              {isAdmin && <button type="button" className="btn-danger" onClick={() => remove(r)} aria-label="Xoá"><Trash2 size={15} /></button>}
            </div>
          </div>
        ))}
      </div>

      {editing && <RoomEditor initial={editing} isAdmin={isAdmin} staff={staff} courses={courses} onStaffAdded={(t) => setStaff((xs) => (xs.some((x) => x.id === t.id) ? xs : [...xs, t]))} onClose={(changed) => { setEditing(null); if (changed) load(); }} />}
      {attOf && <Attendance room={attOf} onClose={() => setAttOf(null)} />}
    </div>
  );
}

/** Ô tạo tài khoản cô giáo mới (tên + email) ngay trong khung sửa phòng. */
function NewTeacher({ open, onCreated }) {
  const [show, setShow] = useState(open);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const create = async () => {
    setErr(''); setMsg(''); setBusy(true);
    try {
      const { data } = await api.post('/rooms/admin/teacher', { name, email });
      onCreated(data);
      setMsg(data.created
        ? `Đã tạo tài khoản cho ${data.name}${data.mailed ? ' và gửi email hướng dẫn' : ''}. Cô vào trang đăng nhập → "Quên mật khẩu?" → nhập ${data.email} để tự đặt mật khẩu.`
        : `${data.name} đã có tài khoản, đã chọn cô làm giáo viên phụ trách.`);
      setName(''); setEmail('');
    } catch (e) { setErr(e?.response?.data?.error || 'Tạo tài khoản thất bại'); } finally { setBusy(false); }
  };
  if (!show) return <button type="button" className="btn-secondary room-newt-btn" onClick={() => setShow(true)}><UserPlus size={15} /> Cô mới chưa có tài khoản? Tạo ở đây</button>;
  return (
    <div className="room-newt">
      <b><UserPlus size={15} /> Thêm cô giáo mới</b>
      <div className="room-newt-row">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Tên cô (VD: Cô Cúc)" maxLength={80} />
        <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email của cô" type="email" inputMode="email" />
        <button type="button" className="btn-primary" onClick={create} disabled={busy || !name.trim() || !email.trim()}>{busy ? 'Đang tạo...' : 'Tạo & chọn cô'}</button>
      </div>
      <small className="hpa-hint">Không cần đặt mật khẩu cho cô: cô tự đặt bằng "Quên mật khẩu?" (mã gửi về email của cô).</small>
      {msg && <p className="save-ok">{msg}</p>}
      {err && <p className="form-error">{err}</p>}
    </div>
  );
}

function RoomEditor({ initial, isAdmin, staff, courses, onStaffAdded, onClose }) {
  const [f, setF] = useState(initial);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));
  const toggle = (k, id) => setF((x) => ({ ...x, [k]: x[k].includes(id) ? x[k].filter((v) => v !== id) : [...x[k], id] }));

  const upload = async (file) => {
    if (!file) return;
    setBusy(true);
    try {
      const fd = new FormData(); fd.append('file', file);
      const { data } = await api.post('/rooms/image', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setF((x) => ({ ...x, imageUrl: data.url }));
    } catch (e) { setError(e?.response?.data?.error || 'Tải ảnh thất bại'); } finally { setBusy(false); }
  };

  const save = async () => {
    setError('');
    const body = { name: f.name, meetUrl: f.meetUrl, schedule: f.schedule, description: f.description, imageUrl: f.imageUrl };
    if (isAdmin) Object.assign(body, { teacherIds: f.teacherIds, levelIds: f.levelIds, active: f.active });
    try {
      if (f.id) await api.put(`/rooms/${f.id}`, body);
      else await api.post('/rooms', body);
      onClose(true);
    } catch (e) { setError(e?.response?.data?.error || 'Lưu thất bại'); }
  };

  return (
    <div className="rm-backdrop" onClick={() => onClose(false)}>
      <div className="rm-modal room-editor" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Sửa phòng học">
        <div className="rm-head"><h2>{f.id ? 'Sửa phòng học' : 'Thêm phòng học'}</h2><button type="button" onClick={() => onClose(false)} aria-label="Đóng"><X size={18} /></button></div>
        <div className="form-field"><label>Tên phòng</label><input value={f.name} onChange={set('name')} placeholder="VD: GV Cúc" maxLength={80} disabled={!isAdmin && !!f.id} /></div>
        <div className="form-field">
          <label>Link Google Meet</label>
          <input value={f.meetUrl} onChange={set('meetUrl')} placeholder="https://meet.google.com/abc-defg-hij" inputMode="url" />
          <small className="hpa-hint">Dùng link cố định để học viên lần nào cũng vào đúng phòng. Nhận cả link Zoom / Teams.</small>
        </div>
        <div className="form-field"><label>Lịch học (không bắt buộc)</label><input value={f.schedule} onChange={set('schedule')} placeholder="VD: Tối thứ 2-4-6, 19h30 - 21h" maxLength={200} /></div>
        <div className="form-field"><label>Mô tả ngắn (không bắt buộc)</label><textarea rows={2} value={f.description} onChange={set('description')} maxLength={500} placeholder="VD: Lớp HSK 2 buổi tối" /></div>
        <div className="form-field">
          <label>Ảnh phòng (không bắt buộc)</label>
          <div className="hpa-image">
            {f.imageUrl ? <img src={assetUrl(f.imageUrl)} alt="" /> : <span className="hpa-image-empty">Chưa có ảnh</span>}
            <div className="hpa-image-actions">
              <label className="btn-secondary hpa-upload"><ImagePlus size={15} /> {busy ? 'Đang tải...' : f.imageUrl ? 'Đổi ảnh' : 'Tải ảnh lên'}
                <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden onChange={(e) => { upload(e.target.files?.[0]); e.target.value = ''; }} />
              </label>
              {f.imageUrl && <button type="button" className="btn-danger" onClick={() => setF((x) => ({ ...x, imageUrl: '' }))}><Trash2 size={14} /> Bỏ ảnh</button>}
            </div>
          </div>
        </div>
        {isAdmin && (
          <>
            <div className="form-field">
              <label>Giáo viên phụ trách (được điều khiển bảng, sửa link, xem điểm danh)</label>
              <div className="room-checks">
                {staff.map((s) => (
                  <label key={s.id} className="check-label"><input type="checkbox" checked={f.teacherIds.includes(s.id)} onChange={() => toggle('teacherIds', s.id)} /> {s.name} <small>({s.role === 'admin' ? 'quản trị' : 'giáo viên'})</small></label>
                ))}
                {!staff.length && <small className="hpa-hint">Chưa có tài khoản giáo viên.</small>}
              </div>
              <NewTeacher open={!!initial.newTeacher} onCreated={(t) => {
                onStaffAdded(t);
                setF((x) => ({ ...x, teacherIds: x.teacherIds.includes(t.id) ? x.teacherIds : [...x.teacherIds, t.id], name: x.name || `GV ${t.name.replace(/^cô\s+/i, '')}` }));
              }} />
            </div>
            <div className="form-field">
              <label>Ai được vào phòng?</label>
              <small className="hpa-hint">Không tích khoá nào = mọi học viên của trung tâm đều vào được (người tự đăng ký phải được mở ít nhất 1 khoá). Tích khoá = chỉ học viên của khoá đó.</small>
              <div className="room-checks">
                {courses.map((c) => (
                  <label key={c.id} className="check-label"><input type="checkbox" checked={f.levelIds.includes(c.id)} onChange={() => toggle('levelIds', c.id)} /> {c.name}</label>
                ))}
              </div>
            </div>
            <label className="check-label"><input type="checkbox" checked={f.active !== false} onChange={(e) => setF((x) => ({ ...x, active: e.target.checked }))} /> Hiện phòng này trên web</label>
          </>
        )}
        {error && <p className="form-error">{error}</p>}
        <div className="rm-actions">
          <button type="button" className="btn-secondary" onClick={() => onClose(false)}>Huỷ</button>
          <button type="button" className="btn-primary" onClick={save} disabled={busy}>Lưu</button>
        </div>
      </div>
    </div>
  );
}

function Attendance({ room, onClose }) {
  const [date, setDate] = useState('');
  const [data, setData] = useState(null);
  useEffect(() => {
    api.get(`/rooms/${room.id}/attendance`, { params: date ? { date } : {} }).then((r) => setData(r.data)).catch(() => setData({ rows: [], days: [] }));
  }, [room.id, date]);
  return (
    <div className="rm-backdrop" onClick={onClose}>
      <div className="rm-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Điểm danh">
        <div className="rm-head"><h2>Điểm danh · {room.name}</h2><button type="button" onClick={onClose} aria-label="Đóng"><X size={18} /></button></div>
        <div className="form-field">
          <label>Ngày</label>
          <select value={data?.date || ''} onChange={(e) => setDate(e.target.value)}>
            {[...new Set([data?.date, ...(data?.days || [])].filter(Boolean))].map((d) => <option key={d} value={d}>{d.split('-').reverse().join('/')}</option>)}
          </select>
        </div>
        {!data && <p className="empty-state">Đang tải...</p>}
        {data && !data.rows.length && <p className="empty-state">Ngày này chưa có học viên nào bấm "Vào Google Meet".</p>}
        {data && data.rows.length > 0 && (
          <table className="rm-table">
            <thead><tr><th>#</th><th>Học viên</th><th>Vào lúc</th><th>Số lần vào</th></tr></thead>
            <tbody>{data.rows.map((a, i) => (
              <tr key={i}><td>{i + 1}</td><td><b>{a.name}</b><br /><small>{a.email}</small></td><td>{new Date(a.firstAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}</td><td>{a.times}</td></tr>
            ))}</tbody>
          </table>
        )}
      </div>
    </div>
  );
}
