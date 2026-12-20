import { useState } from 'react';
import { ShieldCheck, ShieldOff, UserPlus } from 'lucide-react';
import api from '../../api/client';

/**
 * Tab "Quản trị viên" - CHỈ tài khoản quản trị chính thấy. Thêm quản trị viên theo email
 * (chưa có tài khoản thì tạo mới), bỏ quyền quản trị. Mỗi thay đổi đều có email báo về quản trị chính.
 */
export default function ExtraAdmins({ admins, onChange }) {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const add = async (e) => {
    e.preventDefault();
    if (!window.confirm(`Cấp quyền QUẢN TRỊ cho ${email}?\nNgười này sẽ có mọi quyền như bạn (trừ việc thêm / bỏ quản trị viên).`)) return;
    setBusy(true); setError(''); setMsg('');
    try {
      const { data } = await api.post('/users/admins', { email, name });
      setMsg(data.created
        ? `Đã tạo tài khoản và cấp quyền quản trị cho ${data.email}. Người này vào trang đăng nhập, bấm "Quên mật khẩu?" để đặt mật khẩu (mã gửi về email đó).`
        : `Đã cấp quyền quản trị cho ${data.email}. Người này đăng nhập lại để nhận quyền mới.`);
      setEmail(''); setName('');
      onChange();
    } catch (err) {
      setError(err?.response?.data?.error || 'Không thêm được quản trị viên');
    } finally {
      setBusy(false);
    }
  };

  const revoke = async (u) => {
    if (!window.confirm(`Bỏ quyền quản trị của ${u.email}? Tài khoản này sẽ thành giáo viên và bị đăng xuất.`)) return;
    try {
      await api.put(`/users/${u.id}/admin`, { on: false });
      onChange();
    } catch (err) {
      setError(err?.response?.data?.error || 'Không bỏ được quyền');
    }
  };

  return (
    <div>
      <div className="card" style={{ marginBottom: 14 }}>
        <h3 style={{ marginTop: 0, display: 'flex', alignItems: 'center', gap: 8 }}><UserPlus size={18} /> Thêm quản trị viên</h3>
        <p className="page-sub" style={{ marginTop: 0 }}>
          Quản trị viên có mọi quyền như bạn, <b>trừ</b> thêm / bỏ quản trị viên (chỉ bạn - tài khoản quản trị chính - làm được).
          Mỗi lần thêm / bỏ, hệ thống gửi email báo về email quản trị chính và email người được cấp.
        </p>
        {error && <div className="form-error">{error}</div>}
        {msg && <div className="result-notice is-saved" role="status" style={{ position: 'static', margin: '0 0 10px' }}><span>{msg}</span></div>}
        <form onSubmit={add} className="admin-form-row" style={{ alignItems: 'flex-end' }}>
          <div className="form-field"><label>Email người được cấp quyền</label><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="vd: giaovien@gmail.com" /></div>
          <div className="form-field"><label>Họ tên (nếu tạo tài khoản mới)</label><input value={name} onChange={(e) => setName(e.target.value)} /></div>
          <div className="form-field"><button type="submit" className="btn-primary" disabled={busy}><ShieldCheck size={16} /> {busy ? 'Đang lưu...' : 'Cấp quyền quản trị'}</button></div>
        </form>
      </div>

      <h3>Quản trị viên phụ ({admins.length})</h3>
      {!admins.length && <p className="page-sub">Chưa có quản trị viên phụ. Hiện chỉ bạn là quản trị viên.</p>}
      <ul className="user-rows">
        {admins.map((u) => (
          <li key={u.id} className="user-row">
            <div className="user-row-info">
              <b className="user-row-name">{u.name || '(chưa có tên)'}</b>
              <span className="user-row-email">{u.email}</span>
              {u.status === 'locked' && <span className="user-row-meta"><span>Đang bị khoá</span></span>}
            </div>
            <div className="user-row-actions">
              <button type="button" className="btn-danger btn-sm" onClick={() => revoke(u)}><ShieldOff size={14} /> Bỏ quyền quản trị</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
