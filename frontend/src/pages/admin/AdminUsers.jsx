import { useEffect, useMemo, useState } from 'react';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';

const ROLE_LABEL = { student: 'Học sinh', teacher: 'Giáo viên', admin: 'Quản trị' };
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
  const [users, setUsers] = useState([]);
  const [logs, setLogs] = useState([]);
  const [tab, setTab] = useState('student');
  const [query, setQuery] = useState('');
  const emptyForm = { name: '', email: '', password: '', role: 'student' };
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null); // { id, name, email, phone, role }
  const [editError, setEditError] = useState('');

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
      await api.post('/users', { ...form, role: isAdmin ? form.role : 'student' });
      setForm({ ...emptyForm, role: form.role });
      loadUsers();
    } catch (err) {
      setError(err?.response?.data?.error || 'Có lỗi xảy ra');
    }
  };

  const resetPassword = (u) => {
    if (!window.confirm(`Cấp lại mật khẩu tạm cho ${u.email}? Mật khẩu cũ sẽ không dùng được nữa và mọi thiết bị sẽ bị đăng xuất.`)) return;
    run(async () => {
      const { data } = await api.post(`/users/${u.id}/reset-password`);
      window.prompt(`Mật khẩu tạm cho ${data.email} (sao chép và gửi cho người dùng):`, data.tempPassword);
    });
  };

  const approve = (u) => run(() => api.put(`/users/${u.id}/status`, { status: 'active' }));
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
    if (isAdmin && original && role !== original.role
      && !window.confirm(`Đổi vai trò ${original.email} từ "${ROLE_LABEL[original.role]}" sang "${ROLE_LABEL[role]}"? Người này sẽ bị đăng xuất.`)) return;
    try {
      await api.put(`/users/${id}`, isAdmin ? { name, email, phone, role } : { name, email, phone });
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
  const roleTabs = isAdmin ? ['student', 'teacher', 'admin'] : ['student'];

  return (
    <div>
      <h2 style={{ marginTop: 0 }}>{isAdmin ? 'Quản lý tài khoản & nhật ký' : 'Quản lý tài khoản học sinh'}</h2>
      <p className="page-sub" style={{ marginTop: 0 }}>
        {isAdmin
          ? 'Quản trị viên quản lý tài khoản giáo viên, quản trị và học sinh.'
          : 'Giáo viên duyệt đăng ký và quản lý tài khoản học sinh.'}
      </p>

      {pending.length > 0 && (
        <section className="card pending-users">
          <h3 style={{ marginTop: 0 }}>Tài khoản chờ duyệt ({pending.length})</h3>
          <p className="page-sub" style={{ marginTop: 0 }}>Học sinh tự đăng ký ở trang đăng nhập. Chỉ đăng nhập được sau khi bấm <b>Duyệt</b>.</p>
          <div className="table-scroll">
            <table className="admin-table">
              <thead><tr><th>Tên</th><th>Email</th><th>Điện thoại</th><th>Đăng ký lúc</th><th /></tr></thead>
              <tbody>
                {pending.map((u) => (
                  <tr key={u.id}>
                    <td>{u.name}</td>
                    <td>{u.email}</td>
                    <td>{u.phone}</td>
                    <td>{u.createdAt ? new Date(u.createdAt).toLocaleString('vi-VN') : ''}</td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <button type="button" className="btn-primary" onClick={() => approve(u)}>Duyệt</button>{' '}
                      <button type="button" className="btn-danger" onClick={() => reject(u)}>Từ chối</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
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

      {tab !== 'logs' && (
        <>
          <form className="admin-form" onSubmit={createUser}>
            <h3 style={{ margin: 0 }}>Tạo tài khoản {isAdmin ? '' : 'học sinh'}</h3>
            {error && <div className="form-error">{error}</div>}
            <div className="admin-form-row">
              <div className="form-field"><label>Họ tên</label><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
              <div className="form-field"><label>Email</label><input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></div>
            </div>
            <div className="admin-form-row">
              <div className="form-field"><label>Mật khẩu</label><input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Mặc định: 123456" autoComplete="new-password" /></div>
              {isAdmin && (
                <div className="form-field">
                  <label>Vai trò</label>
                  <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                    <option value="student">Học sinh</option>
                    <option value="teacher">Giáo viên</option>
                    <option value="admin">Quản trị</option>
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
                <div className="form-field"><label>Email</label><input type="email" value={editing.email} onChange={(e) => setEditing({ ...editing, email: e.target.value })} required /></div>
              </div>
              <div className="admin-form-row">
                <div className="form-field"><label>Điện thoại</label><input value={editing.phone} onChange={(e) => setEditing({ ...editing, phone: e.target.value })} /></div>
                {isAdmin && editing.id !== me?.id && (
                  <div className="form-field">
                    <label>Vai trò</label>
                    <select value={editing.role} onChange={(e) => setEditing({ ...editing, role: e.target.value })}>
                      <option value="student">Học sinh</option>
                      <option value="teacher">Giáo viên</option>
                      <option value="admin">Quản trị</option>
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

          <div className="table-scroll">
            <table className="admin-table" style={{ marginTop: 12 }}>
              <thead>
                <tr><th>Tên</th><th>Email</th><th>Điện thoại</th><th>Trạng thái</th><th>Thiết bị</th><th /></tr>
              </thead>
              <tbody>
                {listed.length === 0 && (
                  <tr><td colSpan={6} style={{ textAlign: 'center', color: 'var(--ink-soft)' }}>Chưa có tài khoản nào</td></tr>
                )}
                {listed.map((u) => (
                  <tr key={u.id}>
                    <td>{u.name}{u.id === me?.id && ' (bạn)'}</td>
                    <td>{u.email}</td>
                    <td>{u.phone}</td>
                    <td>{STATUS_LABEL[u.status] || STATUS_LABEL.active}</td>
                    <td>{u.sessions}</td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <button type="button" className="btn-secondary" style={{ padding: '8px 12px', fontSize: 13 }}
                        onClick={() => { setEditError(''); setEditing({ id: u.id, name: u.name || '', email: u.email || '', phone: u.phone || '', role: u.role }); }}>Sửa</button>{' '}
                      {u.id !== me?.id && (
                        <button type="button" className={u.status === 'locked' ? 'btn-secondary' : 'btn-danger'} onClick={() => toggleStatus(u)}>
                          {u.status === 'locked' ? 'Mở khoá' : 'Khoá'}
                        </button>
                      )}{' '}
                      <button type="button" className="btn-secondary" style={{ padding: '8px 12px', fontSize: 13 }} onClick={() => resetPassword(u)}>Cấp lại MK</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === 'logs' && isAdmin && (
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
      )}
    </div>
  );
}
