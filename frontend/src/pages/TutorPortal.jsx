import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Phone } from 'lucide-react';
import api from '../api/client';
import SlotPicker from '../components/tutoring/SlotPicker';
import { errorText } from '../components/tutoring/TutoringModal';
import { MODE_LABEL, formatWhen } from '../constants/tutoring';
import { telHref } from '../utils/publicSite';
import { usePrivatePage } from '../utils/usePrivatePage';

const STAGE = { awaiting_tutor: 'Lớp mới', confirmed: 'Đã nhận, chờ học thử', trial_done: 'Chờ học viên quyết định', studying: 'Đang học' };

/** Trang riêng của gia sư (/gia-su-tieng-trung/nhan-lop/:token, gửi qua mail): nhận lớp, xem lớp, sửa lịch rảnh. */
export default function TutorPortal() {
  const { token } = useParams();
  const [data, setData] = useState(null);
  const [state, setState] = useState({ busy: false, error: '', dead: '' });
  usePrivatePage('Lớp của gia sư');
  const url = `/tutoring/portal/${encodeURIComponent(token)}`;
  const load = useCallback(() => api.get(url).then((r) => setData(r.data)).catch((e) => setState((s) => ({ ...s, dead: errorText(e) }))), [url]);
  useEffect(() => { load(); }, [load]);

  if (!data) return <p className="empty-state">{state.dead || 'Đang tải…'}</p>;
  const run = async (fn) => {
    setState({ busy: true, error: '', dead: '' });
    try {
      setData((await fn()).data);
      setState({ busy: false, error: '', dead: '' });
    } catch (e) {
      const error = errorText(e);
      await load();
      setState({ busy: false, error, dead: '' });
    }
  };
  const answer = (c, accept) => () => {
    if (!accept && !window.confirm(c.stage === 'confirmed' ? 'Bạn báo bận lớp đã nhận? Lớp sẽ chuyển cho gia sư khác.' : 'Bạn không nhận lớp này?')) return;
    run(() => api.post(`${url}/classes/${c.id}`, { accept }));
  };
  const patch = (body) => run(() => api.patch(url, body));

  return (
    <div className="pub-narrow tt-order">
      <h1 className="tt-portal-title">Chào {data.name}</h1>
      {state.error && <p className="form-error" role="alert">{state.error}</p>}
      {!data.classes.length && <p className="tt-note">Bạn chưa có lớp nào. Có lớp hợp với bạn, web sẽ gửi email.</p>}
      {data.classes.map((c) => (
        <section key={c.id} className={`card tt-class is-${c.stage}`}>
          <span className="tt-tag">{STAGE[c.stage]}</span>
          <h2>{c.subject}</h2>
          {c.stage !== 'studying' && <p>Học thử: <b>{formatWhen(c.trialAt)}</b></p>}
          <p>{MODE_LABEL[c.mode]}{c.mode === 'hanoi' && c.area ? `: ${c.area}` : ''}</p>
          {c.name && <p>Học viên: <b>{c.name}</b> <a href={telHref(c.phone)}><Phone size={15} /> {c.phone}</a></p>}
          {c.stage === 'awaiting_tutor' && (
            <>
              <p className="tt-note">Trả lời trước {formatWhen(c.expiresAt)}, quá giờ lớp chuyển cho gia sư khác.</p>
              <div className="tt-class-btns">
                <button type="button" className="hs-btn hs-btn-red" disabled={state.busy} onClick={answer(c, true)}>Nhận lớp</button>
                <button type="button" className="hs-btn hs-btn-ghost" disabled={state.busy} onClick={answer(c, false)}>Không nhận</button>
              </div>
            </>
          )}
          {c.stage === 'confirmed' && Date.parse(c.trialAt) > Date.now() && <button type="button" className="tt-back" disabled={state.busy} onClick={answer(c, false)}>Tôi bận, trả lại lớp</button>}
        </section>
      ))}
      <section className="card">
        <h2>Lịch rảnh trong tuần</h2>
        <p>Web chỉ gửi lớp vào các buổi bạn tích. Không tích buổi nào thì web vẫn gửi mọi giờ.</p>
        <SlotPicker value={data.availability} onChange={(availability) => { setData({ ...data, availability }); patch({ availability }); }} />
        <label className="tt-check"><input type="checkbox" checked={data.paused} disabled={state.busy} onChange={(e) => patch({ paused: e.target.checked })} /> Tạm nghỉ nhận lớp mới</label>
      </section>
    </div>
  );
}
