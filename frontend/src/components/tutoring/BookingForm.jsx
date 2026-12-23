import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import api from '../../api/client';
import { formatVnd } from '../../constants/enrollment';
import { LEVELS, formatWhen, trialIso } from '../../constants/tutoring';
import { Suggestions, TrialTime, useMatch } from './TrialPicker';
import Modal, { errorText } from './TutoringModal';

const STEPS = ['Chọn lớp', 'Chọn gia sư', 'Thanh toán'];

/** Đặt gia sư tự động: chọn lớp và giờ -> chọn 1 trong 3 gia sư -> để lại tên, số điện thoại -> sang trang quét QR. */
export default function BookingForm({ subjects, initial, onClose, onManual }) {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [f, setF] = useState({ subject: subjects[0] || '', level: LEVELS[0], mode: 'hanoi', area: '', tutorKind: 'any', name: '', phone: '', email: '', message: '', ...initial.fields });
  const [time, setTime] = useState({ date: '', hour: '' });
  const [tutor, setTutor] = useState(null);
  const [send, setSend] = useState({ busy: false, error: '' });
  const match = useMatch();
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));
  const trialAt = trialIso(time.date, time.hour);
  const wanted = initial.tutor;

  const find = async (e) => {
    e.preventDefault();
    const tutors = await match.search({ ...f, tutorId: wanted?.id }, time);
    if (!tutors) return;
    if (!tutors.length) {
      const { name, phone, email, ...rest } = f;
      onManual({ ...rest, schedule: `Học thử ${formatWhen(trialAt)}` }, 'Chưa có gia sư rảnh đúng giờ này. Bạn để lại số điện thoại, trung tâm tìm giúp bạn.');
      return;
    }
    setStep(1);
  };
  const book = async (e) => {
    e.preventDefault();
    setSend({ busy: true, error: '' });
    try {
      const { data } = await api.post('/tutoring/bookings', { ...f, tutorId: tutor.id, trialAt });
      navigate(`/gia-su-tieng-trung/don/${data.token}`);
    } catch (err) {
      setSend({ busy: false, error: errorText(err) });
    }
  };

  return (
    <Modal label="Đặt gia sư" onClose={onClose}>
      <ol className="tt-progress">{STEPS.map((s, i) => <li key={s} className={i <= step ? 'is-on' : ''} aria-current={i === step ? 'step' : undefined}><b>{i + 1}</b>{s}</li>)}</ol>
      {step > 0 && <button type="button" className="tt-back" onClick={() => setStep(step - 1)}><ArrowLeft size={17} /> Quay lại</button>}

      {step === 0 && (
        <>
          <h3>Bạn muốn học lớp nào?</h3>
          {wanted && <p className="os-modal-sub">Web sẽ ưu tiên {wanted.name} nếu gia sư rảnh giờ bạn chọn.</p>}
          <form onSubmit={find}>
            <label>Lớp học
              <select value={f.subject} onChange={set('subject')}>{[...new Set([f.subject, ...subjects])].filter(Boolean).map((s) => <option key={s}>{s}</option>)}</select>
            </label>
            <label>Trình độ hiện tại
              <select value={f.level} onChange={set('level')}>{LEVELS.map((x) => <option key={x}>{x}</option>)}</select>
            </label>
            <label>Hình thức
              <select value={f.mode} onChange={set('mode')}><option value="hanoi">Tại nhà ở Hà Nội</option><option value="online">Online</option></select>
            </label>
            {f.mode === 'hanoi' && <label className="tt-wide">Khu vực<input value={f.area} onChange={set('area')} required maxLength={150} placeholder="VD: Cầu Giấy" /></label>}
            <TrialTime value={time} onChange={setTime} />
            <label>Gia sư
              <select value={f.tutorKind} onChange={set('tutorKind')}><option value="any">Ai cũng được</option><option value="student">Sinh viên</option><option value="teacher">Giáo viên</option></select>
            </label>
            {match.error && <p className="form-error tt-wide" role="alert">{match.error}</p>}
            <button type="submit" className="hs-btn hs-btn-red tt-wide" disabled={match.busy}>{match.busy ? 'Đang tìm…' : 'Xem gia sư phù hợp'}</button>
          </form>
        </>
      )}

      {step === 1 && match.tutors && (
        <>
          <h3>{match.tutors.length > 1 ? `${match.tutors.length} gia sư hợp với bạn` : 'Gia sư hợp với bạn'}</h3>
          <p className="os-modal-sub">{f.subject}, học thử {formatWhen(trialAt)}.</p>
          {wanted && !match.tutors.some((t) => t.id === wanted.id) && <p className="tt-note">{wanted.name} không nhận được lớp hoặc giờ này, bạn xem các gia sư khác hoặc quay lại đổi giờ nhé.</p>}
          <Suggestions tutors={match.tutors} onChoose={(t) => { setTutor(t); setStep(2); }} />
        </>
      )}

      {step === 2 && tutor && (
        <>
          <h3>Học thử với {tutor.name}</h3>
          <p className="os-modal-sub">{f.subject}, {formatWhen(trialAt)}. Học phí 1 buổi: <b>{formatVnd(tutor.price)}</b>.</p>
          <form onSubmit={book}>
            <label>Họ và tên<input value={f.name} onChange={set('name')} required maxLength={100} autoComplete="name" /></label>
            <label>Số điện thoại / Zalo<input value={f.phone} onChange={set('phone')} required inputMode="tel" maxLength={20} autoComplete="tel" /></label>
            <label className="tt-wide">Email để nhận thông báo (không bắt buộc)<input type="email" value={f.email} onChange={set('email')} maxLength={120} autoComplete="email" /></label>
            {send.error && <p className="form-error tt-wide" role="alert">{send.error}</p>}
            <button type="submit" className="hs-btn hs-btn-red tt-wide" disabled={send.busy}>{send.busy ? 'Đang tạo đơn…' : 'Tiếp tục, quét mã QR'}</button>
            <small className="tt-wide">Số điện thoại chỉ gửi cho gia sư nhận lớp của bạn. Xem <Link to="/chinh-sach-bao-mat">chính sách bảo mật</Link>.</small>
          </form>
        </>
      )}
    </Modal>
  );
}
