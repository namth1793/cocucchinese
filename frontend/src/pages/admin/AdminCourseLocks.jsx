import { useEffect, useState } from 'react';
import { Lock, LockOpen } from 'lucide-react';
import api from '../../api/client';
import { COURSE_CATEGORIES } from '../../constants/courseCategories';

const byOrder = (a, b) => (a.order ?? 0) - (b.order ?? 0) || String(a.name).localeCompare(String(b.name), 'vi');

/** Nhóm khoá theo danh mục giống sidebar; khoá chưa xếp danh mục gom vào "Khác". */
function groupCourses(items) {
  const known = new Set(COURSE_CATEGORIES.map((c) => c.key));
  const groups = COURSE_CATEGORIES.map((c) => ({ key: c.key, label: `${c.emoji} ${c.label}`, items: items.filter((it) => it.category === c.key).sort(byOrder) }));
  const other = items.filter((it) => !known.has(it.category)).sort(byOrder);
  if (other.length) groups.push({ key: 'other', label: 'Khác', items: other });
  return groups.filter((g) => g.items.length);
}

export default function AdminCourseLocks() {
  const [data, setData] = useState(null);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');

  const load = () => api.get('/levels/locks').then((res) => setData(res.data)).catch(() => setError('Không tải được danh sách khoá học.'));
  useEffect(() => { load(); }, []);

  const setLock = async (course, unlocked) => {
    setBusy(course.id);
    setError('');
    try {
      const res = await api.put(`/levels/${course.id}/lock`, { unlocked });
      setData((d) => ({ ...d, items: d.items.map((it) => (it.id === course.id ? res.data : it)) }));
    } catch (e) {
      setError(e?.response?.data?.error || `Không cập nhật được khoá "${course.name}".`);
    } finally {
      setBusy('');
    }
  };

  const limit = data?.lockFreeLessons ?? 5;
  const items = data?.items || [];
  const openCount = items.filter((it) => it.unlocked).length;

  return (
    <div>
      <h2 style={{ marginTop: 0 }}>Khoá / Mở khoá khoá học</h2>
      <p className="page-sub" style={{ marginTop: 0 }}>
        <b>Mở khoá</b>: mọi bài của khoá học được miễn phí, ai cũng vào học được.{' '}
        <b>Khoá</b>: chỉ {limit} bài đầu được học miễn phí, các bài còn lại phải mua khoá hoặc được cấp quyền.
      </p>
      {error && <div className="form-error">{error}</div>}
      {!data && !error && <p className="page-sub">Đang tải...</p>}
      {data && items.length === 0 && <p className="page-sub">Chưa có khoá học nào.</p>}
      {data && items.length > 0 && (
        <p className="page-sub">Đang mở {openCount}/{items.length} khoá.</p>
      )}

      {groupCourses(items).map((g) => (
        <section key={g.key} className="course-lock-group">
          <h3>{g.label}</h3>
          <ul className="user-rows">
            {g.items.map((c) => (
              <li key={c.id} className="user-row">
                <div className="user-row-info">
                  <b className="user-row-name">{c.code ? `${c.code} — ` : ''}{c.name}</b>
                  <span className="user-row-meta">
                    <span className={`lock-badge ${c.unlocked ? 'is-open' : 'is-locked'}`}>
                      {c.unlocked ? <LockOpen size={13} /> : <Lock size={13} />}
                      {c.unlocked ? 'Đang mở toàn bộ' : `Đang khoá · miễn phí ${c.freeLessons}/${c.lessonCount} bài`}
                    </span>
                    <span>{c.lessonCount} bài học</span>
                    {!c.listed && <span>Đang ẩn khỏi trang khoá học</span>}
                  </span>
                </div>
                <div className="user-row-actions">
                  {c.unlocked ? (
                    <button type="button" className="btn-danger btn-sm" disabled={busy === c.id} onClick={() => setLock(c, false)}>
                      <Lock size={14} style={{ verticalAlign: -2, marginRight: 4 }} />Khoá
                    </button>
                  ) : (
                    <button type="button" className="btn-primary btn-sm" disabled={busy === c.id} onClick={() => setLock(c, true)}>
                      <LockOpen size={14} style={{ verticalAlign: -2, marginRight: 4 }} />Mở khoá
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
