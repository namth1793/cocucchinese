import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CalendarCheck, CheckCircle2, Clock, MessageCircle, Search } from 'lucide-react';
import api from '../api/client';
import { CopyRow, PayQr } from '../components/PayQr';
import { ADMIN_ZALO } from '../components/ZaloAdminNote';
import TutorCard from '../components/tutoring/TutorCard';
import { Suggestions, TrialTime, useMatch } from '../components/tutoring/TrialPicker';
import { errorText } from '../components/tutoring/TutoringModal';
import { formatVnd } from '../constants/enrollment';
import { MODE_LABEL, formatWhen, trialIso } from '../constants/tutoring';
import { usePublicSite } from '../utils/publicSite';
import { usePrivatePage } from '../utils/usePrivatePage';

const WEEKS = 4;
const HEAD = {
  awaiting_payment: [Clock, 'Quét mã để giữ gia sư'],
  awaiting_tutor: [Search, 'Đã nhận tiền, đang chờ gia sư nhận lớp'],
  confirmed: [CalendarCheck, 'Đã có gia sư cho bạn'],
  trial_done: [CheckCircle2, 'Buổi học thử thế nào?'],
  studying: [CheckCircle2, 'Bạn đang học với gia sư'],
  expired: [Clock, 'Đơn đã quá hạn thanh toán'],
  cancelled: [Clock, 'Đơn đã đóng']
};

function Payment({ payment, code }) {
  const left = payment.amount - payment.paid;
  return (
    <section className="card">
      <h2>{payment.kind === 'trial' ? 'Học phí 1 buổi học thử' : `Học phí ${payment.sessions} buổi (${WEEKS} tuần)`}: {formatVnd(payment.amount)}</h2>
      {payment.paid > 0 && <p className="tt-note">Đã nhận {formatVnd(payment.paid)}, bạn chuyển nốt {formatVnd(left)} nhé.</p>}
      {payment.qr && <PayQr payload={payment.qr} code={code} amount={left} bankName={payment.bankName} />}
      <CopyRow label="Ngân hàng" value={payment.bankName} />
      <CopyRow label="Số tài khoản" value={payment.accountNumber} />
      <CopyRow label="Chủ tài khoản" value={payment.accountName} />
      <CopyRow label="Số tiền" value={formatVnd(left)} />
      <CopyRow label="Nội dung CK" value={code} />
      <p className="pub-field-note">Giữ đúng nội dung <b>{code}</b>. Tiền về là trang này tự chuyển bước, bạn không cần gửi ảnh chuyển khoản.</p>
    </section>
  );
}

function Monthly({ order, onSend, busy }) {
  const [perWeek, setPerWeek] = useState(2);
  const sessions = perWeek * WEEKS;
  return (
    <section className="card">
      <h2>{order.stage === 'studying' ? 'Đóng học phí 4 tuần tiếp' : 'Hợp rồi, học tiếp'}</h2>
      <p>Mỗi tuần bạn học mấy buổi?</p>
      <div className="tt-days tt-per-week" role="group" aria-label="Số buổi mỗi tuần">
        {[1, 2, 3, 4, 5].map((n) => <button key={n} type="button" className={n === perWeek ? 'is-on' : ''} aria-pressed={n === perWeek} onClick={() => setPerWeek(n)}>{n}</button>)}
      </div>
      <p>{sessions} buổi x {formatVnd(order.price)} = <b>{formatVnd(sessions * order.price)}</b></p>
      <button type="button" className="hs-btn hs-btn-red" disabled={busy} onClick={() => onSend('continue', { perWeek })}>Học tiếp, lấy mã QR</button>
    </section>
  );
}

function ChangeTutor({ token, onSend, busy }) {
  const [open, setOpen] = useState(false);
  const [time, setTime] = useState({ date: '', hour: '' });
  const match = useMatch();
  if (!open) return <section className="card"><h2>Chưa hợp?</h2><p>Bạn đổi gia sư khác không mất phí đổi. Buổi học thử với gia sư mới vẫn tính học phí.</p><button type="button" className="hs-btn hs-btn-ghost" onClick={() => setOpen(true)}>Đổi gia sư</button></section>;
  const find = (e) => { e.preventDefault(); match.search({ order: token }, time); };
  return (
    <section className="card tt-change">
      <h2>Chọn giờ học thử với gia sư mới</h2>
      <form onSubmit={find}>
        <TrialTime value={time} onChange={setTime} />
        {match.error && <p className="form-error" role="alert">{match.error}</p>}
        <button type="submit" className="hs-btn hs-btn-red" disabled={match.busy}>{match.busy ? 'Đang tìm…' : 'Tìm gia sư khác'}</button>
      </form>
      {match.tutors && (match.tutors.length
        ? <Suggestions tutors={match.tutors} onChoose={(t) => !busy && onSend('change', { tutorId: t.id, trialAt: trialIso(time.date, time.hour) })} />
        : <p className="tt-note">Chưa có gia sư khác rảnh giờ này. Bạn thử giờ khác hoặc nhắn Zalo để trung tâm tìm giúp.</p>)}
    </section>
  );
}

/** Đơn gia sư của khách (/gia-su-tieng-trung/don/:token): quét QR, theo dõi gia sư nhận lớp, học tiếp hoặc đổi gia sư. */
export default function TutoringOrder() {
  const { token } = useParams();
  const { content: site } = usePublicSite();
  const [order, setOrder] = useState(null);
  const [missing, setMissing] = useState(false);
  const [action, setAction] = useState({ busy: false, error: '' });
  usePrivatePage('Đơn gia sư của bạn');

  const url = `/tutoring/bookings/${encodeURIComponent(token)}`;
  const load = useCallback(() => api.get(url).then((r) => setOrder(r.data)).catch((e) => { if (e.response?.status === 404) setMissing(true); }), [url]);
  useEffect(() => { load(); }, [load]);
  // Đang chờ tiền hoặc chờ gia sư thì tự cập nhật; không hỏi khi khách đang ở tab khác.
  const every = order?.payment ? 8000 : ['awaiting_tutor', 'confirmed'].includes(order?.stage) ? 30000 : 0;
  useEffect(() => {
    if (!every) return undefined;
    const refresh = () => { if (!document.hidden) load(); };
    const timer = setInterval(refresh, every);
    document.addEventListener('visibilitychange', refresh);
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', refresh); };
  }, [every, load]);

  if (missing) return <p className="empty-state">Không tìm thấy đơn. <Link to="/gia-su-tieng-trung">Về trang Gia sư</Link></p>;
  if (!order) return <p className="empty-state">Đang tải…</p>;

  const send = async (what, body) => {
    setAction({ busy: true, error: '' });
    try {
      setOrder((await api.post(`${url}/${what}`, body)).data);
      setAction({ busy: false, error: '' });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e) { setAction({ busy: false, error: errorText(e) }); }
  };
  const { stage, tutor, payment } = order;
  const [Icon, title] = stage === 'trial_done' && payment ? [Clock, 'Quét mã để học tiếp'] : HEAD[stage] || HEAD.cancelled;
  const over = ['expired', 'cancelled'].includes(stage);
  const digits = (site?.contact?.hotline || ADMIN_ZALO).replace(/\D/g, '').replace(/^84(?=\d{9}$)/, '0');
  const zalo = site?.contact?.zalo || `https://zalo.me/${digits}`;

  return (
    <div className="pub-narrow tt-order">
      <section className={`card tt-order-head is-${stage}`} aria-live="polite">
        <Icon size={30} aria-hidden="true" />
        <div>
          <h1>{title}</h1>
          <p>{order.subject}. {MODE_LABEL[order.mode]}{order.mode === 'hanoi' && order.area ? ` (${order.area})` : ''}</p>
          {stage !== 'studying' && <p>Học thử: <b>{formatWhen(order.trialAt)}</b></p>}
          {stage === 'studying' && <p>Đã đóng học phí đến <b>{formatWhen(order.renewAt)}</b></p>}
          <small>Mã đơn {order.code}</small>
        </div>
      </section>

      {stage === 'awaiting_tutor' && <p className="tt-note">{order.tutorPending ? 'Các gia sư phù hợp đang bận giờ này. Trung tâm sẽ liên hệ với bạn để đổi giờ hoặc tìm người khác.' : 'Gia sư dưới đây vừa nhận được tin. Nếu gia sư bận, web tự mời người khác cùng mức học phí. Trang này tự cập nhật.'}</p>}
      {stage === 'confirmed' && <p className="tt-note">Gia sư sẽ gọi hoặc nhắn Zalo cho bạn trước buổi học.</p>}
      {over && <p className="tt-note">Bạn có thể <Link to="/gia-su-tieng-trung?dang-ky=tim">đặt lại gia sư</Link> bất cứ lúc nào.</p>}
      {action.error && <p className="form-error" role="alert">{action.error}</p>}

      {payment && <Payment payment={payment} code={order.code} />}
      {!payment && (stage === 'trial_done' || order.canRenew) && <Monthly order={order} onSend={send} busy={action.busy} />}
      {tutor && !over && !order.tutorPending && <TutorCard t={tutor} price={order.price} />}
      {stage === 'trial_done' && !(payment && payment.paid) && <ChangeTutor token={token} onSend={send} busy={action.busy} />}
      {stage === 'studying' && !payment && (order.changeAsked
        ? <p className="tt-note">Trung tâm đã nhận yêu cầu và sẽ liên hệ với bạn.</p>
        : <button type="button" className="hs-btn hs-btn-ghost" disabled={action.busy} onClick={() => send('change', {})}>Tôi muốn đổi gia sư</button>)}

      <p className="tt-order-help">Lưu lại đường dẫn trang này để xem đơn. Cần giúp? <a href={zalo} target="_blank" rel="noopener noreferrer"><MessageCircle size={16} /> Nhắn Zalo trung tâm</a></p>
    </div>
  );
}
