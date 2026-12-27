import { useEffect, useState } from 'react';
import api from '../../api/client';

const GROUP_LABEL = { hsk_hskk: 'HSK & HSKK', boya: 'Giáo trình Boyal', kids: 'Tiếng Trung trẻ em', conversation: 'Tiếng Trung giao tiếp', vietnamese: 'Tiếng Việt cho người nước ngoài' };

/**
 * Hộp chọn khoá học mở cho 1 học sinh (giáo viên / admin).
 *  - mode "approve": duyệt tài khoản chờ duyệt + mở các khoá được tích.
 *  - mode "manage": mở thêm / đóng bớt khoá cho học sinh đã có tài khoản.
 * Chỉ khoá được tích mới học được quá số bài học thử; sách bài tập + bài kiểm tra đi kèm khoá chính.
 */
export default function CoursePicker({ student, mode, onClose, onDone }) {
  const [courses, setCourses] = useState(null);
  const [picked, setPicked] = useState(new Set());
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get(`/users/${student.id}/courses`).then(({ data }) => {
      setCourses(data.courses);
      const init = new Set(data.courses.filter((c) => c.open).map((c) => c.id));
      if (mode === 'approve' && data.wantedLevelId) init.add(data.wantedLevelId);
      setPicked(init);
    }).catch((err) => setError(err?.response?.data?.error || 'Không tải được danh sách khoá học'));
  }, [student.id, mode]);

  const toggle = (id) => setPicked((cur) => { const n = new Set(cur); if (n.has(id)) n.delete(id); else n.add(id); return n; });

  const save = async () => {
    setSaving(true);
    setError('');
    try {
      if (mode === 'approve') {
        await api.put(`/users/${student.id}/status`, { status: 'active', levelIds: [...picked] });
      } else {
        const open = courses.filter((c) => picked.has(c.id) && !c.open).map((c) => c.id);
        const close = courses.filter((c) => !picked.has(c.id) && c.open).map((c) => c.id);
        await api.put(`/users/${student.id}/courses`, { open, close });
      }
      onDone();
    } catch (err) {
      setError(err?.response?.data?.error || 'Có lỗi xảy ra');
      setSaving(false);
    }
  };

  const groups = {};
  (courses || []).forEach((c) => { const g = GROUP_LABEL[c.category] || 'Khác'; (groups[g] = groups[g] || []).push(c); });

  return (
    <div role="dialog" aria-modal="true" onClick={onClose}
      style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,.45)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
      <div className="card" onClick={(e) => e.stopPropagation()} style={{ width: 'min(560px,100%)', maxHeight: '88vh', overflow: 'auto', margin: 0 }}>
        <h3 style={{ marginTop: 0 }}>{mode === 'approve' ? 'Duyệt tài khoản & mở khoá học' : 'Khoá học của học sinh'}</h3>
        <p style={{ margin: '0 0 12px', fontSize: 14 }}>
          <b>{student.name || '(chưa có tên)'}</b> · {[student.phone, student.email].filter(Boolean).join(' · ')}
        </p>
        <p style={{ fontSize: 13, color: 'var(--muted)', marginTop: 0 }}>
          Tích <b>khoá học sinh đã mua</b>. Khoá được tích học được toàn bộ (giáo trình, sách bài tập, bài kiểm tra);
          khoá khác đang bị khoá thì chỉ học thử vài bài đầu.
          {mode === 'approve' && ' Không tích khoá nào: học sinh đăng nhập được nhưng chỉ học thử.'}
        </p>
        {error && <div className="form-error">{error}</div>}
        {!courses && !error && <p>Đang tải...</p>}
        {Object.entries(groups).map(([g, list]) => (
          <div key={g} style={{ marginBottom: 10 }}>
            <div style={{ fontWeight: 700, fontSize: 13, color: '#b91c1c', margin: '6px 0' }}>{g}</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(200px,1fr))', gap: 4 }}>
              {list.map((c) => (
                <label key={c.id} className="check-label" style={{ fontSize: 14 }}>
                  <input type="checkbox" checked={picked.has(c.id)} onChange={() => toggle(c.id)} /> {c.name}
                </label>
              ))}
            </div>
          </div>
        ))}
        <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
          <button type="button" className="btn-primary" disabled={saving || !courses} onClick={save}>
            {saving ? 'Đang lưu...' : mode === 'approve' ? `Duyệt${picked.size ? ` & mở ${picked.size} khoá` : ''}` : 'Lưu'}
          </button>
          <button type="button" className="btn-secondary" onClick={onClose}>Huỷ</button>
        </div>
      </div>
    </div>
  );
}
