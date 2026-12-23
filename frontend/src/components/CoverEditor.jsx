import { useState } from 'react';
import api from '../api/client';
import CourseCover from './CourseCover';
import { COVER_ACCEPT, uploadCover } from '../utils/coverUpload';

/**
 * Upload/đổi/xoá ảnh bìa cấp độ - lưu ngay khi chọn file (không cần bấm "Lưu thay đổi" của form).
 * Dùng ở trang sửa cấp độ và mục "Ảnh bìa sách" của /admin/homepage.
 */
export default function CoverEditor({ level, onChanged, label, colorIndex = 0, endpoint, maxEdge, hint, autoEndpoint }) {
  // endpoint: API ảnh bìa (mặc định của cấp độ); Kho tài liệu truyền `/library/<id>/cover`, bài học `/lessons/<id>/cover`.
  // maxEdge: thu nhỏ ảnh trước khi gửi; hint: thay dòng gợi ý mặc định.
  // autoEndpoint: API tự vẽ ảnh bìa, có thì hiện thêm nút "Tạo ảnh tự động".
  const url = endpoint || `/levels/${level.id}/cover`;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const upload = async (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;
    setError('');
    setBusy(true);
    try {
      onChanged(await uploadCover(url, file, maxEdge));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const draw = async () => {
    if (level.coverUrl && !window.confirm('Thay ảnh bìa đang có bằng ảnh web tự tạo?')) return;
    setBusy(true);
    setError('');
    try {
      onChanged((await api.post(autoEndpoint)).data);
    } catch (err) {
      setError(err?.response?.data?.error || 'Tạo ảnh thất bại, vui lòng thử lại.');
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!window.confirm(`Xoá ảnh bìa của ${level.name || 'cấp độ này'}?`)) return;
    setBusy(true);
    setError('');
    try {
      const res = await api.delete(url);
      onChanged(res.data);
    } catch (err) {
      setError(err?.response?.data?.error || 'Xoá ảnh thất bại, vui lòng thử lại.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="form-field">
      {label && <label>{label}</label>}
      {error && <div className="form-error">{error}</div>}
      <div className="cover-editor">
        <CourseCover course={level} colorIndex={colorIndex} className="cover-thumb" />
        <div className="cover-editor-actions">
          <label className={`btn-secondary cover-upload-btn ${busy ? 'disabled' : ''}`}>
            {busy ? 'Đang xử lý...' : (level.coverUrl ? 'Đổi ảnh bìa' : 'Tải ảnh bìa lên')}
            <input type="file" accept={COVER_ACCEPT} onChange={upload} disabled={busy} hidden />
          </label>
          {autoEndpoint && <button type="button" className="btn-secondary" onClick={draw} disabled={busy}>Tạo ảnh tự động</button>}
          {level.coverUrl && <button type="button" className="btn-danger" onClick={remove} disabled={busy}>Xoá ảnh</button>}
          <span style={{ fontSize: 12, color: 'var(--muted)' }}>{hint || 'JPG/PNG/WEBP, tối đa 15MB. Nên dùng ảnh bìa dọc (tỉ lệ ~4:5).'}</span>
        </div>
      </div>
    </div>
  );
}
