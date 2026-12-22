import { useEffect, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import {
  BadgeCheck, BriefcaseBusiness, Check, ChevronDown, CircleCheck, Gift, GraduationCap, Headphones, MapPin, MessageCircle,
  Mic, MonitorPlay, Phone, Rabbit, Search, UserRound, Video, X
} from 'lucide-react';
import api from '../api/client';
import { ADMIN_ZALO } from '../components/ZaloAdminNote';
import DEFAULTS from '../constants/tutoringDefaults.json';
import { KIND_LABEL, MODE_LABEL, SUBJECTS, shrinkPhoto } from '../constants/tutoring';
import { assetUrl } from '../utils/assetUrl';
import { telHref, usePublicSite } from '../utils/publicSite';

const PROGRAM_ICONS = [GraduationCap, MessageCircle, Rabbit];

function useTutoring() {
  const [data, setData] = useState({ content: null, tutors: [] });
  useEffect(() => {
    let alive = true;
    api.get('/tutoring').then((r) => { if (alive) setData(r.data); })
      .catch(() => { if (alive) setData({ content: DEFAULTS, tutors: [] }); });
    return () => { alive = false; };
  }, []);
  return data;
}

function Modal({ label, onClose, children }) {
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    const before = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = before; };
  }, [onClose]);
  return (
    <div className="os-modal tt-modal" role="dialog" aria-modal="true" aria-label={label}>
      <div className="os-modal-box">
        <button type="button" className="os-modal-x" onClick={onClose} aria-label="Đóng"><X size={20} /></button>
        {children}
      </div>
    </div>
  );
}

const errorText = (err) => err.response?.data?.error || 'Gửi chưa được, bạn thử lại hoặc nhắn Zalo cho trung tâm nhé.';

/** Form phụ huynh / học viên tìm gia sư -> Quản trị > Gia sư > Đơn tìm gia sư. */
function FindForm({ subjects, initial, onClose }) {
  const [f, setF] = useState({
    name: '', phone: '', learner: '', subject: initial.subject || subjects[0] || '', mode: 'hanoi', area: '',
    tutorKind: 'any', schedule: '', message: ''
  });
  const [state, setState] = useState({ busy: false, error: '', done: false });
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));
  const submit = async (e) => {
    e.preventDefault();
    setState({ busy: true, error: '', done: false });
    try {
      await api.post('/tutoring/requests', { ...f, tutorId: initial.tutor?.id || '' });
      setState({ busy: false, error: '', done: true });
    } catch (err) {
      setState({ busy: false, error: errorText(err), done: false });
    }
  };
  return (
    <Modal label="Đăng ký tìm gia sư" onClose={onClose}>
      <h3>Đăng ký tìm gia sư</h3>
      <p className="os-modal-sub">{initial.tutor ? `Bạn đang chọn gia sư ${initial.tutor.name}.` : 'Gửi đăng ký không mất phí. Trung tâm sẽ liên hệ lại với bạn.'}</p>
      {state.done ? (
        <p className="os-modal-ok">Đã nhận đăng ký! Trung tâm sẽ gọi hoặc nhắn Zalo cho bạn để sắp xếp gia sư.</p>
      ) : (
        <form onSubmit={submit}>
          <label>Họ và tên<input value={f.name} onChange={set('name')} required maxLength={100} autoComplete="name" /></label>
          <label>Số điện thoại / Zalo<input value={f.phone} onChange={set('phone')} required inputMode="tel" maxLength={20} autoComplete="tel" /></label>
          <label>Muốn học
            <select value={f.subject} onChange={set('subject')}>{[...new Set([f.subject, ...subjects])].filter(Boolean).map((s) => <option key={s}>{s}</option>)}</select>
          </label>
          <label>Người học (lớp, độ tuổi)<input value={f.learner} onChange={set('learner')} maxLength={100} placeholder="VD: bé lớp 3, hoặc người đi làm" /></label>
          <label>Hình thức
            <select value={f.mode} onChange={set('mode')}><option value="hanoi">Tại nhà ở Hà Nội</option><option value="online">Online</option></select>
          </label>
          <label>Gia sư mong muốn
            <select value={f.tutorKind} onChange={set('tutorKind')}><option value="any">Để trung tâm tư vấn</option><option value="student">Sinh viên</option><option value="teacher">Giáo viên</option></select>
          </label>
          {f.mode === 'hanoi' && <label className="tt-wide">Khu vực<input value={f.area} onChange={set('area')} required maxLength={150} placeholder="VD: phường Cầu Giấy, gần công viên" /></label>}
          <label className="tt-wide">Lịch rảnh<input value={f.schedule} onChange={set('schedule')} maxLength={200} placeholder="VD: tối thứ 2, 4 hoặc sáng chủ nhật" /></label>
          <label className="tt-wide">Trình độ hiện tại và yêu cầu thêm<textarea rows={3} value={f.message} onChange={set('message')} maxLength={1000} /></label>
          {state.error && <p className="form-error tt-wide" role="alert">{state.error}</p>}
          <button type="submit" className="hs-btn hs-btn-red tt-wide" disabled={state.busy}>{state.busy ? 'Đang gửi…' : 'Gửi đăng ký'}</button>
          <small className="tt-wide">Thông tin chỉ dùng để liên hệ xếp lớp. Xem <Link to="/chinh-sach-bao-mat">chính sách bảo mật</Link>.</small>
        </form>
      )}
    </Modal>
  );
}

/** Form giáo viên / sinh viên đăng ký làm gia sư -> chờ quản trị duyệt mới hiện lên web. */
function ApplyForm({ onClose }) {
  const [f, setF] = useState({
    name: '', phone: '', email: '', kind: 'student', level: '', school: '', experience: '', subjects: [], modes: [], area: '', bio: '', consent: false
  });
  const [photo, setPhoto] = useState(null);
  const [state, setState] = useState({ busy: false, error: '', done: false });
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));
  const toggle = (k, v) => () => setF((x) => ({ ...x, [k]: x[k].includes(v) ? x[k].filter((y) => y !== v) : [...x[k], v] }));
  const submit = async (e) => {
    e.preventDefault();
    if (!f.modes.length) return setState({ busy: false, error: 'Vui lòng chọn hình thức dạy', done: false });
    setState({ busy: true, error: '', done: false });
    try {
      const body = new FormData();
      body.append('data', JSON.stringify({ ...f, subjects: f.subjects.join(', ') }));
      if (photo) body.append('photo', await shrinkPhoto(photo), 'anh.jpg');
      await api.post('/tutoring/applications', body);
      setState({ busy: false, error: '', done: true });
    } catch (err) {
      setState({ busy: false, error: err.photo ? err.message : errorText(err), done: false });
    }
    return undefined;
  };
  return (
    <Modal label="Đăng ký làm gia sư" onClose={onClose}>
      <h3>Đăng ký làm gia sư</h3>
      <p className="os-modal-sub">Dành cho giáo viên, sinh viên biết tiếng Trung. Trung tâm xem hồ sơ trước khi đưa lên web.</p>
      {state.done ? (
        <p className="os-modal-ok">Đã nhận hồ sơ! Trung tâm sẽ xem và liên hệ với bạn.</p>
      ) : (
        <form onSubmit={submit}>
          <label>Họ và tên<input value={f.name} onChange={set('name')} required maxLength={100} autoComplete="name" /></label>
          <label>Số điện thoại / Zalo<input value={f.phone} onChange={set('phone')} required inputMode="tel" maxLength={20} autoComplete="tel" /></label>
          <label>Bạn là
            <select value={f.kind} onChange={set('kind')}><option value="student">Sinh viên</option><option value="teacher">Giáo viên</option></select>
          </label>
          <label>Email (không bắt buộc)<input type="email" value={f.email} onChange={set('email')} maxLength={120} autoComplete="email" /></label>
          <label>Trình độ tiếng Trung<input value={f.level} onChange={set('level')} required maxLength={120} placeholder="VD: HSK 5, HSKK trung cấp" /></label>
          <label>Trường / chuyên ngành<input value={f.school} onChange={set('school')} maxLength={150} /></label>
          <label className="tt-wide">Kinh nghiệm dạy<input value={f.experience} onChange={set('experience')} maxLength={150} placeholder="VD: 2 năm dạy kèm trẻ em. Chưa có thì ghi chưa có" /></label>
          <fieldset className="tt-wide"><legend>Có thể dạy</legend>
            {SUBJECTS.map((s) => <label key={s} className="tt-check"><input type="checkbox" checked={f.subjects.includes(s)} onChange={toggle('subjects', s)} />{s}</label>)}
          </fieldset>
          <fieldset className="tt-wide"><legend>Hình thức dạy</legend>
            {Object.entries(MODE_LABEL).map(([k, l]) => <label key={k} className="tt-check"><input type="checkbox" checked={f.modes.includes(k)} onChange={toggle('modes', k)} />{l}</label>)}
          </fieldset>
          {f.modes.includes('hanoi') && <label className="tt-wide">Khu vực dạy được<input value={f.area} onChange={set('area')} maxLength={150} /></label>}
          <label className="tt-wide">Giới thiệu ngắn<textarea rows={3} value={f.bio} onChange={set('bio')} maxLength={800} /></label>
          <label className="tt-wide">Ảnh chân dung (không bắt buộc)<input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setPhoto(e.target.files[0] || null)} /></label>
          <label className="tt-check tt-wide"><input type="checkbox" checked={f.consent} onChange={(e) => setF((x) => ({ ...x, consent: e.target.checked }))} required />
            <span>Tôi đồng ý để HSK 360 lưu hồ sơ và hiện trên web sau khi duyệt. Số điện thoại và email không hiện công khai.</span></label>
          {state.error && <p className="form-error tt-wide" role="alert">{state.error}</p>}
          <button type="submit" className="hs-btn hs-btn-red tt-wide" disabled={state.busy}>{state.busy ? 'Đang gửi…' : 'Gửi hồ sơ'}</button>
        </form>
      )}
    </Modal>
  );
}

function TutorCard({ t, onChoose }) {
  return (
    <article className="tt-tutor">
      <div className="tt-tutor-top">
        {t.photoUrl
          ? <img src={assetUrl(t.photoUrl)} alt={`Gia sư ${t.name}`} loading="lazy" />
          : <span className="tt-avatar" aria-hidden="true"><UserRound size={34} /></span>}
        <div>
          <h3>{t.name}</h3>
          <span className="tt-tag">{KIND_LABEL[t.kind]}</span>
        </div>
      </div>
      <ul>
        {t.level && <li><BadgeCheck size={16} />{t.level}</li>}
        {t.school && <li><GraduationCap size={16} />{t.school}</li>}
        {t.experience && <li><BriefcaseBusiness size={16} />{t.experience}</li>}
        {t.modes.length > 0 && <li><MapPin size={16} />{t.modes.map((m) => MODE_LABEL[m]).join(', ')}{t.area && t.modes.includes('hanoi') ? ` (${t.area})` : ''}</li>}
      </ul>
      {t.subjects && <p className="tt-tutor-sub">Dạy: {t.subjects}</p>}
      {t.bio && <p className="tt-tutor-bio">{t.bio}</p>}
      <button type="button" className="hs-btn hs-btn-ghost" onClick={() => onChoose(t)}>Chọn gia sư này</button>
    </article>
  );
}

/** Trang "Gia sư tiếng Trung" (/gia-su-tieng-trung). Nội dung sửa ở Quản trị > Gia sư tiếng Trung. */
export default function Tutoring() {
  const { content: site } = usePublicSite();
  const { content, tutors } = useTutoring();
  const { hash } = useLocation();
  const [params, setParams] = useSearchParams();
  const [picked, setPicked] = useState({});
  const [filter, setFilter] = useState('all');
  const form = params.get('dang-ky');
  const ready = !!content;

  // Vào từ link có #hoc-phi (bài viết): nội dung tải xong mới cuộn được.
  useEffect(() => { if (ready && hash) document.getElementById(hash.slice(1))?.scrollIntoView(); }, [ready, hash]);

  if (!content) return <div className="page-loading" aria-busy="true">Đang tải…</div>;

  const { hero, promo, programs, pricing, roadmap, standards, faq } = content;
  const open = (which, info = {}) => { setPicked(info); setParams({ 'dang-ky': which }, { replace: true, preventScrollReset: true }); };
  const close = () => { setPicked({}); setParams({}, { replace: true, preventScrollReset: true }); };
  const hotline = site?.contact?.hotline || ADMIN_ZALO;
  const digits = hotline.replace(/\D/g, '').replace(/^84(?=\d{9}$)/, '0');
  const zalo = site?.contact?.zalo || `https://zalo.me/${digits}`;
  const subjects = pricing.rows.map((r) => r.label).filter(Boolean);
  const shown = tutors.filter((t) => filter === 'all' || t.kind === filter || t.modes.includes(filter));
  const price = (v) => v || <a href={zalo} target="_blank" rel="noopener noreferrer">Liên hệ</a>;

  return (
    <div className="tt">
      <section className="tt-hero">
        <div className="site-wrap tt-hero-in">
          <div>
            <h1>{hero.title} <em>{hero.highlight}</em></h1>
            <p>{hero.desc}</p>
            <ul className="tt-chips">
              <li><MapPin size={16} />Tại nhà ở Hà Nội</li>
              <li><Video size={16} />Online mọi nơi</li>
            </ul>
          </div>
          <div className="tt-doors">
            <div className="tt-door">
              <small>Dành cho phụ huynh, học viên</small>
              <h2>Tìm gia sư</h2>
              <a href={telHref(hotline)}><Phone size={16} />{hotline}</a>
              <button type="button" className="hs-btn hs-btn-red" onClick={() => open('tim')}><Search size={17} />Đăng ký học</button>
            </div>
            <div className="tt-door tt-door-gold">
              <small>Dành cho giáo viên, sinh viên</small>
              <h2>Làm gia sư</h2>
              <a href={zalo} target="_blank" rel="noopener noreferrer"><MessageCircle size={16} />Nhắn Zalo</a>
              <button type="button" className="hs-btn hs-btn-dark" onClick={() => open('lam')}><UserRound size={17} />Đăng ký dạy</button>
            </div>
          </div>
        </div>
      </section>

      {promo.enabled === 'yes' && promo.title && (
        <section className="site-wrap tt-promo-wrap">
          <div className="tt-promo">
            <Gift size={34} aria-hidden="true" />
            <div>
              <h2>{promo.title}</h2>
              {promo.items.length > 0 && <ul>{promo.items.map((x) => <li key={x}><Check size={16} />{x}</li>)}</ul>}
              {promo.deadline && <p>{promo.deadline}</p>}
            </div>
            <button type="button" className="hs-btn hs-btn-red" onClick={() => open('tim')}>{promo.buttonLabel || 'Nhận ưu đãi'}</button>
          </div>
        </section>
      )}

      {programs.length > 0 && (
        <section className="site-wrap tt-sec">
          <h2 className="hs-title">Chọn lớp theo mục tiêu của bạn</h2>
          <div className="tt-programs">
            {programs.map((p, i) => {
              const Icon = PROGRAM_ICONS[i % PROGRAM_ICONS.length];
              return (
                <article key={p.title} className="tt-program">
                  <span className="tt-program-icon"><Icon size={26} /></span>
                  <h3>{p.title}</h3>
                  <p>{p.desc}</p>
                  <ul>{p.items.map((x) => <li key={x}><CircleCheck size={17} />{x}</li>)}</ul>
                  <button type="button" className="hs-btn hs-btn-red" onClick={() => open('tim', { subject: p.title })}>{p.buttonLabel || 'Đăng ký'}</button>
                </article>
              );
            })}
          </div>
          <p className="tt-after">Muốn xem thử bài học trước? <Link to="/courses">Học thử miễn phí các khoá online</Link></p>
        </section>
      )}

      {pricing.rows.length > 0 && (
        <section className="site-wrap tt-sec" id="hoc-phi">
          <h2 className="hs-title">{pricing.title}</h2>
          <table className="tt-price">
            <thead><tr><th scope="col">Lớp học</th><th scope="col">Sinh viên</th><th scope="col">Giáo viên</th></tr></thead>
            <tbody>{pricing.rows.map((r, i) => <tr key={i}><th scope="row">{r.label}</th><td>{price(r.student)}</td><td>{price(r.teacher)}</td></tr>)}</tbody>
          </table>
          <p className="tt-price-note">{pricing.unit && <b>Đơn vị: {pricing.unit}. </b>}{pricing.note}</p>
        </section>
      )}

      {roadmap.steps.length > 0 && (
        <section className="tt-band">
          <div className="site-wrap tt-sec">
            <h2 className="hs-title">{roadmap.title}</h2>
            {roadmap.note && <p className="tt-lead">{roadmap.note}</p>}
            <ol className="tt-road" style={{ '--n': roadmap.steps.length }}>
              {roadmap.steps.map((s, i) => (
                <li key={s.level + i} style={{ '--i': i }}>
                  <b>{s.level}</b><strong>{s.name}</strong><p>{s.desc}</p>
                  {s.sessions && <span>{s.sessions}</span>}
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {tutors.length > 0 && (
        <section className="site-wrap tt-sec" id="gia-su">
          <h2 className="hs-title">Gia sư đang nhận lớp</h2>
          <div className="hs-pills tt-pills">
            {[['all', 'Tất cả'], ['student', 'Sinh viên'], ['teacher', 'Giáo viên'], ['hanoi', 'Dạy tại Hà Nội'], ['online', 'Dạy online']].map(([k, l]) => (
              <button key={k} type="button" className={filter === k ? 'is-on' : ''} aria-pressed={filter === k} onClick={() => setFilter(k)}>{l}</button>
            ))}
          </div>
          <div className="tt-tutors">{shown.map((t) => <TutorCard key={t.id} t={t} onChoose={(tutor) => open('tim', { tutor })} />)}</div>
          {!shown.length && <p className="tt-lead">Chưa có gia sư ở mục này. Bạn cứ gửi đăng ký, trung tâm sẽ tìm giúp.</p>}
        </section>
      )}

      <section className="site-wrap tt-sec tt-two">
        {standards.items.length > 0 && (
          <div className="tt-panel">
            <h2>{standards.title}</h2>
            <ul className="hs-check">{standards.items.map((x) => <li key={x}><CircleCheck size={22} /><span>{x}</span></li>)}</ul>
          </div>
        )}
        <div className="tt-panel tt-panel-red">
          <h2>Học với gia sư, luyện đề ngay trên web</h2>
          <ul>
            <li><MonitorPlay size={20} />Phòng thi ảo chia theo từng cấp HSK và HSKK</li>
            <li><Headphones size={20} />Có đồng hồ và phần nghe để làm quen với phòng thi</li>
            <li><Mic size={20} />Phần nói HSKK ghi âm và nghe lại được</li>
          </ul>
          <Link to="/phong-thi" className="hs-btn hs-btn-ghost">Vào phòng thi ảo</Link>
        </div>
      </section>

      <section className="site-wrap tt-sec">
        <h2 className="hs-title">Đăng ký tìm gia sư gồm 3 bước</h2>
        <ol className="tt-steps">
          <li><b>1</b><h3>Gửi đăng ký</h3><p>Điền mục tiêu, hình thức học, khu vực và lịch rảnh.</p></li>
          <li><b>2</b><h3>Trung tâm liên hệ</h3><p>Trao đổi trình độ, gửi thông tin gia sư phù hợp và thống nhất học phí.</p></li>
          <li><b>3</b><h3>Bắt đầu học</h3><p>Gia sư đến nhà hoặc dạy online theo lịch đã hẹn.</p></li>
        </ol>
        <div className="hs-center"><button type="button" className="hs-btn hs-btn-red" onClick={() => open('tim')}>Đăng ký tìm gia sư</button></div>
      </section>

      {faq.length > 0 && (
        <section className="site-wrap tt-sec tt-faq">
          <h2 className="hs-title">Câu hỏi thường gặp</h2>
          <div className="hs-faq-list">
            {faq.map((x, i) => (
              <details key={i} className="hs-faq-item" open={i === 0}>
                <summary><span className="hs-faq-num">{i + 1}</span><span>{x.q}</span><ChevronDown size={20} className="hs-faq-arrow" /></summary>
                <p>{x.a}</p>
              </details>
            ))}
          </div>
          <p className="tt-after">Đọc thêm: <Link to="/bai-viet/gia-su-tieng-trung-tai-ha-noi">Gia sư tiếng Trung tại Hà Nội</Link> và <Link to="/bai-viet/gia-su-tieng-trung-online">Gia sư tiếng Trung online</Link></p>
        </section>
      )}

      {form === 'tim' && <FindForm subjects={subjects} initial={picked} onClose={close} />}
      {form === 'lam' && <ApplyForm onClose={close} />}
    </div>
  );
}
