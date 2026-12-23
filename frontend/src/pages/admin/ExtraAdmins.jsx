import { useEffect, useState } from 'react';
import { Check, Eye, EyeOff, KeyRound, Shuffle, ShieldCheck, ShieldOff, UserPlus } from 'lucide-react';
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

/** Mật khẩu ngẫu nhiên dễ đọc (bỏ ký tự dễ nhầm 0/O, 1/l/I). */
function randomPassword() {
  const chars = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const buf = new Uint32Array(10);
  window.crypto.getRandomValues(buf);
  return Array.from(buf, (n) => chars[n % chars.length]).join('');
}

/** Ô gõ mật khẩu: hiện / ẩn + nút tạo ngẫu nhiên. */
function PasswordInput({ value, onChange, placeholder, required }) {
  const [show, setShow] = useState(false);
  return (
    <div className="pw-input">
      <input type={show ? 'text' : 'password'} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder}
        minLength={8} maxLength={128} required={required} autoComplete="new-password" />
      <button type="button" className="btn-secondary btn-sm" onClick={() => setShow((v) => !v)} title={show ? 'Ẩn' : 'Hiện'}>{show ? <EyeOff size={14} /> : <Eye size={14} />}</button>
      <button type="button" className="btn-secondary btn-sm" onClick={() => { onChange(randomPassword()); setShow(true); }} title="Tạo mật khẩu ngẫu nhiên"><Shuffle size={14} /> Tạo ngẫu nhiên</button>
    </div>
  );
}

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
  const [pwOpen, setPwOpen] = useState(false);
  const [pw, setPw] = useState('');
  const [pwMsg, setPwMsg] = useState('');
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

  const setPassword = async (e) => {
    e.preventDefault();
    if (!window.confirm(`Đặt mật khẩu mới cho ${u.email}? Mật khẩu cũ sẽ không dùng được nữa và người này bị đăng xuất khỏi mọi thiết bị.`)) return;
    setBusy(true); setPwMsg('');
    try {
      await api.post(`/users/${u.id}/reset-password`, { password: pw });
      setPwMsg(`Đã đặt mật khẩu mới. Gửi riêng cho ${u.name || u.email}: đăng nhập bằng email ${u.email} và mật khẩu vừa đặt.`);
      setPwOpen(false); setPw('');
    } catch (err) {
      onError(err?.response?.data?.error || 'Không đặt được mật khẩu');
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
        {pwOpen && (
          <form className="pw-form form-field" onSubmit={setPassword}>
            <label>Mật khẩu mới (ít nhất 8 ký tự)</label>
            <PasswordInput value={pw} onChange={setPw} required placeholder="Gõ mật khẩu hoặc bấm Tạo ngẫu nhiên" />
            <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
              <button type="submit" className="btn-primary btn-sm" disabled={busy}>{busy ? 'Đang lưu...' : 'Lưu mật khẩu'}</button>
              <button type="button" className="btn-secondary btn-sm" onClick={() => { setPwOpen(false); setPw(''); }}>Huỷ</button>
            </div>
          </form>
        )}
        {pwMsg && <div className="result-notice is-saved" role="status" style={{ position: 'static', margin: '10px 0 0' }}><span>{pwMsg}</span></div>}
      </div>
      <div className="user-row-actions">
        {dirty && <button type="button" className="btn-primary btn-sm" onClick={save} disabled={busy}>{busy ? 'Đang lưu...' : 'Lưu quyền'}</button>}
        {saved && !dirty && <span className="save-ok"><Check size={14} /> Đã lưu</span>}
        {!pwOpen && <button type="button" className="btn-secondary btn-sm" onClick={() => { setPwOpen(true); setPwMsg(''); }}><KeyRound size={14} /> Đặt mật khẩu</button>}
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
  const [password, setPassword] = useState('');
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
      const { data } = await api.post('/users/admins', { email, name, perms, password });
      setMsg(data.created
        ? `Đã tạo tài khoản quản trị phụ cho ${data.email}. Gửi riêng cho người đó: đăng nhập bằng email ${data.email} và mật khẩu bạn vừa đặt.`
        : data.passwordChanged
          ? `Đã cấp quyền quản trị phụ cho ${data.email} và đổi sang mật khẩu bạn vừa đặt (mật khẩu cũ không dùng được nữa). Gửi riêng mật khẩu mới cho người đó.`
          : `Đã cấp quyền quản trị phụ cho ${data.email}. Người này đăng nhập lại bằng mật khẩu đang dùng để nhận quyền mới.`);
      setEmail(''); setName(''); setPassword(''); setPerms(ALL_PERMS);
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
            <label>Mật khẩu đăng nhập (ít nhất 8 ký tự)</label>
            <PasswordInput value={password} onChange={setPassword} placeholder="Gõ mật khẩu hoặc bấm Tạo ngẫu nhiên" />
            <small className="hpa-hint">Email chưa có tài khoản: bắt buộc nhập. Email đã có tài khoản (VD đang là giáo viên): để trống thì giữ mật khẩu cũ của người đó, nhập thì đổi sang mật khẩu mới. Nhớ chép lại mật khẩu để gửi riêng.</small>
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
