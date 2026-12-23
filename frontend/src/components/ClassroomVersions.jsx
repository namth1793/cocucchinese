import { useEffect, useRef, useState } from 'react';
import { Download, RotateCcw, Trash2, X } from 'lucide-react';
import api from '../api/client';
import ClassroomAccess from './ClassroomAccess';
import ClassroomStore from './ClassroomStore';

const formatSize = (b) => (b < 1024 * 1024 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1024 / 1024).toFixed(1)} MB`);
const formatTime = (iso) => new Date(iso).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' });
const MAX_SIZE = 15 * 1024 * 1024;

/** Hộp quản lý file HTML điểm danh (chỉ admin): tải bản mới, dùng lại / tải về / xoá bản cũ. */
export default function ClassroomVersions({ onClose, onChanged }) {
  const fileRef = useRef(null);
  const [data, setData] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState('');

  const fail = (err, fallback) => setError(err?.response?.data?.error || fallback);

  useEffect(() => {
    api.get('/classroom/versions').then((res) => setData(res.data)).catch((err) => fail(err, 'Không tải được danh sách phiên bản.'));
  }, []);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  /** Trả về true nếu thao tác đã thực hiện; fn trả null = người dùng đổi ý. */
  const run = async (fn, message, fallback) => {
    setBusy(true); setError(''); setDone('');
    try {
      const res = await fn();
      if (res) { setData(res.data); setDone(message); }
      return !!res;
    } catch (err) {
      fail(err, fallback);
      return false;
    } finally {
      setBusy(false);
    }
  };

  const upload = async (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;
    setDone('');
    if (!/\.html?$/i.test(file.name)) { setError('Chỉ nhận file .html hoặc .htm'); return; }
    if (file.size > MAX_SIZE) { setError('File quá lớn (tối đa 15 MB).'); return; }
    if (!window.confirm(`Thay trang điểm danh bằng file "${file.name}"? Admin và giáo viên sẽ dùng bản mới từ lần mở tiếp theo.`)) return;
    const send = (force) => {
      const fd = new FormData();
      fd.append('file', file);
      if (force) fd.append('force', '1');
      return api.post('/classroom/versions', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
    };
    const ok = await run(async () => {
      try {
        return await send(false);
      } catch (err) {
        if (err?.response?.data?.code !== 'DATA_SOURCE') throw err;
        const go = window.confirm('CẢNH BÁO: file mới có nơi lưu dữ liệu khác với bản đang dùng. Nếu tiếp tục, danh sách lớp, học sinh và điểm danh cũ có thể không hiện ra. Vẫn dùng file này?');
        return go ? send(true) : null;
      }
    }, 'Đã cập nhật trang điểm danh.', 'Tải file lên thất bại, vui lòng thử lại.');
    if (ok) onChanged();
  };

  const activate = async (id, label) => {
    if (!window.confirm(`Dùng ${label}? Chỉ đổi trang điểm danh, dữ liệu điểm danh không quay lại thời điểm cũ.`)) return;
    if (await run(() => api.put('/classroom/active', { id }), `Đang dùng ${label}.`, 'Không đổi được phiên bản.')) onChanged();
  };

  const remove = (id, label) => {
    if (!window.confirm(`Xoá vĩnh viễn ${label}?`)) return;
    run(() => api.delete(`/classroom/versions/${id}`), `Đã xoá ${label}.`, 'Không xoá được phiên bản.');
  };

  const download = async (id, name) => {
    setError('');
    try {
      const res = await api.get(`/classroom/versions/${id}/file`, { responseType: 'blob' });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = name;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setError('Không tải được file về.');
    }
  };

  const rows = data ? [
    ...data.versions.map((v) => ({
      ...v,
      label: `phiên bản ${v.number}`,
      title: `Phiên bản ${v.number}: ${v.name}`,
      meta: [formatSize(v.size), formatTime(v.uploadedAt), v.uploadedBy].filter(Boolean).join(' · ')
    })),
    { id: 'default', label: 'bản gốc', title: 'Bản gốc', name: 'diem-danh-ban-goc.html', meta: 'Có sẵn trong hệ thống, không xoá được' }
  ] : [];

  return (
    <div className="classroom-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="classroom-panel" role="dialog" aria-modal="true" aria-label="Cập nhật trang điểm danh">
        <div className="classroom-panel-head">
          <h2>Cập nhật trang điểm danh</h2>
          <button type="button" className="btn-secondary" onClick={onClose} aria-label="Đóng"><X size={16} /></button>
        </div>
        <p className="classroom-panel-note">Tải file HTML mới lên bất cứ lúc nào, bản mới được dùng ngay. Hệ thống giữ {data?.maxVersions || 10} bản gần nhất để dùng lại khi cần.</p>
        <button type="button" className="btn-primary btn-block" onClick={() => fileRef.current?.click()} disabled={busy || !data}>
          {busy ? 'Đang xử lý...' : 'Chọn file HTML mới'}
        </button>
        <input ref={fileRef} type="file" accept=".html,.htm,text/html" hidden onChange={upload} />
        {error && <p className="classroom-msg is-error" role="alert">{error}</p>}
        {done && <p className="classroom-msg" role="status">{done}</p>}
        {!data && !error && <p className="classroom-panel-note">Đang tải...</p>}
        {rows.map((v) => {
          const active = data.activeId === v.id;
          return (
            <div key={v.id} className="html-page-row">
              <div className="html-page-main">
                <b className="classroom-row-title">{v.title}</b>
                <span className="html-page-meta">{v.meta}</span>
              </div>
              <div className="html-page-actions">
                {active
                  ? <span className="save-ok">Đang dùng</span>
                  : <button type="button" className="btn-secondary" disabled={busy} onClick={() => activate(v.id, v.label)}><RotateCcw size={14} /> Dùng bản này</button>}
                <button type="button" className="btn-secondary" title="Tải file về" aria-label={`Tải về ${v.label}`} onClick={() => download(v.id, v.name)}><Download size={14} /></button>
                {!active && v.id !== 'default' && (
                  <button type="button" className="btn-danger" title="Xoá" aria-label={`Xoá ${v.label}`} disabled={busy} onClick={() => remove(v.id, v.label)}><Trash2 size={14} /></button>
                )}
              </div>
            </div>
          );
        })}
        <ClassroomAccess />
        <ClassroomStore onChanged={onChanged} />
      </div>
    </div>
  );
}
