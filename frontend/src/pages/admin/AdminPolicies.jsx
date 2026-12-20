import { useEffect, useState } from 'react';
import { ExternalLink, RotateCcw } from 'lucide-react';
import api from '../../api/client';
import RichEditor from '../../components/RichEditor';

const TABS = [{ key: 'privacy', label: 'Chính sách bảo mật' }, { key: 'terms', label: 'Điều khoản sử dụng' }];

/** Quản trị → Chính sách & điều khoản: sửa 2 trang chính sách, có sẵn mẫu viết theo đúng cách web đang hoạt động. */
export default function AdminPolicies() {
  const [tab, setTab] = useState('privacy');
  const [page, setPage] = useState(null);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  useEffect(() => {
    setPage(null); setMsg(''); setErr('');
    api.get(`/site-pages/admin/${tab}`).then((r) => setPage(r.data)).catch(() => setErr('Không tải được trang'));
  }, [tab]);
  const save = async (reset) => {
    if (reset && !window.confirm('Bỏ phần đã sửa và quay về nội dung mẫu?')) return;
    setErr('');
    try {
      const { data } = await api.put(`/site-pages/admin/${tab}`, reset ? { reset: true } : { title: page.title, html: page.html });
      setPage(data); setMsg(reset ? 'Đã khôi phục nội dung mẫu.' : 'Đã lưu.');
    } catch (e) { setErr(e?.response?.data?.error || 'Lưu thất bại'); }
  };
  return (
    <div className="admin-page">
      <h1 className="page-title">Chính sách & điều khoản</h1>
      <p className="page-sub">
        Hai trang này hiện ở chân trang web. Đã có sẵn <b>nội dung mẫu</b> viết theo đúng cách web đang hoạt động (thu thông tin gì, gửi email gì, dùng Google Analytics...).
        Các chỗ <code>{'{{email}}'}</code>, <code>{'{{hotline}}'}</code>, <code>{'{{address}}'}</code> tự lấy từ mục "Trang web & liên hệ".
        Nên nhờ người am hiểu pháp lý đọc lại trước khi bán khoá học.
      </p>
      <div className="tabs">
        {TABS.map((t) => <button key={t.key} type="button" className={`tab-btn ${tab === t.key ? 'active' : ''}`} onClick={() => setTab(t.key)}>{t.label}</button>)}
      </div>
      {err && <p className="form-error">{err}</p>}
      {!page && !err && <p className="empty-state">Đang tải...</p>}
      {page && (
        <>
          <div className="form-field"><label>Tiêu đề trang</label><input value={page.title} onChange={(e) => { setPage({ ...page, title: e.target.value }); setMsg(''); }} maxLength={120} /></div>
          <div className="form-field"><label>Nội dung {page.custom ? '(đã sửa)' : '(đang dùng mẫu)'}</label>
            <RichEditor key={`${tab}-${page.updatedAt || 'tpl'}`} value={page.html} onChange={(v) => { setPage((p) => ({ ...p, html: v })); setMsg(''); }} />
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginTop: 12 }}>
            <button type="button" className="btn-primary" onClick={() => save(false)}>Lưu</button>
            <a className="btn-secondary" href={`/${page.slug}`} target="_blank" rel="noopener noreferrer"><ExternalLink size={15} /> Xem trang</a>
            {page.custom && <button type="button" className="btn-secondary" onClick={() => save(true)}><RotateCcw size={15} /> Khôi phục mẫu</button>}
            {msg && <span className="save-ok">{msg}</span>}
          </div>
        </>
      )}
    </div>
  );
}
