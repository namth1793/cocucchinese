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

  // Khoá / mở hàng loạt (cả trang hoặc 1 nhóm).
  const setAll = async (unlocked, group) => {
    const scope = group ? `mọi khoá trong nhóm "${group.label}"` : 'TẤT CẢ khoá học';
    const what = unlocked ? 'MỞ miễn phí toàn bộ' : 'KHOÁ (chỉ học thử vài bài đầu)';
    if (!window.confirm(`${what} cho ${scope}?`)) return;
    setBusy(group ? group.key : 'all');
    setError('');
    try {
      await api.put('/levels/locks/all', { unlocked, category: group ? group.key : undefined });
      await load();
    } catch (e) {
      setError(e?.response?.data?.error || 'Không cập nhật được.');
    } finally {
      setBusy('');
    }
  };

  const limit = data?.lockFreeLessons ?? 6;
  const items = data?.items || [];
  const openCount = items.filter((it) => it.unlocked).length;

  return (
    <div>
      <h2 style={{ marginTop: 0 }}>Khoá / Mở khoá khoá học</h2>
      <div className="card" style={{ margin: '0 0 14px', fontSize: 14, lineHeight: 1.6 }}>
        <div><LockOpen size={14} style={{ verticalAlign: -2, color: '#059669' }} /> <b>Miễn phí toàn bộ</b>: ai cũng học được mọi bài, không cần tài khoản.</div>
        <div><Lock size={14} style={{ verticalAlign: -2, color: '#dc2626' }} /> <b>Đang bán</b>: học thử miễn phí <b>{limit} bài đầu</b> (khoá HSK) hoặc <b>5 bài đầu</b> (khoá khác).
          Từ bài sau, học sinh phải đăng ký tài khoản và được giáo viên/admin <b>duyệt + mở đúng khoá đã mua</b>.</div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
          <button type="button" className="btn-danger btn-sm" disabled={!!busy} onClick={() => setAll(false)}>
            <Lock size={14} style={{ verticalAlign: -2, marginRight: 4 }} />Chuyển tất cả sang "Đang bán"
          </button>
          <button type="button" className="btn-secondary btn-sm" disabled={!!busy} onClick={() => setAll(true)}>
            <LockOpen size={14} style={{ verticalAlign: -2, marginRight: 4 }} />Mở miễn phí tất cả
          </button>
        </div>
      </div>
      {error && <div className="form-error">{error}</div>}
      {!data && !error && <p className="page-sub">Đang tải...</p>}
      {data && items.length === 0 && <p className="page-sub">Chưa có khoá học nào.</p>}
      {data && items.length > 0 && (
        <p className="page-sub">Miễn phí toàn bộ: <b>{openCount}</b> khoá · Đang bán: <b>{items.length - openCount}</b> khoá.</p>
      )}

      {groupCourses(items).map((g) => (
        <section key={g.key} className="course-lock-group">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            {g.label}
            <span style={{ display: 'inline-flex', gap: 6, fontSize: 13, fontWeight: 400 }}>
              <button type="button" className="link-btn" disabled={!!busy} onClick={() => setAll(false, g)}>Cả nhóm: Đang bán</button>
              ·
              <button type="button" className="link-btn" disabled={!!busy} onClick={() => setAll(true, g)}>Cả nhóm: Miễn phí</button>
            </span>
          </h3>
          <ul className="user-rows">
            {g.items.map((c) => (
              <li key={c.id} className="user-row">
                <div className="user-row-info">
                  <b className="user-row-name">{c.code ? `${c.code} — ` : ''}{c.name}</b>
                  <span className="user-row-meta">
                    <span className={`lock-badge ${c.unlocked ? 'is-open' : 'is-locked'}`}>
                      {c.unlocked ? <LockOpen size={13} /> : <Lock size={13} />}
                      {c.unlocked ? 'Miễn phí toàn bộ' : `Đang bán · học thử ${c.freeLessons}/${c.lessonCount} bài đầu`}
                    </span>
                    <span>{c.lessonCount} bài học</span>
                    {!c.listed && <span>Đang ẩn khỏi trang khoá học</span>}
                  </span>
                </div>
                <div className="user-row-actions">
                  {c.unlocked ? (
                    <button type="button" className="btn-danger btn-sm" disabled={busy === c.id} onClick={() => setLock(c, false)}>
                      <Lock size={14} style={{ verticalAlign: -2, marginRight: 4 }} />Chuyển sang đang bán
                    </button>
                  ) : (
                    <button type="button" className="btn-primary btn-sm" disabled={busy === c.id} onClick={() => setLock(c, true)}>
                      <LockOpen size={14} style={{ verticalAlign: -2, marginRight: 4 }} />Mở miễn phí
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
