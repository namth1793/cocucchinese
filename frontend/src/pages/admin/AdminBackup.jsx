import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { Check, DatabaseBackup, Download } from 'lucide-react';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';

const sizeText = (n) => (n >= 1024 ** 3 ? `${(n / 1024 ** 3).toFixed(1)} GB` : `${Math.max(1, Math.round(n / 1024 ** 2))} MB`);

/** Quản trị chính tải bản sao toàn bộ dữ liệu về máy (backend/src/services/siteBackup.js). */
export default function AdminBackup() {
  const { user } = useAuth();
  const [password, setPassword] = useState('');
  const [plan, setPlan] = useState(null);
  const [clicked, setClicked] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (user.role !== 'admin') return <Navigate to="/admin" replace />;

  const prepare = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const res = await api.post('/backup', { password });
      setPlan(res.data);
      setClicked([]);
      setPassword('');
    } catch (err) {
      setError(err?.response?.data?.error || 'Chưa chuẩn bị được dữ liệu, vui lòng thử lại.');
    } finally {
      setBusy(false);
    }
  };

  const download = async (index) => {
    setError('');
    try {
      const { data } = await api.post(`/backup/${plan.id}/parts/${index}`);
      window.location.assign(`${api.defaults.baseURL}/backup/download?ve=${data.ticket}`);
      setClicked((c) => [...new Set([...c, index])]);
    } catch (err) {
      if (err?.response?.status === 410) setPlan(null);
      setError(err?.response?.data?.error || 'Chưa tải được, vui lòng thử lại.');
    }
  };

  return (
    <div style={{ maxWidth: 720 }}>
      <h2 style={{ marginTop: 0 }}>Tải toàn bộ dữ liệu</h2>
      <div className="card" style={{ marginBottom: 14, fontSize: 14, lineHeight: 1.6 }}>
        Tải về máy một bản sao của web: tài khoản học viên, điểm, đơn hàng, điểm danh, bài học, đề thi, sách và ảnh.
        Việc này chỉ sao chép, <b>không xoá hay thay đổi gì trên web</b>.
        <div style={{ marginTop: 6 }}>Bản sao có thông tin học viên, nên cất ở nơi riêng tư và đừng gửi cho người khác.</div>
      </div>

      {error && <div className="card" role="alert" style={{ marginBottom: 14, color: '#b91c1c', fontSize: 14 }}>{error}</div>}

      {!plan ? (
        <form className="card" onSubmit={prepare}>
          <label htmlFor="backup-password" style={{ display: 'block', fontWeight: 700, marginBottom: 6 }}>Nhập lại mật khẩu quản trị</label>
          <input id="backup-password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required
            style={{ width: '100%', maxWidth: 340, marginBottom: 12, display: 'block' }} />
          <button type="submit" className="btn-primary" disabled={busy}>
            <DatabaseBackup size={16} style={{ verticalAlign: -3, marginRight: 6 }} />{busy ? 'Đang chuẩn bị, vui lòng đợi...' : 'Tải toàn bộ dữ liệu'}
          </button>
        </form>
      ) : (
        <div className="card">
          <b>Bản sao gồm {plan.parts.length} file, tổng {sizeText(plan.parts.reduce((n, p) => n + p.size, 0))}</b>
          <p style={{ fontSize: 13.5, color: 'var(--muted)', margin: '4px 0 12px' }}>
            Bấm tải từng file, xong file này hãy bấm file tiếp theo. Tải đủ mới khôi phục được web. Mỗi file cần tải xong trong 15 phút,
            nên dùng máy tính và mạng ổn định. Danh sách này giữ trong 3 giờ.
          </p>
          {plan.storage !== 'local' && <p style={{ fontSize: 13.5, color: '#b45309' }}>Ảnh và file đang lưu trên Cloudflare R2 nên không có trong bản sao này.</p>}
          {plan.parts.map((p, i) => (
            <div key={p.name} style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', padding: '10px 0', borderTop: '1px solid var(--border, #e5e7eb)' }}>
              <div style={{ flex: '1 1 220px', minWidth: 0 }}>
                <div style={{ fontWeight: 700 }}>{i === 0 ? 'Tài khoản, điểm, đơn hàng, nội dung' : `Bài học, sách, ảnh (${i}/${plan.parts.length - 1})`}</div>
                <div style={{ fontSize: 12.5, color: 'var(--muted)', overflowWrap: 'anywhere' }}>{p.name} · {i === 0 ? 'tối đa ' : ''}{sizeText(p.size)}</div>
              </div>
              <button type="button" className={clicked.includes(i) ? 'btn-secondary btn-sm' : 'btn-primary btn-sm'} onClick={() => download(i)}>
                {clicked.includes(i) ? <Check size={14} style={{ verticalAlign: -2, marginRight: 4 }} /> : <Download size={14} style={{ verticalAlign: -2, marginRight: 4 }} />}
                {clicked.includes(i) ? 'Đã bấm · Tải lại' : 'Tải về'}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
