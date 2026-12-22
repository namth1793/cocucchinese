import { useEffect, useMemo, useState } from 'react';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import CoursePicker from './CoursePicker';
import ExtraAdmins from './ExtraAdmins';

const ROLE_LABEL = { student: 'Học sinh', teacher: 'Giáo viên', admin: 'Quản trị viên phụ' };
const STATUS_LABEL = { active: '✅ Hoạt động', locked: '🔒 Đã khoá', pending: '⏳ Chờ duyệt' };

/**
 * Quản lý tài khoản:
 *  - Quản trị: mọi tài khoản (học sinh, giáo viên, quản trị) + nhật ký hoạt động.
 *  - Giáo viên: chỉ tài khoản học sinh (duyệt đăng ký, tạo, sửa, khoá, cấp lại MK).
 * Backend (routes/users.js) kiểm tra lại quyền ở mọi thao tác.
 */
export default function AdminUsers() {
  const { user: me } = useAuth();
  const isAdmin = me?.role === 'admin';
  // Quản trị phụ được tích "Quản lý giáo viên": tạo / sửa / khoá tài khoản giáo viên như quản trị.
  const canTeachers = isAdmin || (me?.perms || []).includes('teachers');
  // Mở / đóng khoá học cho học sinh: chỉ quản trị chính + quản trị phụ (giáo viên không mở được).
  const canGrant = isAdmin || !!me?.isSubAdmin;
  const [users, setUsers] = useState([]);
  const [logs, setLogs] = useState([]);
  const [tab, setTab] = useState('student');
  const [query, setQuery] = useState('');
  const emptyForm = { name: '', phone: '', email: '', password: '', role: 'student' };
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null); // { id, name, email, phone, role }
  const [editError, setEditError] = useState('');
  const [picker, setPicker] = useState(null); // { student, mode: 'approve' | 'manage' }
  const [courseNames, setCourseNames] = useState({});
  useEffect(() => { api.get('/levels').then((res) => setCourseNames(Object.fromEntries(res.data.map((l) => [l.id, l.name])))).catch(() => {}); }, []);

  const loadUsers = () => api.get('/users').then((res) => setUsers(res.data));
  const loadLogs = () => api.get('/users/logs/all').then((res) => setLogs(res.data));

  useEffect(() => { loadUsers(); }, []);
  useEffect(() => { if (tab === 'logs' && isAdmin) loadLogs(); }, [tab, isAdmin]);

  const run = async (fn) => {
    try { await fn(); } catch (err) { window.alert(err?.response?.data?.error || 'Có lỗi xảy ra'); }
    loadUsers();
  };

  const createUser = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/users', { ...form, role: canTeachers ? form.role : 'student' });
      setForm({ ...emptyForm, role: form.role });
      loadUsers();
    } catch (err) {
      setError(err?.response?.data?.error || 'Có lỗi xảy ra');
    }
  };

  const resetPassword = (u) => {
    const who = [u.name, u.email || u.phone].filter(Boolean).join(' - ');
    if (!window.confirm(`Cấp lại mật khẩu tạm cho ${who}? Mật khẩu cũ sẽ không dùng được nữa và mọi thiết bị sẽ bị đăng xuất.`)) return;
    run(async () => {
      const { data } = await api.post(`/users/${u.id}/reset-password`);
      window.prompt(`Mật khẩu tạm cho ${who} (sao chép và gửi cho người dùng):`, data.tempPassword);
    });
  };

  // Duyệt = chọn khoá học sinh đã mua rồi mới kích hoạt tài khoản (CoursePicker).
  const approve = (u) => {
    if (canGrant) { setPicker({ student: u, mode: 'approve' }); return; }
    // Giáo viên: chỉ kích hoạt tài khoản (học thử), khoá học do quản trị viên mở.
    if (!window.confirm(`Duyệt tài khoản ${u.name || u.phone || u.email}? Học sinh đăng nhập được và học thử; khoá đã mua do quản trị viên mở.`)) return;
    run(() => api.put(`/users/${u.id}/status`, { status: 'active' }));
  };
  const reject = (u) => {
    if (!window.confirm(`Từ chối và xoá đăng ký của ${u.email}?`)) return;
    run(() => api.delete(`/users/${u.id}/pending`));
  };
  const toggleStatus = (u) => {
    const lock = u.status !== 'locked';
    if (lock && !window.confirm(`Khoá tài khoản ${u.email}? Người này sẽ bị đăng xuất và không đăng nhập được.`)) return;
    run(() => api.put(`/users/${u.id}/status`, { status: lock ? 'locked' : 'active' }));
  };

  const saveEdit = async (e) => {
    e.preventDefault();
    setEditError('');
    const { id, name, email, phone, role } = editing;
    const original = users.find((u) => u.id === id);
    if (canTeachers && original && role !== original.role
      && !window.confirm(`Đổi vai trò ${original.email} từ "${ROLE_LABEL[original.role]}" sang "${ROLE_LABEL[role]}"? Người này sẽ bị đăng xuất.`)) return;
    try {
      await api.put(`/users/${id}`, canTeachers ? { name, email, phone, role } : { name, email, phone });
      setEditing(null);
      loadUsers();
    } catch (err) {
      setEditError(err?.response?.data?.error || 'Có lỗi xảy ra');
    }
  };

  const pending = users.filter((u) => u.status === 'pending')
    .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));

  const listed = useMemo(() => {
    const q = query.trim().toLowerCase();
    return users
      .filter((u) => u.status !== 'pending' && u.role === tab)
      .filter((u) => !q || [u.name, u.email, u.phone].some((v) => String(v || '').toLowerCase().includes(q)));
  }, [users, tab, query]);

  const count = (role) => users.filter((u) => u.status !== 'pending' && u.role === role).length;
  // Tab "Quản trị viên" chỉ quản trị chính (email quản trị) thấy: thêm / bỏ quản trị viên phụ.
  const roleTabs = !canTeachers ? ['student'] : me?.isMainAdmin ? ['student', 'teacher', 'admin'] : ['student', 'teacher'];
  // Nâng giáo viên lên quản trị phụ: chuyển sang tab "Quản trị viên phụ", điền sẵn email để tích quyền rồi bấm cấp.
  const [grantPrefill, setGrantPrefill] = useState(null);
  const grantAdmin = (u) => {
    if (!u.email) { window.alert('Tài khoản cần có email mới cấp quyền quản trị được. Hãy sửa, thêm email trước.'); return; }
    setGrantPrefill({ email: u.email, name: u.name || '', at: Date.now() });
    setTab('admin');
  };

  return (
    <div>
      <h2 style={{ marginTop: 0 }}>{isAdmin ? 'Quản lý tài khoản & nhật ký' : canTeachers ? 'Quản lý tài khoản giáo viên & học sinh' : 'Quản lý tài khoản học sinh'}</h2>
      <p className="page-sub" style={{ marginTop: 0 }}>
        {isAdmin
          ? `Quản trị viên quản lý tài khoản giáo viên và học sinh.${me?.isMainAdmin ? ' Thêm / bỏ quản trị viên phụ và tích quyền cho từng người ở tab "Quản trị viên phụ".' : ''} Mật khẩu quản trị đổi qua email (trang đăng nhập > Quên mật khẩu).`
          : canTeachers ? 'Bạn được quản trị chính giao quản lý tài khoản giáo viên và học sinh.' : 'Giáo viên duyệt đăng ký và quản lý tài khoản học sinh. Mở khoá học cho học sinh do quản trị viên làm.'}
      </p>

      {pending.length > 0 && (
        <section className="card pending-users">
          <h3 style={{ marginTop: 0 }}>Tài khoản chờ duyệt ({pending.length})</h3>
          <p className="page-sub" style={{ marginTop: 0 }}>Các tài khoản đăng ký trước đây còn chờ duyệt (đăng ký mới vào học được ngay). Chỉ đăng nhập được sau khi bấm <b>Duyệt</b>{canGrant ? ' - lúc duyệt tích chọn khoá học sinh đã mua để mở khoá đó.' : ' (học thử). Khoá đã mua do quản trị viên mở.'}</p>
          <ul className="user-rows">
            {pending.map((u) => (
              <li key={u.id} className="user-row">
                <div className="user-row-info">
                  <b className="user-row-name">{u.name || '(chưa có tên)'}</b>
                  <span className="user-row-email">{u.email}</span>
                  <span className="user-row-meta">
                    {u.phone && <span>{u.phone}</span>}
                    {u.createdAt && <span>Đăng ký {new Date(u.createdAt).toLocaleString('vi-VN')}</span>}
                    {u.wantedLevelId && courseNames[u.wantedLevelId] && <span>Muốn học: <b>{courseNames[u.wantedLevelId]}</b></span>}
                  </span>
                </div>
                <div className="user-row-actions">
                  <button type="button" className="btn-primary btn-sm" onClick={() => approve(u)}>Duyệt</button>
                  <button type="button" className="btn-danger btn-sm" onClick={() => reject(u)}>Từ chối</button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="tabs">
        {roleTabs.map((r) => (
          <button key={r} type="button" className={`tab-btn ${tab === r ? 'active' : ''}`} onClick={() => { setTab(r); setEditing(null); }}>
            {ROLE_LABEL[r]} ({count(r)})
          </button>
        ))}
        {isAdmin && (
          <button type="button" className={`tab-btn ${tab === 'logs' ? 'active' : ''}`} onClick={() => setTab('logs')}>Nhật ký hoạt động</button>
        )}
      </div>

      {tab === 'admin' && me?.isMainAdmin && (
        <ExtraAdmins admins={users.filter((u) => u.role === 'admin')} onChange={loadUsers} prefill={grantPrefill} />
      )}

      {tab !== 'logs' && tab !== 'admin' && (
        <>
          <form className="admin-form" onSubmit={createUser}>
            <h3 style={{ margin: 0 }}>Tạo tài khoản {canTeachers ? '' : 'học sinh'}</h3>
            {error && <div className="form-error">{error}</div>}
            <div className="admin-form-row">
              <div className="form-field"><label>Họ tên</label><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
              <div className="form-field"><label>Số điện thoại (tên đăng nhập)</label><input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} inputMode="tel" /></div>
              <div className="form-field"><label>Email (không bắt buộc)</label><input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
            </div>
            <div className="admin-form-row">
              <div className="form-field"><label>Mật khẩu</label><input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Mặc định: 123456" autoComplete="new-password" /></div>
              {canTeachers && (
                <div className="form-field">
                  <label>Vai trò</label>
                  <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                    <option value="student">Học sinh</option>
                    <option value="teacher">Giáo viên</option>
                  </select>
                </div>
              )}
            </div>
            <button type="submit" className="btn-primary">+ Tạo tài khoản</button>
          </form>

          <div className="form-field" style={{ marginTop: 16, maxWidth: 360 }}>
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Tìm theo tên, email, điện thoại..." />
          </div>

          {editing && (
            <form className="admin-form" onSubmit={saveEdit}>
              <h3 style={{ margin: 0 }}>Sửa tài khoản</h3>
              {editError && <div className="form-error">{editError}</div>}
              <div className="admin-form-row">
                <div className="form-field"><label>Họ tên</label><input value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} required /></div>
                <div className="form-field"><label>Email</label><input type="email" value={editing.email} onChange={(e) => setEditing({ ...editing, email: e.target.value })} /></div>
              </div>
              <div className="admin-form-row">
                <div className="form-field"><label>Số điện thoại (tên đăng nhập)</label><input value={editing.phone} onChange={(e) => setEditing({ ...editing, phone: e.target.value })} /></div>
                {canTeachers && editing.id !== me?.id && (
                  <div className="form-field">
                    <label>Vai trò</label>
                    <select value={editing.role} onChange={(e) => setEditing({ ...editing, role: e.target.value })}>
                      <option value="student">Học sinh</option>
                      <option value="teacher">Giáo viên</option>
                      </select>
                  </div>
                )}
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="submit" className="btn-primary">Lưu</button>
                <button type="button" className="btn-secondary" onClick={() => setEditing(null)}>Huỷ</button>
              </div>
            </form>
          )}

          <ul className="user-rows" style={{ marginTop: 12 }}>
            {listed.length === 0 && <li className="user-row user-row-empty">Chưa có tài khoản nào</li>}
            {listed.map((u) => (
              <li key={u.id} className="user-row">
                <div className="user-row-info">
                  <b className="user-row-name">{u.name}{u.id === me?.id && ' (bạn)'}</b>
                  <span className="user-row-email">{u.email}</span>
                  <span className="user-row-meta">
                    {u.phone && <span>{u.phone}</span>}
                    <span>{STATUS_LABEL[u.status] || STATUS_LABEL.active}</span>
                    <span>{u.sessions ?? 0} thiết bị</span>
                  </span>
                </div>
                <div className="user-row-actions">
                  <button type="button" className="btn-secondary btn-sm"
                    onClick={() => { setEditError(''); setEditing({ id: u.id, name: u.name || '', email: u.email || '', phone: u.phone || '', role: u.role }); }}>Sửa</button>
                  {u.id !== me?.id && (
                    <button type="button" className={`${u.status === 'locked' ? 'btn-secondary' : 'btn-danger'} btn-sm`} onClick={() => toggleStatus(u)}>
                      {u.status === 'locked' ? 'Mở khoá' : 'Khoá'}
                    </button>
                  )}
                  {u.role === 'student' && canGrant && (
                    <button type="button" className="btn-secondary btn-sm" onClick={() => setPicker({ student: u, mode: 'manage' })}>Khoá học</button>
                  )}
                  {u.role === 'teacher' && me?.isMainAdmin && (
                    <button type="button" className="btn-secondary btn-sm" onClick={() => grantAdmin(u)}>Cho làm quản trị phụ</button>
                  )}
                  <button type="button" className="btn-secondary btn-sm" onClick={() => resetPassword(u)}>Cấp lại MK</button>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

      {tab === 'logs' && isAdmin && (
        <div className="table-scroll">
        <table className="admin-table">
          <thead><tr><th>Thời gian</th><th>Loại</th><th>Chi tiết</th></tr></thead>
          <tbody>
            {logs.map((l) => (
              <tr key={l.id}>
                <td>{new Date(l.createdAt).toLocaleString('vi-VN')}</td>
                <td>{l.type}</td>
                <td><code style={{ fontSize: 11 }}>{JSON.stringify(l.meta)}</code></td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      )}
      {picker && (
        <CoursePicker student={picker.student} mode={picker.mode} onClose={() => setPicker(null)} onDone={() => { setPicker(null); loadUsers(); }} />
      )}
    </div>
  );
}
