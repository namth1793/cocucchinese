import { useState } from 'react';
import { CalendarClock, GraduationCap, MapPin, Video } from 'lucide-react';
import Modal from './TutoringModal';

const FIRST = 6;

/** Thông tin 1 lớp cần giao. Máy chủ đã bỏ tên, số điện thoại, số nhà của học viên (backend/src/utils/openClass.js). */
function ClassInfo({ c }) {
  const Place = c.mode === 'online' ? Video : MapPin;
  return (
    <ul>
      <li><Place size={17} aria-hidden="true" /><span><b>{c.mode === 'online' ? 'Hình thức' : 'Khu vực'}:</b> {c.area}</span></li>
      <li><CalendarClock size={17} aria-hidden="true" /><span><b>Thời gian:</b> {c.schedule || 'trao đổi khi nhận lớp'}</span></li>
      <li><GraduationCap size={17} aria-hidden="true" /><span><b>Trình độ:</b> {c.level || 'trao đổi khi nhận lớp'}</span></li>
    </ul>
  );
}

/** Mục "Lớp đang cần gia sư": đơn chưa có gia sư tự hiện, ghép xong tự mất. */
export default function OpenClasses({ items, onClaim, onApply }) {
  const [all, setAll] = useState(false);
  const shown = all ? items : items.slice(0, FIRST);
  return (
    <section className="site-wrap tt-sec" id="lop-can-gia-su">
      <h2 className="hs-title">Lớp đang cần gia sư</h2>
      {items.length === 0 ? (
        <p className="tt-lead">Hiện các lớp đều đã có gia sư. <button type="button" className="tt-textlink" onClick={onApply}>Đăng ký dạy</button> để trung tâm báo khi có lớp mới.</p>
      ) : (
        <div className="tt-classes">
          {shown.map((c) => (
            <article key={c.code} className="tt-class">
              <header><h3>{c.subject}</h3><span>Mã {c.code}</span></header>
              <ClassInfo c={c} />
              <button type="button" className="hs-btn hs-btn-red" onClick={() => onClaim(c)}>Nhận lớp này</button>
            </article>
          ))}
        </div>
      )}
      {items.length > shown.length && <p className="tt-after"><button type="button" className="tt-textlink" onClick={() => setAll(true)}>Xem thêm {items.length - shown.length} lớp</button></p>}
    </section>
  );
}

/** Gia sư bấm "Nhận lớp này": đã có hồ sơ thì nhắn Zalo kèm mã lớp, chưa có thì đăng ký. */
export function ClaimModal({ klass, zalo, onApply, onClose }) {
  return (
    <Modal label={`Nhận lớp ${klass.code}`} onClose={onClose}>
      <h3>Nhận lớp {klass.code}</h3>
      <p className="os-modal-sub">{klass.subject}</p>
      <div className="tt-class tt-class-plain"><ClassInfo c={klass} /></div>
      <div className="tt-claim">
        <p>Đã là gia sư của HSK 360? Nhắn Zalo trung tâm, ghi mã lớp <b>{klass.code}</b>.</p>
        <a className="hs-btn hs-btn-red" href={zalo} target="_blank" rel="noopener noreferrer">Nhắn Zalo nhận lớp</a>
        <p>Chưa có hồ sơ? Đăng ký một lần, trung tâm duyệt rồi giao lớp.</p>
        <button type="button" className="hs-btn hs-btn-ghost" onClick={onApply}>Đăng ký làm gia sư</button>
      </div>
    </Modal>
  );
}
