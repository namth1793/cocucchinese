import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';

/** Cấp / thu quyền mở trang điểm danh cho từng giáo viên, nhân viên theo email tài khoản web (chỉ quản trị chính). */
export default function ClassroomAccess() {
  const [staff, setStaff] = useState(null);
  const [query, setQuery] = useState('');
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/classroom/access').then((r) => setStaff(r.data)).catch(() => setError('Không tải được danh sách tài khoản.'));
  }, []);

  const toggle = async (u) => {
    setBusy(u.id); setError('');
    try {
      const { data } = await api.put(`/classroom/access/${u.id}`, { allowed: !u.allowed });
      setStaff((list) => list.map((x) => (x.id === u.id ? data : x)));
    } catch (e) { setError(e.response?.data?.error || 'Chưa đổi được quyền, vui lòng thử lại.'); } finally { setBusy(''); }
  };

  const q = query.trim().toLowerCase();
  const shown = (staff || []).filter((u) => !q || `${u.name} ${u.email} ${u.phone}`.toLowerCase().includes(q));
  return (
    <section className="classroom-store">
      <h3>Ai được xem điểm danh</h3>
      <p className="classroom-panel-note">Mặc định chỉ có bạn. Tích vào người nào thì tài khoản email đó mới mở được, bỏ tích là mất quyền ngay. Chưa thấy tên ai thì tạo tài khoản cho họ ở mục <Link to="/admin/users">Tài khoản</Link>.</p>
      {error && <p className="classroom-msg is-error" role="alert">{error}</p>}
      {staff?.length > 6 && <input className="classroom-find" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Tìm tên hoặc email" aria-label="Tìm tên hoặc email" />}
      {staff && !shown.length && <p className="classroom-panel-note">{q ? 'Không có ai khớp.' : 'Chưa có tài khoản giáo viên hoặc nhân viên nào.'}</p>}
      {shown.map((u) => (
        <label key={u.id} className="classroom-person">
          <input type="checkbox" checked={u.allowed} disabled={busy === u.id} onChange={() => toggle(u)} />
          <span><b>{u.name}</b><small>{u.email || 'Chưa có email'} · {u.isSubAdmin ? 'Quản trị phụ' : 'Giáo viên'}</small></span>
          {u.allowed && <em>Được xem</em>}
        </label>
      ))}
    </section>
  );
}
