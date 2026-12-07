import { useEffect, useRef, useState } from 'react';
import { Copy, Download, ExternalLink, Trash2, Upload } from 'lucide-react';
import api from '../../api/client';

/** Đường dẫn gửi phụ huynh: nằm trên tên miền trang web, không lộ địa chỉ máy chủ. */
const publicLink = (slug) => `${window.location.origin}/hoc-phi/${slug}`;
/** Gắn vào nút "Thanh toán" trong file để phụ huynh tới thẳng form đăng ký + chuyển khoản của khoá. */
const orderLink = (levelId) => `${window.location.origin}/courses/${levelId}#dang-ky-khoa`;

const fmtDate = (iso) => (iso ? new Date(iso).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' }) : '');

function CopyButton({ text, label = 'Sao chép' }) {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
    } catch (e) {
      window.prompt('Sao chép đường dẫn:', text);
    }
    setDone(true);
    setTimeout(() => setDone(false), 1500);
  };
  return (
    <button type="button" className="btn-secondary tuition-btn" onClick={copy}>
      <Copy size={14} /> {done ? 'Đã sao chép' : label}
    </button>
  );
}

function CourseRow({ level, page, onChanged, onError }) {
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);

  const upload = async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      await api.put(`/tuition/level/${level.id}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      onChanged();
    } catch (err) {
      onError(err?.response?.data?.error || 'Không tải lên được file.');
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!window.confirm(`Gỡ trang học phí của "${level.name}"? Đường dẫn đã gửi phụ huynh sẽ không mở được nữa.`)) return;
    await api.delete(`/tuition/${page.id}`);
    onChanged();
  };

  const download = async () => {
    const res = await api.get(`/tuition/${page.id}/file`, { responseType: 'blob' });
    const url = URL.createObjectURL(res.data);
    const a = document.createElement('a');
    a.href = url;
    a.download = page.fileName || 'hoc-phi.html';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="card tuition-row">
      <div className="tuition-row-head">
        <div>
          <b>{level.name}</b> <span className="cell-sub">{level.code}{typeof level.price === 'number' ? ` · ${level.price.toLocaleString('vi-VN')}đ` : ''}</span>
          {page && <div className="cell-sub">{page.fileName} · cập nhật {fmtDate(page.updatedAt)}</div>}
        </div>
        <input ref={inputRef} type="file" accept=".html,.htm,text/html" hidden onChange={upload} />
        <button type="button" className="btn-primary tuition-btn" disabled={busy} onClick={() => inputRef.current.click()}>
          <Upload size={14} /> {busy ? 'Đang tải lên...' : page ? 'Tải bản mới' : 'Tải file HTML'}
        </button>
      </div>

      {page && (
        <div className="tuition-link">
          <span className="tuition-link-label">Đường dẫn gửi phụ huynh</span>
          <input readOnly value={publicLink(page.slug)} onFocus={(e) => e.target.select()} />
          <div className="tuition-actions">
            <CopyButton text={publicLink(page.slug)} />
            <a className="btn-secondary tuition-btn" href={publicLink(page.slug)} target="_blank" rel="noreferrer"><ExternalLink size={14} /> Mở xem</a>
            <button type="button" className="btn-secondary tuition-btn" onClick={download}><Download size={14} /> Tải về</button>
            <button type="button" className="btn-danger tuition-btn" onClick={remove}><Trash2 size={14} /> Gỡ</button>
          </div>
        </div>
      )}
      <div className="cell-sub tuition-order">
        Link gắn vào nút thanh toán trong file: <code>{orderLink(level.id)}</code> <CopyButton text={orderLink(level.id)} label="Sao chép" />
      </div>
    </div>
  );
}

export default function AdminTuition() {
  const [levels, setLevels] = useState([]);
  const [pages, setPages] = useState([]);
  const [error, setError] = useState('');

  const load = () => {
    setError('');
    api.get('/levels').then((res) => setLevels([...res.data].sort((a, b) => (a.order || 0) - (b.order || 0))));
    api.get('/tuition').then((res) => setPages(res.data));
  };
  useEffect(load, []);

  const byLevel = new Map(pages.map((p) => [p.levelId, p]));

  return (
    <div>
      <h2 style={{ marginTop: 0 }}>Học phí</h2>
      <p className="lib-muted">
        Mỗi khoá tải lên 1 file HTML (giới thiệu khoá, học phí, nút thanh toán). Sau khi tải lên, sao chép đường dẫn gửi phụ huynh.
        Tải bản mới thì nội dung thay đổi ngay, đường dẫn cũ vẫn dùng được.
      </p>
      {error && <div className="form-error">{error}</div>}
      {levels.map((l) => <CourseRow key={l.id} level={l} page={byLevel.get(l.id)} onChanged={load} onError={setError} />)}
      {levels.length === 0 && <p className="empty-state">Đang tải...</p>}
    </div>
  );
}
