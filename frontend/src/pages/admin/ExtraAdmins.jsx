import { useEffect, useState } from 'react';
import { Check, ShieldCheck, ShieldOff, UserPlus } from 'lucide-react';
import api from '../../api/client';

/** Quyền thêm quản trị chính tích được cho từng quản trị phụ (khớp access.ADMIN_PERMS ở backend). */
export const ADMIN_PERM_OPTIONS = [
  { key: 'teachers', label: 'Quản lý giáo viên', desc: 'Tạo, sửa, khoá / mở tài khoản giáo viên, cấp lại mật khẩu' },
  { key: 'schedule', label: 'Sửa lịch khai giảng', desc: 'Thêm, sửa, xoá lớp khai giảng (không sửa được phần khác của trang chủ)' },
  { key: 'consultations', label: 'Xem đăng ký tư vấn', desc: 'Xem danh sách khách để lại số điện thoại, giữ chỗ, ghi chú đã gọi' }
];
const ALL_PERMS = ADMIN_PERM_OPTIONS.map((p) => p.key);

/** Việc quản trị phụ luôn làm được (giống giáo viên) - chỉ để hiển thị. */
const ALWAYS = 'Xem toàn bộ bài học, soạn bài, tải tài liệu lên Kho tài liệu, soạn đề / phòng thi ảo, duyệt & quản lý tài khoản học sinh';
/** Việc chỉ quản trị chính làm được - chỉ để hiển thị. */
const MAIN_ONLY = 'Thanh toán & học phí, khoá / mở khoá học, trang web & liên hệ, font chữ, chính sách, nhật ký, thêm / bỏ quản trị viên';

function PermBoxes({ value, onChange, disabled }) {
  const toggle = (key) => onChange(value.includes(key) ? value.filter((k) => k !== key) : [...value, key]);
  return (
    <div className="perm-boxes">
      {ADMIN_PERM_OPTIONS.map((p) => (
        <label key={p.key} className={`perm-box ${value.includes(p.key) ? 'on' : ''}`}>
          <input type="checkbox" checked={value.includes(p.key)} onChange={() => toggle(p.key)} disabled={disabled} />
          <span><b>{p.label}</b><small>{p.desc}</small></span>
        </label>
      ))}
    </div>
  );
}

function AdminRow({ u, onChange, onError }) {
  const [perms, setPerms] = useState(u.perms || ALL_PERMS);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const original = JSON.stringify([...(u.perms || ALL_PERMS)].sort());
  const dirty = JSON.stringify([...perms].sort()) !== original;

  const save = async () => {
    setBusy(true); setSaved(false);
    try {
      await api.put(`/users/${u.id}/admin-perms`, { perms });
      setSaved(true);
      onChange();
    } catch (err) {
      onError(err?.response?.data?.error || 'Không lưu được quyền');
    } finally {
      setBusy(false);
    }
  };

  const revoke = async () => {
    if (!window.confirm(`Bỏ quyền quản trị phụ của ${u.email}? Tài khoản này sẽ thành giáo viên và bị đăng xuất.`)) return;
    try {
      await api.put(`/users/${u.id}/admin`, { on: false });
      onChange();
    } catch (err) {
      onError(err?.response?.data?.error || 'Không bỏ được quyền');
    }
  };

  return (
    <li className="user-row perm-admin-row">
      <div className="user-row-info">
        <b className="user-row-name">{u.name || '(chưa có tên)'}</b>
        <span className="user-row-email">{u.email}</span>
        {u.status === 'locked' && <span className="user-row-meta"><span>Đang bị khoá</span></span>}
        <PermBoxes value={perms} onChange={(v) => { setPerms(v); setSaved(false); }} disabled={busy} />
      </div>
      <div className="user-row-actions">
        {dirty && <button type="button" className="btn-primary btn-sm" onClick={save} disabled={busy}>{busy ? 'Đang lưu...' : 'Lưu quyền'}</button>}
        {saved && !dirty && <span className="save-ok"><Check size={14} /> Đã lưu</span>}
        <button type="button" className="btn-danger btn-sm" onClick={revoke}><ShieldOff size={14} /> Bỏ quyền quản trị</button>
      </div>
    </li>
  );
}

/**
 * Tab "Quản trị viên phụ" - CHỈ tài khoản quản trị chính thấy. Thêm quản trị viên phụ theo email
 * (chưa có tài khoản thì tạo mới), tích từng quyền, bỏ quyền. Mỗi lần thêm / bỏ đều có email báo về quản trị chính.
 */
export default function ExtraAdmins({ admins, onChange, prefill }) {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [perms, setPerms] = useState(ALL_PERMS);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // Bấm "Cho làm quản trị phụ" ở 1 giáo viên -> điền sẵn email người đó.
  useEffect(() => {
    if (prefill) { setEmail(prefill.email); setName(prefill.name); setMsg(''); setError(''); }
  }, [prefill]);

  const add = async (e) => {
    e.preventDefault();
    const labels = ADMIN_PERM_OPTIONS.filter((p) => perms.includes(p.key)).map((p) => p.label);
    if (!window.confirm(`Cho ${email} làm QUẢN TRỊ VIÊN PHỤ?\nQuyền thêm: ${labels.length ? labels.join(', ') : '(không tích quyền nào - chỉ như giáo viên)'}.`)) return;
    setBusy(true); setError(''); setMsg('');
    try {
      const { data } = await api.post('/users/admins', { email, name, perms });
      setMsg(data.created
        ? `Đã tạo tài khoản quản trị phụ cho ${data.email}. Người này vào trang đăng nhập, bấm "Quên mật khẩu?" để đặt mật khẩu (mã gửi về email đó).`
        : `Đã cấp quyền quản trị phụ cho ${data.email}. Người này đăng nhập lại để nhận quyền mới.`);
      setEmail(''); setName(''); setPerms(ALL_PERMS);
      onChange();
    } catch (err) {
      setError(err?.response?.data?.error || 'Không thêm được quản trị viên');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <div className="card" style={{ marginBottom: 14 }}>
        <h3 style={{ marginTop: 0, display: 'flex', alignItems: 'center', gap: 8 }}><UserPlus size={18} /> Thêm quản trị viên phụ</h3>
        <p className="page-sub" style={{ marginTop: 0 }}>
          Thêm được nhiều người (admin 1, 2, 3...). Mỗi người <b>luôn làm được</b>: {ALWAYS}. Tích thêm quyền bên dưới.
          <br /><b>Chỉ bạn</b> (quản trị chính) làm được: {MAIN_ONLY}.
        </p>
        {error && <div className="form-error">{error}</div>}
        {msg && <div className="result-notice is-saved" role="status" style={{ position: 'static', margin: '0 0 10px' }}><span>{msg}</span></div>}
        <form onSubmit={add}>
          <div className="admin-form-row" style={{ alignItems: 'flex-end' }}>
            <div className="form-field"><label>Email người được cấp quyền</label><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="vd: giaovien@gmail.com" /></div>
            <div className="form-field"><label>Họ tên (nếu tạo tài khoản mới)</label><input value={name} onChange={(e) => setName(e.target.value)} /></div>
          </div>
          <div className="form-field">
            <label>Quyền thêm</label>
            <PermBoxes value={perms} onChange={setPerms} disabled={busy} />
          </div>
          <button type="submit" className="btn-primary" disabled={busy}><ShieldCheck size={16} /> {busy ? 'Đang lưu...' : 'Cấp quyền quản trị phụ'}</button>
        </form>
      </div>

      <h3>Quản trị viên phụ ({admins.length})</h3>
      {!admins.length && <p className="page-sub">Chưa có quản trị viên phụ. Hiện chỉ bạn là quản trị viên.</p>}
      <p className="page-sub" style={{ marginTop: 0 }}>Đổi ô tích rồi bấm <b>Lưu quyền</b>; người đó sẽ phải đăng nhập lại để nhận quyền mới.</p>
      <ul className="user-rows">
        {admins.map((u) => <AdminRow key={u.id} u={u} onChange={onChange} onError={setError} />)}
      </ul>
    </div>
  );
}
