import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, Moon, Sun, Sunrise, X } from 'lucide-react';
import api from '../api/client';
import { usePublicSite } from '../utils/publicSite';
import { contactHref } from '../components/SiteBlocks';
import { CLASS_GROUPS, SHIFTS, buildClasses, fmtDate, weekdayOf } from '../constants/classSchedule';

const SHIFT_ICON = { sang: Sunrise, chieu: Sun, toi: Moon };

/** Form "Giữ chỗ": họ tên + SĐT/Zalo -> vào danh sách Tư vấn của admin, ghi rõ lớp nào. */
function ReserveForm({ cls, onClose }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [state, setState] = useState({ busy: false, error: '', done: false });
  const submit = async (e) => {
    e.preventDefault();
    setState({ busy: true, error: '', done: false });
    try {
      await api.post('/consultations', {
        name, phone, contactVia: 'zalo', interest: 'Giữ chỗ lớp khai giảng',
        message: `Giữ chỗ: ${[cls.code, cls.course, `khai giảng ${fmtDate(cls.startDate)}`, cls.time, cls.mode].filter(Boolean).join(' · ')}`
      });
      setState({ busy: false, error: '', done: true });
    } catch (err) {
      setState({ busy: false, error: err.response?.data?.error || 'Gửi chưa được, bạn thử lại nhé.', done: false });
    }
  };
  return (
    <div className="os-modal" role="dialog" aria-modal="true" aria-label="Giữ chỗ lớp học" onClick={onClose}>
      <div className="os-modal-box" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="os-modal-x" onClick={onClose} aria-label="Đóng"><X size={18} /></button>
        <h3>Giữ chỗ lớp {cls.code || cls.course}</h3>
        <p className="os-modal-sub">{cls.course} · khai giảng {weekdayOf(cls.startDate)} {fmtDate(cls.startDate)}{cls.hours ? ` · ${cls.hours}` : ''}</p>
        {state.done ? (
          <p className="os-modal-ok">Đã nhận thông tin! Trung tâm sẽ gọi/nhắn Zalo cho bạn trong thời gian sớm nhất để xác nhận chỗ.</p>
        ) : (
          <form onSubmit={submit}>
            <label>Họ và tên<input value={name} onChange={(e) => setName(e.target.value)} required maxLength={100} autoFocus /></label>
            <label>Số điện thoại / Zalo<input value={phone} onChange={(e) => setPhone(e.target.value)} required inputMode="tel" maxLength={20} /></label>
            {state.error && <p className="form-error">{state.error}</p>}
            <button type="submit" className="hp-btn hp-btn-solid" disabled={state.busy}>{state.busy ? 'Đang gửi…' : 'Giữ chỗ miễn phí'}</button>
            <small>Giữ chỗ không mất phí. Trung tâm liên hệ lại để tư vấn và xác nhận.</small>
          </form>
        )}
      </div>
    </div>
  );
}

function ShiftTable({ shift, items, onReserve }) {
  const Icon = SHIFT_ICON[shift.value];
  return (
    <div className="os-shift">
      <h3 className={`os-shift-title is-${shift.value}`}><Icon size={18} /> {shift.label} <small>{shift.hint}</small></h3>
      <table className="os-table">
        <thead>
          <tr><th>Mã lớp</th><th>Khoá học</th><th>Khai giảng</th><th>Giờ học</th><th>Lịch học</th><th>Số buổi</th><th>Hình thức</th><th aria-label="Giữ chỗ" /></tr>
        </thead>
        <tbody>
          {items.map((c) => (
            <tr key={c.key}>
              <td data-label="Mã lớp" className="os-code">{c.code || '—'}</td>
              <td data-label="Khoá học" className="os-course">
                {c.courseId ? <Link to={`/courses/${c.courseId}`}>{c.course}</Link> : c.course}
                {c.seats && <span className="os-seats">{c.seats}</span>}
                {c.note && <span className="os-note">{c.note}</span>}
              </td>
              <td data-label="Khai giảng" className="os-date"><b>{fmtDate(c.startDate)}</b><small>{weekdayOf(c.startDate)}</small></td>
              <td data-label="Giờ học">{c.hours || '—'}</td>
              <td data-label="Lịch học">{c.days || '—'}</td>
              <td data-label="Số buổi">{c.sessions || '—'}</td>
              <td data-label="Hình thức">{c.mode || '—'}</td>
              <td className="os-act"><button type="button" className="hp-btn hp-btn-solid" onClick={() => onReserve(c)}>Giữ chỗ</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Trang "Lịch khai giảng" (/lich-khai-giang): bảng theo nhóm lớp (HSK / Giao tiếp / Trẻ em), chia ca sáng - chiều - tối. */
export default function OpeningSchedule() {
  const { content } = usePublicSite();
  const [reserve, setReserve] = useState(null);
  const classes = useMemo(() => buildClasses(content), [content]);
  const groups = CLASS_GROUPS.map((g) => ({ ...g, items: classes.filter((c) => c.group === g.value) })).filter((g) => g.items.length);
  const month = new Date().toLocaleDateString('vi-VN', { month: 'long', year: 'numeric' });

  return (
    <div className="site-wrap os-page">
      <nav className="free-docs-crumb"><Link to="/">Trang chủ</Link> / <span>Lịch khai giảng</span></nav>
      <h1 className="pub-detail-title"><CalendarDays size={30} /> Lịch khai giảng</h1>
      <p className="pub-detail-desc">Lịch các lớp sắp mở từ {month} - tự cập nhật hằng tháng. Chọn lớp hợp giờ của bạn và bấm <b>Giữ chỗ</b>, trung tâm sẽ liên hệ xác nhận.</p>

      {groups.length > 1 && (
        <div className="os-jump">
          {groups.map((g) => <a key={g.value} href={`#${g.value}`} className="tab-btn">{g.label} ({g.items.length})</a>)}
        </div>
      )}

      {groups.map((g) => (
        <section key={g.value} id={g.value} className="os-group">
          <h2 className="os-group-title"><span className="os-hanzi">{g.hanzi}</span>{g.label}</h2>
          {SHIFTS.map((s) => {
            const items = g.items.filter((c) => c.shift === s.value);
            return items.length ? <ShiftTable key={s.value} shift={s} items={items} onReserve={setReserve} /> : null;
          })}
        </section>
      ))}

      {!groups.length && (
        <div className="os-empty">
          <p>Lịch khai giảng tháng này đang được cập nhật.</p>
          <a className="hp-btn hp-btn-solid" href={contactHref(content?.contact)} target="_blank" rel="noreferrer">Nhắn Zalo hỏi lịch học</a>
        </div>
      )}

      {reserve && <ReserveForm cls={reserve} onClose={() => setReserve(null)} />}
    </div>
  );
}
