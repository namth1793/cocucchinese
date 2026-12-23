import { useEffect, useState } from 'react';
import { ExternalLink, ImagePlus, Phone, Plus, Trash2 } from 'lucide-react';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import SlotPicker from '../../components/tutoring/SlotPicker';
import { formatVnd } from '../../constants/enrollment';
import { KIND_LABEL, MODE_LABEL, formatWhen, shrinkPhoto } from '../../constants/tutoring';
import { assetUrl } from '../../utils/assetUrl';
import { telHref } from '../../utils/publicSite';
import { Field, ListEditor, Section } from './AdminHomepage';

const REQUEST_STATUS = { new: 'Mới', contacted: 'Đã liên hệ', matched: 'Đã ghép lớp', closed: 'Đã đóng' };
const TUTOR_STATUS = { pending: 'Chờ duyệt', approved: 'Đang hiện', hidden: 'Đang ẩn' };
const WANT = { any: 'Để trung tâm tư vấn', ...KIND_LABEL };
const TAB_STYLE = { position: 'static', padding: '0 0 10px', background: 'none', border: 0 };
const errorText = (e) => e.response?.data?.error || e.message || 'Có lỗi, vui lòng thử lại.';
const zaloHref = (phone) => `https://zalo.me/${phone.replace(/\D/g, '').replace(/^84(?=\d{9}$)/, '0')}`;

function Contact({ phone }) {
  return (
    <span className="att-contact">
      <a href={telHref(phone)}><Phone size={13} /> {phone}</a>
      <a href={zaloHref(phone)} target="_blank" rel="noopener noreferrer">Zalo</a>
    </span>
  );
}

function Tabs({ value, onChange, items }) {
  return (
    <div className="admin-tabs" style={TAB_STYLE}>
      {items.map(([k, l]) => <button key={k} type="button" className={`tab-btn ${value === k ? 'active' : ''}`} onClick={() => onChange(k)}>{l}</button>)}
    </div>
  );
}

/** Ghi chú nội bộ: tự lưu khi bấm ra ngoài ô. */
function Note({ value, onSave }) {
  const [text, setText] = useState(value || '');
  return (
    <label className="att-note">Ghi chú nội bộ
      <textarea rows={2} maxLength={1000} value={text} onChange={(e) => setText(e.target.value)} onBlur={() => text !== (value || '') && onSave(text)} />
    </label>
  );
}

const STAGE = {
  awaiting_payment: 'Chờ khách chuyển tiền', awaiting_tutor: 'Chờ gia sư nhận lớp', confirmed: 'Đã chốt, chờ học thử',
  trial_done: 'Đã học thử, chờ khách quyết định', studying: 'Đang học', expired: 'Quá hạn thanh toán', cancelled: 'Đã đóng'
};

/** Trạng thái tự động chốt đơn + nút bật tắt. */
function AutoBar({ auto, canEdit, onToggle }) {
  const missing = [!auto.sepay && 'mã SePay', !auto.mail && 'gửi email (Brevo)'].filter(Boolean);
  return (
    <div className="att-auto">
      <b>Tự động chốt đơn: {auto.on ? 'đang chạy' : 'chưa chạy'}</b>
      {missing.length > 0 && <span className="is-missing">Còn thiếu {missing.join(' và ')}. Trong lúc này khách vẫn gửi đơn để bạn ghép tay.</span>}
      {canEdit && <button type="button" className="btn-secondary" onClick={() => onToggle(!auto.enabled)}>{auto.enabled ? 'Tắt' : 'Bật lại'}</button>}
    </div>
  );
}

/** Phần dưới của đơn tự động: web tự làm, trung tâm chỉ can thiệp khi cần. */
function AutoPanel({ x, tutors, canPay, onAction }) {
  const [pick, setPick] = useState('');
  const received = (x.payments || []).reduce((sum, p) => sum + p.amount, 0);
  const open = !['expired', 'cancelled'].includes(x.stage);
  const left = x.due ? x.due.amount - x.due.paid : 0;
  const act = (action, body = {}, ask = '') => () => { if (!ask || window.confirm(ask)) onAction(x, action, body); };
  return (
    <>
      {x.alert && <div className="att-alert" role="alert"><span>{x.alert}</span><button type="button" className="btn-secondary" onClick={act('resolve')}>Đã xử lý</button></div>}
      <details className="att-history">
        <summary>Lịch sử đơn {x.code}, đã nhận {formatVnd(received)}</summary>
        <ul>{(x.history || []).map((h, i) => <li key={i}>{new Date(h.at).toLocaleString('vi-VN')}: {h.text}</li>)}</ul>
        <a href={`/gia-su-tieng-trung/don/${x.token}`} target="_blank" rel="noreferrer">Mở trang đơn của khách</a>
      </details>
      <footer>
        {canPay && open && x.due && <button type="button" className="btn-secondary" onClick={act('paid', {}, `Xác nhận đã nhận đủ ${formatVnd(left)} của đơn ${x.code}?`)}>Đã nhận {formatVnd(left)}</button>}
        {['awaiting_tutor', 'confirmed', 'trial_done', 'studying'].includes(x.stage) && (
          <>
            <label>Ghép tay gia sư khác
              <select value={pick} onChange={(e) => setPick(e.target.value)}>
                <option value="">Chọn gia sư</option>
                {tutors.filter((t) => t.status === 'approved' && t.id !== x.tutorId).map((t) => <option key={t.id} value={t.id}>{t.name} ({KIND_LABEL[t.kind]}, {t.phone})</option>)}
              </select>
            </label>
            <button type="button" className="btn-secondary" disabled={!pick} onClick={act('assign', { tutorId: pick }, 'Ghép lớp với gia sư này? Bạn nhớ gọi báo gia sư nhé.')}>Ghép</button>
          </>
        )}
        {open && <button type="button" className="btn-secondary" onClick={act('cancel', {}, `Đóng đơn ${x.code}?${received ? ` Khách đã trả ${formatVnd(received)}, bạn tự hoàn tiền nếu cần.` : ''}`)}>Đóng đơn</button>}
      </footer>
    </>
  );
}

function Requests({ items, tutors, canPay, onPatch, onAction, onRemove }) {
  const alerts = items.filter((x) => x.alert).length;
  const [filter, setFilter] = useState(alerts ? 'alert' : 'new');
  const count = (s) => items.filter((x) => x.status === s).length;
  const shown = items.filter((x) => filter === 'all' || (filter === 'alert' ? x.alert : x.status === filter));
  const nameOf = (id) => tutors.find((t) => t.id === id)?.name || 'gia sư đã xoá';
  return (
    <>
      <Tabs value={filter} onChange={setFilter} items={[...(alerts || filter === 'alert' ? [['alert', `Cần xử lý (${alerts})`]] : []), ...Object.entries(REQUEST_STATUS).map(([k, l]) => [k, `${l} (${count(k)})`]), ['all', `Tất cả (${items.length})`]]} />
      {!shown.length && <p className="empty-state">Không có đơn nào.</p>}
      <div className="att-list">
        {shown.map((x) => (
          <article key={x.id} className={`att-card ${x.alert ? 'has-alert' : ''}`}>
            <header>
              <div><h3>{x.name} {x.auto && <small>{STAGE[x.stage]}</small>}</h3><Contact phone={x.phone} /></div>
              <time dateTime={x.createdAt}>{new Date(x.createdAt).toLocaleString('vi-VN')}</time>
            </header>
            <dl>
              <div><dt>Muốn học</dt><dd>{x.subject || '—'}</dd></div>
              <div><dt>Trình độ</dt><dd>{x.level || '—'}</dd></div>
              <div><dt>Người học</dt><dd>{x.learner || '—'}</dd></div>
              <div><dt>Hình thức</dt><dd>{MODE_LABEL[x.mode]}{x.area && x.mode === 'hanoi' ? `: ${x.area}` : ''}</dd></div>
              <div><dt>Gia sư muốn</dt><dd>{x.wantedTutorId ? nameOf(x.wantedTutorId) : WANT[x.tutorKind]}</dd></div>
              {x.auto
                ? (
                  <>
                    <div><dt>Học thử</dt><dd>{formatWhen(x.trialAt)}</dd></div>
                    <div><dt>Học phí 1 buổi</dt><dd>{formatVnd(x.price)}</dd></div>
                    <div><dt>{x.offer ? 'Đang mời' : 'Gia sư nhận lớp'}</dt><dd>{x.offer ? nameOf(x.offer.tutorId) : x.tutorId ? nameOf(x.tutorId) : '—'}</dd></div>
                  </>
                )
                : <div><dt>Lịch rảnh</dt><dd>{x.schedule || '—'}</dd></div>}
            </dl>
            {x.message && <p className="att-msg">{x.message}</p>}
            <Note value={x.note} onSave={(note) => onPatch(x.id, { note })} />
            {x.auto ? <AutoPanel x={x} tutors={tutors} canPay={canPay} onAction={onAction} /> : (
              <footer>
                <label>Ghép với gia sư
                  <select value={x.tutorId || ''} onChange={(e) => onPatch(x.id, { tutorId: e.target.value, ...(e.target.value ? { status: 'matched' } : {}) })}>
                    <option value="">Chưa ghép</option>
                    {x.tutorId && !tutors.some((t) => t.id === x.tutorId) && <option value={x.tutorId}>Gia sư đã xoá</option>}
                    {tutors.filter((t) => t.status !== 'pending' || t.id === x.tutorId).map((t) => <option key={t.id} value={t.id}>{t.name} ({KIND_LABEL[t.kind]}, {t.phone})</option>)}
                  </select>
                </label>
                <label>Trạng thái
                  <select value={x.status} onChange={(e) => onPatch(x.id, { status: e.target.value })}>
                    {Object.entries(REQUEST_STATUS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
                  </select>
                </label>
                <button type="button" className="btn-danger" onClick={() => onRemove(x)}><Trash2 size={14} /> Xoá</button>
              </footer>
            )}
          </article>
        ))}
      </div>
    </>
  );
}

/** 1 lớp trong mục "Lớp đang cần gia sư": các ô là đúng những gì khách xem web thấy. */
function OpenClass({ x, onSave }) {
  const [f, setF] = useState(x.klass);
  const set = (k) => (v) => setF((o) => ({ ...o, [k]: v }));
  const hidden = !!x.listing?.hidden;
  const { subject, area, schedule, level } = f;
  const dirty = ['subject', 'area', 'schedule', 'level'].some((k) => f[k] !== x.klass[k]);
  return (
    <article className="att-card">
      <header>
        <div><h3>Lớp {x.klass.code} <small>{x.name}, {x.phone} (chỉ bạn thấy)</small></h3></div>
        <span className={`att-status is-${hidden ? 'hidden' : 'approved'}`}>{hidden ? 'Đang ẩn' : 'Đang hiện'}</span>
      </header>
      <p className="att-raw">Khách ghi: {[x.mode === 'hanoi' ? x.area : 'Online', x.schedule, x.learner, x.message].filter(Boolean).join(' | ')}</p>
      <div className="hpa-grid">
        <Field label="Lớp" value={subject} onChange={set('subject')} />
        <Field label="Địa chỉ" hint="Chỉ ghi phường, quận" value={area} onChange={set('area')} />
        <Field label="Thời gian" placeholder="VD: Tối T2, T4 lúc 19h" value={schedule} onChange={set('schedule')} />
        <Field label="Trình độ" value={level} onChange={set('level')} />
      </div>
      <footer>
        <button type="button" className="btn-primary" disabled={!dirty} onClick={() => onSave(x.id, { listing: { subject, area, schedule, level } })}>Lưu</button>
        <button type="button" className="btn-secondary" onClick={() => onSave(x.id, { listing: { hidden: !hidden } })}>{hidden ? 'Hiện lên web' : 'Ẩn khỏi web'}</button>
      </footer>
    </article>
  );
}

function OpenClassList({ items, onSave }) {
  return (
    <>
      <p className="page-sub">Đơn chưa có gia sư tự hiện ở đây và trên trang Gia sư. Ghép gia sư hoặc đóng đơn thì lớp tự mất. Xoá trống một ô rồi lưu thì web tự điền lại.</p>
      {!items.length && <p className="empty-state">Không có lớp nào cần giao.</p>}
      <div className="att-list">{items.map((x) => <OpenClass key={`${x.id}${JSON.stringify(x.klass)}`} x={x} onSave={onSave} />)}</div>
    </>
  );
}

const BLANK = { name: '', phone: '', email: '', kind: 'student', level: '', school: '', experience: '', subjects: '', modes: ['online'], area: '', availability: [], price: '', bio: '', status: 'approved' };

function TutorForm({ tutor, onSaved, onCancel }) {
  const [f, setF] = useState(tutor || BLANK);
  const [photo, setPhoto] = useState(null);
  const [state, setState] = useState({ busy: false, error: '' });
  const set = (k) => (v) => setF((x) => ({ ...x, [k]: v }));
  const toggle = (m) => () => setF((x) => ({ ...x, modes: x.modes.includes(m) ? x.modes.filter((y) => y !== m) : [...x.modes, m] }));
  const submit = async (e) => {
    e.preventDefault();
    setState({ busy: true, error: '' });
    try {
      // Thu nhỏ ảnh trước: ảnh hỏng thì báo ngay, chưa tạo hồ sơ dở dang.
      const blob = photo ? await shrinkPhoto(photo) : null;
      const { data } = f.id ? await api.patch(`/tutoring/tutors/${f.id}`, f) : await api.post('/tutoring/tutors', f);
      setF(data);
      let result = data;
      if (blob) {
        const body = new FormData();
        body.append('file', blob, 'anh.jpg');
        result = (await api.post(`/tutoring/tutors/${data.id}/photo`, body)).data;
      }
      onSaved(result);
    } catch (err) {
      setState({ busy: false, error: errorText(err) });
    }
  };
  return (
    <form className="admin-form" onSubmit={submit}>
      <h3 style={{ margin: 0 }}>{f.id ? `Sửa hồ sơ: ${f.name}` : 'Thêm gia sư'}</h3>
      <div className="hpa-grid">
        <Field label="Họ và tên" value={f.name} onChange={set('name')} />
        <Field label="Số điện thoại / Zalo" hint="Chỉ quản trị xem được" value={f.phone} onChange={set('phone')} />
        <Field label="Là" value={f.kind} onChange={set('kind')} options={Object.entries(KIND_LABEL).map(([value, label]) => ({ value, label }))} />
        <Field label="Email" hint="Chỉ quản trị xem được" value={f.email} onChange={set('email')} />
        <Field label="Trình độ tiếng Trung" value={f.level} onChange={set('level')} />
        <Field label="Trường / chuyên ngành" value={f.school} onChange={set('school')} />
        <Field label="Kinh nghiệm dạy" value={f.experience} onChange={set('experience')} />
        <Field label="Có thể dạy" placeholder="VD: Trẻ em, Giao tiếp" value={f.subjects} onChange={set('subjects')} />
        <Field label="Khu vực ở Hà Nội" value={f.area} onChange={set('area')} />
        <Field label="Học phí 1 buổi (đồng)" type="number" hint="Để trống thì lấy mức thấp nhất trong bảng học phí. Giá luôn nằm trong khung của bảng" value={f.price} onChange={set('price')} />
        <Field label="Trạng thái" value={f.status} onChange={set('status')} options={Object.entries(TUTOR_STATUS).map(([value, label]) => ({ value, label }))} />
      </div>
      <div className="att-modes">Hình thức dạy: {Object.entries(MODE_LABEL).map(([k, l]) => <label key={k}><input type="checkbox" checked={f.modes.includes(k)} onChange={toggle(k)} /> {l}</label>)}</div>
      <div className="form-field"><label>Lịch rảnh trong tuần</label><SlotPicker value={f.availability || []} onChange={set('availability')} /></div>
      <Field label="Giới thiệu" textarea value={f.bio} onChange={set('bio')} />
      <label className="btn-secondary hpa-upload" style={{ justifySelf: 'start' }}><ImagePlus size={15} /> {photo ? photo.name : f.photoUrl ? 'Đổi ảnh' : 'Chọn ảnh'}
        <input type="file" hidden accept="image/jpeg,image/png,image/webp" onChange={(e) => setPhoto(e.target.files[0] || null)} />
      </label>
      {state.error && <div className="form-error" role="alert">{state.error}</div>}
      <div className="att-actions">
        <button type="submit" className="btn-primary" disabled={state.busy}>{state.busy ? 'Đang lưu…' : 'Lưu hồ sơ'}</button>
        <button type="button" className="btn-secondary" onClick={onCancel}>Huỷ</button>
      </div>
    </form>
  );
}

/** Đưa link nhận lớp cho gia sư khi họ mất mail. */
function PortalLink({ id }) {
  const [text, setText] = useState('');
  const copy = async () => {
    try {
      const { data } = await api.post(`/tutoring/tutors/${id}/portal-link`);
      try { await navigator.clipboard.writeText(data.url); setText('Đã chép link'); } catch (e) { setText(data.url); }
    } catch (e) { setText(errorText(e)); }
  };
  return <><button type="button" className="btn-secondary" onClick={copy}>Chép link nhận lớp</button>{text && <small style={{ overflowWrap: 'anywhere' }}>{text}</small>}</>;
}

function Tutors({ items, canEdit, onPatch, onSaved, onRemove }) {
  const [filter, setFilter] = useState(items.some((t) => t.status === 'pending') ? 'pending' : 'all');
  const [editing, setEditing] = useState(null);
  const count = (s) => items.filter((x) => x.status === s).length;
  const shown = items.filter((x) => filter === 'all' || x.status === filter);
  if (editing) return <TutorForm tutor={editing.id ? editing : null} onCancel={() => setEditing(null)} onSaved={(t) => { onSaved(t); setEditing(null); }} />;
  return (
    <>
      <Tabs value={filter} onChange={setFilter} items={[...Object.entries(TUTOR_STATUS).map(([k, l]) => [k, `${l} (${count(k)})`]), ['all', `Tất cả (${items.length})`]]} />
      {canEdit
        ? <button type="button" className="btn-primary" style={{ marginBottom: 14 }} onClick={() => setEditing({})}><Plus size={15} /> Thêm gia sư</button>
        : <p className="page-sub">Duyệt và sửa hồ sơ gia sư do quản trị chính thực hiện.</p>}
      {!shown.length && <p className="empty-state">Không có hồ sơ nào.</p>}
      <div className="att-list">
        {shown.map((t) => (
          <article key={t.id} className="att-card">
            <header>
              {t.photoUrl && <img src={assetUrl(t.photoUrl)} alt="" />}
              <div><h3>{t.name} <small>{KIND_LABEL[t.kind]}</small></h3><Contact phone={t.phone} />{t.email && <a href={`mailto:${t.email}`}>{t.email}</a>}</div>
              <span className={`att-status is-${t.status}`}>{TUTOR_STATUS[t.status]}</span>
            </header>
            <dl>
              <div><dt>Trình độ</dt><dd>{t.level || '—'}</dd></div>
              <div><dt>Trường</dt><dd>{t.school || '—'}</dd></div>
              <div><dt>Kinh nghiệm</dt><dd>{t.experience || '—'}</dd></div>
              <div><dt>Có thể dạy</dt><dd>{t.subjects || '—'}</dd></div>
              <div><dt>Hình thức</dt><dd>{t.modes.map((m) => MODE_LABEL[m]).join(', ') || '—'}{t.area ? ` (${t.area})` : ''}</dd></div>
            </dl>
            {t.bio && <p className="att-msg">{t.bio}</p>}
            {t.status === 'approved' && !t.email && <p className="att-alert">Thiếu email nên web chưa tự gửi lớp cho gia sư này được.</p>}
            {t.paused && <p className="att-alert">Gia sư đang tạm nghỉ nhận lớp mới.</p>}
            {canEdit && (
              <>
                <Note value={t.note} onSave={(note) => onPatch(t.id, { note })} />
                <footer>
                  {t.status === 'approved'
                    ? <button type="button" className="btn-secondary" onClick={() => onPatch(t.id, { status: 'hidden' })}>Ẩn khỏi web</button>
                    : <button type="button" className="btn-primary" onClick={() => onPatch(t.id, { status: 'approved' })}>{t.status === 'pending' ? 'Duyệt và hiện lên web' : 'Hiện lại'}</button>}
                  <button type="button" className="btn-secondary" onClick={() => setEditing(t)}>Sửa</button>
                  {t.status === 'approved' && <PortalLink id={t.id} />}
                  <button type="button" className="btn-danger" onClick={() => onRemove(t)}><Trash2 size={14} /> Xoá</button>
                </footer>
              </>
            )}
          </article>
        ))}
      </div>
    </>
  );
}

// Danh sách gạch đầu dòng sửa trong 1 ô, mỗi dòng 1 ý.
const lines = (list) => (list || []).join('\n');
const unlines = (text) => text.split('\n').map((s) => s.trim()).filter(Boolean);
const toForm = (c) => ({
  ...c,
  hero: { ...c.hero, perks: lines(c.hero.perks) },
  promo: { ...c.promo, items: lines(c.promo.items) },
  programs: c.programs.map((p) => ({ ...p, items: lines(p.items) })),
  standards: { ...c.standards, items: lines(c.standards.items) }
});
const fromForm = (f) => ({
  ...f,
  hero: { ...f.hero, perks: unlines(f.hero.perks) },
  promo: { ...f.promo, items: unlines(f.promo.items) },
  programs: f.programs.map((p) => ({ ...p, items: unlines(p.items) })),
  standards: { ...f.standards, items: unlines(f.standards.items) }
});

function Content({ initial, onSaved }) {
  const [f, setF] = useState(() => toForm(initial));
  const [state, setState] = useState({ busy: false, error: '', msg: '' });
  const put = (part, key) => (v) => { setF((x) => ({ ...x, [part]: { ...x[part], [key]: v } })); setState((s) => ({ ...s, msg: '' })); };
  const putList = (part) => (v) => { setF((x) => ({ ...x, [part]: v })); setState((s) => ({ ...s, msg: '' })); };
  const dirty = JSON.stringify(f) !== JSON.stringify(toForm(initial));
  useEffect(() => {
    if (!dirty) return undefined;
    const warn = (e) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);
  const save = async () => {
    setState({ busy: true, error: '', msg: '' });
    try {
      const { data } = await api.put('/tutoring/content', fromForm(f));
      onSaved(data);
      setF(toForm(data));
      setState({ busy: false, error: '', msg: 'Đã lưu, trang Gia sư đã cập nhật.' });
    } catch (err) {
      setState({ busy: false, error: errorText(err), msg: '' });
    }
  };
  return (
    <div>
      <Section title="Bảng học phí" desc="Ô để trống sẽ hiện chữ Liên hệ và dẫn tới Zalo" open>
        <ListEditor
          items={f.pricing.rows} onChange={put('pricing', 'rows')} max={20} addLabel="Thêm dòng" itemTitle={(r) => r.label}
          blank={{ label: '', student: '', teacher: '' }}
          fields={[{ key: 'label', label: 'Lớp học' }, { key: 'student', label: 'Giá sinh viên dạy', placeholder: 'VD: 150.000 – 200.000' }, { key: 'teacher', label: 'Giá giáo viên dạy', placeholder: 'VD: 250.000 – 350.000' }]}
        />
        <div className="hpa-grid" style={{ marginTop: 14 }}>
          <Field label="Tiêu đề" value={f.pricing.title} onChange={put('pricing', 'title')} />
          <Field label="Đơn vị" value={f.pricing.unit} onChange={put('pricing', 'unit')} />
        </div>
        <Field label="Ghi chú dưới bảng" textarea value={f.pricing.note} onChange={put('pricing', 'note')} />
      </Section>
      <Section title="Ưu đãi" desc="Đang tắt thì khách không thấy. Chỉ ghi ưu đãi trung tâm thật sự áp dụng">
        <div className="hpa-grid">
          <Field label="Hiện ưu đãi" value={f.promo.enabled} onChange={put('promo', 'enabled')} options={[{ value: 'no', label: 'Tắt' }, { value: 'yes', label: 'Bật' }]} />
          <Field label="Tiêu đề" hint="Để trống thì ưu đãi không hiện" value={f.promo.title} onChange={put('promo', 'title')} />
          <Field label="Thời hạn / số suất" value={f.promo.deadline} onChange={put('promo', 'deadline')} />
          <Field label="Chữ trên nút" value={f.promo.buttonLabel} onChange={put('promo', 'buttonLabel')} />
        </div>
        <Field label="Nội dung ưu đãi (mỗi dòng 1 ý)" textarea value={f.promo.items} onChange={put('promo', 'items')} />
      </Section>
      <Section title="Lộ trình HSK" desc="Điền số buổi của trung tâm, để trống thì không hiện">
        <Field label="Tiêu đề" value={f.roadmap.title} onChange={put('roadmap', 'title')} />
        <Field label="Câu mô tả" textarea value={f.roadmap.note} onChange={put('roadmap', 'note')} />
        <ListEditor
          items={f.roadmap.steps} onChange={put('roadmap', 'steps')} max={9} addLabel="Thêm cấp" itemTitle={(s) => s.level}
          blank={{ level: '', name: '', desc: '', sessions: '' }}
          fields={[{ key: 'level', label: 'Cấp' }, { key: 'name', label: 'Tên' }, { key: 'sessions', label: 'Số buổi', placeholder: 'VD: 40 buổi' }, { key: 'desc', label: 'Học được gì', textarea: true }]}
        />
      </Section>
      <Section title="Các nhóm lớp" desc="HSK, giao tiếp, trẻ em">
        <ListEditor
          items={f.programs} onChange={putList('programs')} max={6} addLabel="Thêm nhóm lớp" itemTitle={(p) => p.title}
          blank={{ title: '', desc: '', items: '', buttonLabel: 'Đăng ký' }}
          fields={[{ key: 'title', label: 'Tên lớp' }, { key: 'buttonLabel', label: 'Chữ trên nút' }, { key: 'desc', label: 'Mô tả', textarea: true }, { key: 'items', label: 'Điểm chính (mỗi dòng 1 ý)', textarea: true }]}
        />
      </Section>
      <Section title="Tiêu chuẩn gia sư" desc="Chỉ ghi điều trung tâm làm được">
        <Field label="Tiêu đề" value={f.standards.title} onChange={put('standards', 'title')} />
        <Field label="Các tiêu chuẩn (mỗi dòng 1 ý)" textarea value={f.standards.items} onChange={put('standards', 'items')} />
      </Section>
      <Section title="Các bước đăng ký, học thử">
        <Field label="Tiêu đề" value={f.steps.title} onChange={put('steps', 'title')} />
        <ListEditor
          items={f.steps.items} onChange={put('steps', 'items')} max={5} addLabel="Thêm bước" itemTitle={(x) => x.title} blank={{ title: '', desc: '' }}
          fields={[{ key: 'title', label: 'Tên bước' }, { key: 'desc', label: 'Mô tả', textarea: true }]}
        />
      </Section>
      <Section title="Câu hỏi thường gặp">
        <ListEditor
          items={f.faq} onChange={putList('faq')} max={12} addLabel="Thêm câu hỏi" itemTitle={(x) => x.q} blank={{ q: '', a: '' }}
          fields={[{ key: 'q', label: 'Câu hỏi' }, { key: 'a', label: 'Trả lời', textarea: true }]}
        />
      </Section>
      <Section title="Banner đầu trang">
        <div className="hpa-grid">
          <Field label="Tiêu đề" value={f.hero.title} onChange={put('hero', 'title')} />
          <Field label="Dòng màu vàng" value={f.hero.highlight} onChange={put('hero', 'highlight')} />
        </div>
        <Field label="Mô tả" textarea value={f.hero.desc} onChange={put('hero', 'desc')} />
        <Field label="Điểm nổi bật (mỗi dòng 1 ý, tối đa 4)" textarea value={f.hero.perks} onChange={put('hero', 'perks')} />
      </Section>
      <div className="att-save">
        <button type="button" className="btn-primary" onClick={save} disabled={state.busy || !dirty}>{state.busy ? 'Đang lưu…' : 'Lưu thay đổi'}</button>
        {state.msg && <span role="status">{state.msg}</span>}
        {state.error && <span className="form-error" role="alert">{state.error}</span>}
        {dirty && !state.error && <span>Có thay đổi chưa lưu.</span>}
      </div>
    </div>
  );
}

/** Quản trị mục Gia sư tiếng Trung: đơn tìm gia sư, hồ sơ gia sư, học phí & nội dung trang. */
export default function AdminTutoring() {
  const { user } = useAuth();
  const canEdit = user.role === 'admin';
  const [tab, setTab] = useState('requests');
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api.get('/tutoring/requests'), api.get('/tutoring/tutors'), api.get('/tutoring'), api.get('/tutoring/auto').catch(() => ({ data: null }))])
      .then(([r, t, c, a]) => setData({ requests: r.data, tutors: t.data, content: c.data.content, auto: a.data }))
      .catch((e) => setError(errorText(e)));
  }, []);

  if (!data) return error ? <p className="form-error" role="alert">{error}</p> : <p className="empty-state">Đang tải...</p>;

  const run = async (fn) => { setError(''); try { await fn(); } catch (e) { setError(errorText(e)); } };
  const replace = (key, item) => setData((d) => ({ ...d, [key]: d[key].some((x) => x.id === item.id) ? d[key].map((x) => (x.id === item.id ? item : x)) : [item, ...d[key]] }));
  const patch = (key, path) => (id, body) => run(async () => replace(key, (await api.patch(`/tutoring/${path}/${id}`, body)).data));
  const remove = (key, path, what) => (item) => {
    if (!window.confirm(`Xoá ${what} của ${item.name}? Không khôi phục lại được.`)) return;
    run(async () => { await api.delete(`/tutoring/${path}/${item.id}`); setData((d) => ({ ...d, [key]: d[key].filter((x) => x.id !== item.id) })); });
  };
  const act = (x, action, body) => run(async () => replace('requests', (await api.post(`/tutoring/requests/${x.id}/${action === 'paid' ? 'paid' : 'action'}`, { action, ...body })).data));
  const toggleAuto = (enabled) => run(async () => { const auto = (await api.put('/tutoring/auto', { enabled })).data; setData((d) => ({ ...d, auto })); });
  const openClasses = data.requests.filter((x) => x.klass);
  const fresh = data.requests.filter((x) => x.status === 'new').length;
  const pending = data.tutors.filter((x) => x.status === 'pending').length;

  return (
    <div>
      <h2 style={{ marginTop: 0 }}>Gia sư tiếng Trung</h2>
      <p className="page-sub">Xem đơn đăng ký, ghép lớp với gia sư{canEdit ? ', duyệt hồ sơ và sửa học phí' : ''}.</p>
      <a href="/gia-su-tieng-trung" target="_blank" rel="noreferrer" className="hpa-preview-link"><ExternalLink size={15} /> Xem trang Gia sư</a>
      {data.auto && <AutoBar auto={data.auto} canEdit={canEdit} onToggle={toggleAuto} />}
      <Tabs value={tab} onChange={setTab} items={[['requests', `Đơn tìm gia sư (${fresh} mới)`], ['classes', `Lớp cần giao (${openClasses.length})`], ['tutors', `Gia sư (${pending} chờ duyệt)`], ...(canEdit ? [['content', 'Học phí & nội dung']] : [])]} />
      {error && <p className="form-error" role="alert">{error}</p>}
      {tab === 'requests' && <Requests items={data.requests} tutors={data.tutors} canPay={canEdit} onPatch={patch('requests', 'requests')} onAction={act} onRemove={remove('requests', 'requests', 'đơn')} />}
      {tab === 'classes' && <OpenClassList items={openClasses} onSave={patch('requests', 'requests')} />}
      {tab === 'tutors' && <Tutors items={data.tutors} canEdit={canEdit} onPatch={patch('tutors', 'tutors')} onSaved={(t) => replace('tutors', t)} onRemove={remove('tutors', 'tutors', 'hồ sơ')} />}
      {/* Giữ nguyên form khi chuyển tab để không mất phần đang sửa. */}
      {canEdit && <div hidden={tab !== 'content'}><Content initial={data.content} onSaved={(content) => setData((d) => ({ ...d, content }))} /></div>}
    </div>
  );
}
