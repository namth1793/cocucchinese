import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowUp, Check, ExternalLink, ImagePlus, Plus, Trash2 } from 'lucide-react';
import api from '../../api/client';
import { assetUrl } from '../../utils/assetUrl';
import { refreshPublicSite, setHomepageContent } from '../../utils/publicSite';
import CoverEditor from '../../components/CoverEditor';
import { SeoFields } from '../../components/GooglePreview';
import { HOME_SALES_DEFAULTS } from '../../constants/homeSales';
import HOME_DEFAULTS from '../../constants/homeDefaults.json';

const HOME_DEFAULTS_PROMO = HOME_DEFAULTS.promo;
import { CLASS_GROUPS, DAY_OPTIONS, buildClasses, fmtDate, weekdayOf } from '../../constants/classSchedule';

export function Field({ label, hint, value, onChange, textarea = false, placeholder, type, options }) {
  let input;
  if (options) {
    input = (
      <select value={value || ''} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    );
  } else if (textarea) {
    input = <textarea rows={3} value={value || ''} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />;
  } else {
    input = <input type={type || 'text'} value={value || ''} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />;
  }
  return (
    <div className="form-field">
      <label>{label}</label>
      {input}
      {hint && <small className="hpa-hint">{hint}</small>}
    </div>
  );
}

function ImageField({ label, value, onChange }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const upload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBusy(true);
    setError('');
    try {
      const fd = new FormData();
      fd.append('file', file);
      const { data } = await api.post('/homepage/image', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      onChange(data.url);
    } catch (err) {
      setError(err.response?.data?.error || 'Tải ảnh thất bại');
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="form-field">
      <label>{label}</label>
      <div className="hpa-image">
        {value ? <img src={value && value.startsWith('/promo/') ? value : assetUrl(value)} alt="" /> : <span className="hpa-image-empty">Chưa có ảnh</span>}
        <div className="hpa-image-actions">
          <label className="btn-secondary hpa-upload">
            <ImagePlus size={15} /> {busy ? 'Đang tải...' : value ? 'Đổi ảnh' : 'Tải ảnh lên'}
            <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={upload} disabled={busy} hidden />
          </label>
          {value && <button type="button" className="btn-danger" onClick={() => onChange('')}><Trash2 size={14} /> Bỏ ảnh</button>}
        </div>
      </div>
      {error && <div className="form-error">{error}</div>}
    </div>
  );
}

/** Danh sách mục (tin tức, video...) - thêm, xoá, đổi thứ tự. `fields` mô tả các ô của 1 mục. */
export function ListEditor({ items, onChange, fields, blank, itemTitle, addLabel, max }) {
  // f.fill(v): ô chọn kéo theo các ô khác (VD chọn khoá học -> tự điền tên khoá).
  const update = (i, key, v, fill) => onChange(items.map((it, j) => (j === i ? { ...it, [key]: v, ...(fill ? fill(v, it) : {}) } : it)));
  const move = (i, d) => {
    const next = [...items];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    onChange(next);
  };
  return (
    <div className="hpa-list">
      {items.map((it, i) => (
        <div key={i} className="hpa-item">
          <div className="hpa-item-head">
            <b>{i + 1}. {itemTitle(it) || '(chưa đặt tên)'}</b>
            <span className="hpa-item-tools">
              <button type="button" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Lên"><ArrowUp size={15} /></button>
              <button type="button" disabled={i === items.length - 1} onClick={() => move(i, 1)} aria-label="Xuống"><ArrowDown size={15} /></button>
              <button type="button" className="danger" onClick={() => window.confirm('Xoá mục này?') && onChange(items.filter((_, j) => j !== i))} aria-label="Xoá"><Trash2 size={15} /></button>
            </span>
          </div>
          <div className="hpa-grid">
            {fields.map((f) => (f.image
              ? <ImageField key={f.key} label={f.label} value={it[f.key]} onChange={(v) => update(i, f.key, v)} />
              : <Field key={f.key} label={f.label} textarea={f.textarea} placeholder={f.placeholder} type={f.type} options={f.options} hint={f.hint} value={it[f.key]} onChange={(v) => update(i, f.key, v, f.fill)} />))}
          </div>
        </div>
      ))}
      {items.length < max && (
        <button type="button" className="btn-secondary" onClick={() => onChange([...items, { ...blank }])}><Plus size={15} /> {addLabel}</button>
      )}
    </div>
  );
}

/**
 * Ảnh bìa sách của các khoá học hiện trên trang chủ: 4 khoá đầu (ưu tiên khoá đang bán) hiện trong điện thoại
 * minh hoạ ở banner, 8 khoá đầu thành thẻ khoá học. Thứ tự giống hệt Home.jsx. Đổi ảnh lưu ngay.
 */
function CoverManager() {
  const [list, setList] = useState(null);

  useEffect(() => {
    api.get('/courses/catalog').then((r) => setList(r.data.courses || [])).catch(() => setList([]));
  }, []);

  const courses = useMemo(() => (list ? [...list.filter((c) => c.forSale), ...list.filter((c) => !c.forSale)] : []), [list]);
  const bannerIds = useMemo(() => { const sale = courses.filter((c) => c.forSale); return (sale.length ? sale : courses).slice(0, 4).map((c) => c.id); }, [courses]);

  if (!list) return <p className="hpa-hint" style={{ marginTop: 14 }}>Đang tải danh sách khoá học...</p>;
  if (!courses.length) return <p className="hpa-hint" style={{ marginTop: 14 }}>Chưa có khoá học nào hiện trên trang chủ.</p>;

  const onChanged = (level) => {
    setList((l) => l.map((c) => (c.id === level.id ? { ...c, coverUrl: level.coverUrl || null } : c)));
    refreshPublicSite();
  };

  return (
    <div className="hpa-covers">
      {courses.map((c, i) => {
        const tags = [];
        if (bannerIds.includes(c.id)) tags.push('Điện thoại ở banner');
        if (i < 8) tags.push(`Thẻ khoá học #${i + 1}`);
        return (
          <div key={c.id} className={`hpa-cover ${tags.length ? '' : 'is-hidden'}`}>
            <div className="hpa-cover-head">
              <b>{c.name}</b>
              <span className="hpa-hint">{c.code}{c.forSale ? '' : ' · Sắp mở'}</span>
              <span className="hpa-cover-tags">
                {tags.length ? tags.map((t) => <span key={t} className="hpa-tag">{t}</span>) : <span className="hpa-hint">Chưa hiện trên trang chủ</span>}
              </span>
            </div>
            <CoverEditor level={c} onChanged={onChanged} colorIndex={i} />
            <Link to={`/admin/levels/${c.id}`} className="hpa-hint">Sửa thông tin khoá học</Link>
          </div>
        );
      })}
    </div>
  );
}

/**
 * Các đợt khai giảng web TỰ SINH từ lịch lặp (3 tháng tới). Mỗi đợt sửa riêng được:
 * đổi ngày, huỷ / mở lại, ghi "còn 3 chỗ". Sửa lưu vào classChanges (bấm "Lưu" ở cuối trang).
 */
function ClassRunsEditor({ data, setList }) {
  const runs = buildClasses({ classPlans: data.classPlans, classChanges: data.classChanges }, { includeCancelled: true });
  const changes = data.classChanges || [];
  const get = (key) => changes.find((c) => c.key === key) || {};
  const put = (key, patch) => {
    const cur = { key, action: '', date: '', seats: '', note: '', ...get(key), ...patch };
    const empty = !cur.action && !cur.seats && !cur.note;
    setList('classChanges')([...changes.filter((c) => c.key !== key), ...(empty ? [] : [cur])]);
  };
  if (!runs.length) return <p className="hpa-hint">Chưa có đợt nào. Thêm "lịch lặp" ở trên (VD khai giảng ngày 1 và 15) - web tự tạo các đợt.</p>;
  return (
    <div className="hpa-runs">
      {runs.map((r) => {
        const ch = get(r.key);
        return (
          <div key={r.key} className={`hpa-run ${r.cancelled ? 'is-off' : ''}`}>
            <div className="hpa-run-main">
              <b>{r.code}</b> · {r.course}
              <span>{weekdayOf(r.startDate)} {fmtDate(r.startDate)} · {r.time}{r.moved ? ' · (đã đổi ngày)' : ''}{r.cancelled ? ' · ĐÃ HUỶ' : ''}</span>
            </div>
            <div className="hpa-run-tools">
              <label>Đổi ngày <input type="date" value={ch.action === 'move' ? ch.date : ''} onChange={(e) => put(r.key, e.target.value ? { action: 'move', date: e.target.value } : { action: '', date: '' })} /></label>
              <label>Chỗ <input value={ch.seats || ''} placeholder="VD: Còn 3 chỗ" onChange={(e) => put(r.key, { seats: e.target.value })} /></label>
              <button type="button" className={r.cancelled ? 'btn-secondary' : 'btn-danger'} onClick={() => put(r.key, r.cancelled ? { action: '', date: '' } : { action: 'cancel', date: '' })}>
                {r.cancelled ? 'Mở lại đợt này' : 'Huỷ đợt này'}
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// Trang "Lịch khai giảng" của quản trị phụ: dùng lại trang này nhưng chỉ hiện các mục lịch khai giảng.
const ScheduleOnly = createContext(false);
const isScheduleSection = (title) => /khai giảng/i.test(String(title || ''));

export function Section({ title, desc, children, open = false }) {
  const scheduleOnly = useContext(ScheduleOnly);
  // Chỉ quyết định mở sẵn lúc vào trang; sau đó người dùng tự đóng/mở (không tự đóng khi thêm mục).
  const [initiallyOpen] = useState(open || scheduleOnly);
  if (scheduleOnly && !isScheduleSection(title)) return null;
  return (
    <details className="hpa-section" open={initiallyOpen}>
      <summary>{title}{desc && <small>{desc}</small>}</summary>
      <div className="hpa-section-body">{children}</div>
    </details>
  );
}

/** Admin tự sửa nội dung trang chủ công khai: liên hệ, banner, lý do chọn, tin tức, video, giảng viên, cảm nhận. */
export default function AdminHomepage({ scheduleOnly = false }) {
  const [data, setData] = useState(null);
  const [saved, setSaved] = useState('');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const [levels, setLevels] = useState([]);

  useEffect(() => {
    api.get('/homepage').then((r) => {
      // Máy chủ cũ chưa có các khối bán khoá -> điền sẵn nội dung mặc định để admin sửa.
      const value = { ...r.data, classPlans: r.data.classPlans || [], promo: r.data.promo || HOME_DEFAULTS_PROMO, classChanges: r.data.classChanges || [], fitFor: r.data.fitFor || HOME_SALES_DEFAULTS.fitFor, features: r.data.features || HOME_SALES_DEFAULTS.features, faq: r.data.faq || HOME_SALES_DEFAULTS.faq, trust: r.data.trust || [] };
      setData(value); setSaved(JSON.stringify(value));
    });
    api.get('/levels').then((r) => setLevels(r.data)).catch(() => {});
  }, []);

  if (!data) return <p className="empty-state">Đang tải...</p>;

  const set = (group, key) => (v) => { setData((d) => ({ ...d, [group]: { ...d[group], [key]: v } })); setMsg(''); };
  const setList = (key) => (v) => { setData((d) => ({ ...d, [key]: v })); setMsg(''); };
  const dirty = JSON.stringify(data) !== saved;
  const promo = data.promo || {};

  const save = async () => {
    setSaving(true);
    setError('');
    try {
      const { data: value } = await api.put(scheduleOnly ? '/homepage/schedule' : '/homepage', data);
      setData(value);
      setSaved(JSON.stringify(value));
      setHomepageContent(value);
      setMsg(scheduleOnly ? 'Đã lưu - lịch khai giảng đã cập nhật.' : 'Đã lưu - trang chủ đã cập nhật.');
    } catch (err) {
      setError(err.response?.data?.error || 'Lưu thất bại, vui lòng thử lại.');
    } finally {
      setSaving(false);
    }
  };

  const { contact, topbar, hero, activity, why, courses, consult, footer } = data;
  const courseOptions = [{ value: '', label: '-- Chọn khoá học --' }, ...levels
    .filter((l) => !/-SBT$/i.test(l.code || ''))
    .map((l) => ({ value: l.id, label: l.name }))];
  const today = new Date().toISOString().slice(0, 10);

  return (
    <ScheduleOnly.Provider value={scheduleOnly}>
    <div className="hpa">
      <h2 style={{ marginTop: 0 }}>{scheduleOnly ? 'Lịch khai giảng' : 'Trang web & liên hệ'}</h2>
      {scheduleOnly && <p className="page-sub" style={{ marginTop: 0 }}>Thêm, sửa, xoá lớp khai giảng. Sửa xong bấm <b>"Lưu thay đổi"</b> ở cuối trang. Các phần khác của trang chủ chỉ quản trị chính sửa được.</p>}
      {!scheduleOnly && <div className="card hpa-quickstart">
        <b>Bắt đầu nhanh - làm theo thứ tự:</b>
        <ol>
          <li><b>Thông tin liên hệ:</b> nhập Hotline và link Zalo → nút <b>Gọi / Zalo</b> nổi ở góc màn hình sẽ tự hiện. Ô nào để trống thì trang web tự ẩn.</li>
          <li><b>Lịch khai giảng:</b> bấm "Thêm lớp", chọn khoá, chọn ngày → hiện ở trang chủ và trang khoá học. Lớp đã qua ngày tự ẩn.</li>
          <li><b>Cảm nhận học viên:</b> thêm cảm nhận thật kèm ảnh → hiện ở trang chủ và trang khoá học đúng khoá đó.</li>
          <li><b>Tài liệu miễn phí:</b> vào mục <Link to="/admin/library">Kho tài liệu</Link>, tải file lên và tích "Hiện công khai" → hiện ở trang <a href="/tai-lieu" target="_blank" rel="noopener noreferrer">/tai-lieu</a>.</li>
          <li>Sửa xong bấm nút đỏ <b>"Lưu thay đổi"</b> ở cuối trang.</li>
        </ol>
        <small className="hpa-hint">Bấm vào tiêu đề từng mục bên dưới để mở ra sửa. Link có thể là trang trong web (<code>/courses</code>) hoặc địa chỉ đầy đủ (<code>https://...</code>).</small>
      </div>}
      <a href="/" target="_blank" rel="noopener noreferrer" className="hpa-preview-link"><ExternalLink size={14} /> Xem trang chủ</a>

      <Section title="Thông tin liên hệ & mạng xã hội" desc="Hiện ở thanh trên cùng, nút gọi, form đăng ký và chân trang" open>
        <div className="hpa-grid">
          <Field label="Hotline" value={contact.hotline} onChange={set('contact', 'hotline')} placeholder="VD: 0912 345 678" hint="Nút gọi điện rung ở góc dưới màn hình." />
          <Field label="Email" value={contact.email} onChange={set('contact', 'email')} />
          <Field label="Địa chỉ" value={contact.address} onChange={set('contact', 'address')} />
          <Field label="Giờ làm việc" value={contact.hours} onChange={set('contact', 'hours')} placeholder="VD: Thứ 2 – CN: 8:00 – 21:00" />
          <Field label="Link Facebook" value={contact.facebook} onChange={set('contact', 'facebook')} placeholder="https://facebook.com/..." />
          <Field label="Link YouTube" value={contact.youtube} onChange={set('contact', 'youtube')} placeholder="https://youtube.com/..." />
          <Field label="Link TikTok" value={contact.tiktok} onChange={set('contact', 'tiktok')} placeholder="https://tiktok.com/@..." />
          <Field label="Link Zalo" value={contact.zalo} onChange={set('contact', 'zalo')} placeholder="https://zalo.me/..." hint="Nút Zalo rung ở góc dưới màn hình. Để trống sẽ tự dùng zalo.me/<Hotline>." />
        </div>
      </Section>

      <Section title="Màu giao diện" desc="Màu chung của trang chủ và các trang công khai. Bài học HTML giữ màu riêng của bài">
        <Field
          label="Màu chính" value={data.theme || 'red'} onChange={(v) => { setData((d) => ({ ...d, theme: v })); setMsg(''); }}
          options={[{ value: 'red', label: 'Đỏ (theo logo HSK 360)' }, { value: 'blue', label: 'Xanh dương + điểm nhấn đỏ (2 màu logo)' }, { value: 'green', label: 'Xanh lá' }]}
          hint="Muốn xem thử trước khi đổi: mở trang chủ với đuôi ?mau=do, ?mau=xanhduong hoặc ?mau=xanh"
        />
      </Section>

      <Section title="Banner đầu trang">
        <Field label="Dòng chữ thanh đỏ trên cùng" value={topbar.slogan} onChange={set('topbar', 'slogan')} />
        <div className="hpa-grid">
          <Field label="Tiêu đề lớn - dòng 1" value={hero.title1} onChange={set('hero', 'title1')} />
          <Field label="Tiêu đề lớn - dòng 2" value={hero.title2} onChange={set('hero', 'title2')} />
          <Field label="Dòng phụ dưới tiêu đề" value={hero.subtitle} onChange={set('hero', 'subtitle')} />
          <Field label="Nhãn ưu đãi (nền cam)" value={hero.promo} onChange={set('hero', 'promo')} hint="Để trống để ẩn." />
          <Field label="Dòng chữ dưới 3 chấm màu" value={hero.tagline} onChange={set('hero', 'tagline')} />
        </div>
        <ImageField label="Ảnh nền banner (để trống dùng ảnh đèn lồng mặc định)" value={hero.imageUrl} onChange={set('hero', 'imageUrl')} />
      </Section>

      <Section title="Ảnh hoạt động & 3 ô lối tắt">
        <ImageField label="Ảnh hoạt động giảng dạy (để trống dùng ảnh mặc định)" value={activity.imageUrl} onChange={set('activity', 'imageUrl')} />
        <Field label="Chú thích dưới ảnh" value={activity.caption} onChange={set('activity', 'caption')} />
        <ListEditor
          items={data.quickLinks} onChange={setList('quickLinks')} max={3}
          fields={[{ key: 'label', label: 'Chữ trên ô' }, { key: 'url', label: 'Link' }]}
          blank={{ label: '', url: '' }} itemTitle={(x) => x.label} addLabel="Thêm ô"
        />
      </Section>

      <Section
        title={`Hộp quà ưu đãi ${promo.enabled === 'yes' ? '(đang bật)' : '(đang tắt)'}`}
        desc="Hiện khi khách mở tài liệu / bài viết (có nút tắt), kèm nút hộp quà nổi ở góc trái để mở lại"
      >
        <div className="hpa-grid">
          <Field label="Bật / tắt" options={[{ value: 'yes', label: 'Bật - đang có khuyến mãi' }, { value: '', label: 'Tắt - hết khuyến mãi' }]} value={promo.enabled} onChange={set('promo', 'enabled')} />
          <Field label="Chữ nhỏ trên hộp quà" placeholder="VD: -1TR" value={promo.badge} onChange={set('promo', 'badge')} />
          <Field label="Chữ trên nút" value={promo.buttonLabel} onChange={set('promo', 'buttonLabel')} />
          <Field label="Nút dẫn tới (link)" placeholder="VD: /courses/... hoặc /#khoa-hoc" value={promo.link} onChange={set('promo', 'link')} hint="Trang đăng ký khoá online / combo." />
        </div>
        <p className="hpa-hint">Ảnh banner (vuông, tối đa 4 ảnh - tự đổi mỗi 3 giây):</p>
        <ListEditor
          items={promo.images || []} onChange={set('promo', 'images')} max={4}
          fields={[{ key: 'url', label: 'Ảnh banner', image: true }]}
          blank={{ url: '' }} itemTitle={(x, i) => (x.url ? x.url.split('/').pop() : '')} addLabel="Thêm ảnh"
        />
      </Section>

      <Section
        title={`Lịch khai giảng tự động (${(data.classPlans || []).length} lớp lặp hằng tháng)`}
        desc="Nhập 1 lần cho mỗi lớp - web tự tạo lịch các tháng tới. Hiện ở trang /lich-khai-giang, trang chủ và trang khoá học"
        open={!(data.classPlans || []).length}
      >
        <p className="hpa-hint">Ví dụ: lớp HSK 1 tối T2-4-6, khai giảng ngày <b>1 và 15</b> hằng tháng. Nếu ngày 1/15 không phải ngày học, lớp tự khai giảng vào buổi học gần nhất sau đó. Ca sáng/chiều/tối tự xếp theo giờ học.</p>
        <ListEditor
          items={data.classPlans || []} onChange={setList('classPlans')} max={40}
          fields={[
            { key: 'group', label: 'Nhóm lớp', options: [{ value: '', label: '-- Chọn nhóm --' }, ...CLASS_GROUPS.map((g) => ({ value: g.value, label: g.label }))] },
            {
              key: 'courseId', label: 'Khoá học', options: courseOptions,
              fill: (v, it) => ({ course: (levels.find((l) => l.id === v) || {}).name || it.course })
            },
            { key: 'course', label: 'Tên lớp hiển thị', placeholder: 'VD: HSK 1 cấp tốc' },
            { key: 'code', label: 'Mã lớp (tiền tố)', placeholder: 'VD: HSK1', hint: 'Web tự thêm tháng + A/B: HSK1-2601A, HSK1-2601B…' },
            { key: 'monthDays', label: 'Khai giảng ngày (hằng tháng)', placeholder: 'VD: 1, 15', hint: 'Các ngày trong tháng, cách nhau dấu phẩy.' },
            { key: 'days', label: 'Học vào thứ', options: [{ value: '', label: '-- Chọn --' }, ...DAY_OPTIONS] },
            { key: 'hours', label: 'Giờ học', placeholder: 'VD: 19h30-21h' },
            { key: 'sessions', label: 'Số buổi', placeholder: 'VD: 24' },
            { key: 'mode', label: 'Hình thức', options: [{ value: '', label: '-- Chọn --' }, { value: 'Online', label: 'Online' }, { value: 'Offline', label: 'Offline (tại trung tâm)' }, { value: 'Online + Offline', label: 'Online + Offline' }] },
            { key: 'seats', label: 'Số chỗ (không bắt buộc)', placeholder: 'VD: 10 học viên/lớp' },
            { key: 'note', label: 'Ghi chú (không bắt buộc)', placeholder: 'VD: Tặng giáo trình' },
            { key: 'paused', label: 'Tạm dừng lớp này?', options: [{ value: '', label: 'Đang mở' }, { value: 'yes', label: 'Tạm dừng (ẩn mọi đợt)' }] }
          ]}
          blank={{ group: 'hsk', courseId: '', course: '', code: '', monthDays: '1, 15', days: '2,4,6', hours: '19h30-21h', sessions: '', mode: 'Online', seats: '', note: '', paused: '' }}
          itemTitle={(x) => [x.code, x.course, x.monthDays && `ngày ${x.monthDays} hằng tháng`, x.hours, x.paused === 'yes' ? '(tạm dừng)' : ''].filter(Boolean).join(' · ')}
          addLabel="Thêm lớp lặp"
        />
        <h4 style={{ margin: '18px 0 8px' }}>Các đợt sắp khai giảng (tự sinh) - sửa riêng từng đợt</h4>
        <ClassRunsEditor data={data} setList={setList} />
      </Section>

      <Section
        title={`Lớp khai giảng nhập tay (${data.schedule.filter((x) => !x.startDate || x.startDate >= today).length} lớp sắp mở)`}
        desc="Hiện ở trang chủ và trang khoá học. Lớp đã qua ngày khai giảng tự ẩn, không cần xoá"
        open={!data.schedule.length}
      >
        <ListEditor
          items={data.schedule} onChange={setList('schedule')} max={30}
          fields={[
            {
              key: 'courseId', label: 'Khoá học', options: courseOptions,
              fill: (v, it) => ({ course: (levels.find((l) => l.id === v) || {}).name || it.course })
            },
            { key: 'course', label: 'Tên lớp hiển thị', placeholder: 'VD: HSK 3 - lớp tối', hint: 'Tự điền theo khoá đã chọn, sửa lại được.' },
            { key: 'startDate', label: 'Ngày khai giảng', type: 'date' },
            { key: 'time', label: 'Lịch học', placeholder: 'VD: Tối thứ 2-4-6, 19h30 - 21h' },
            { key: 'mode', label: 'Hình thức', options: [{ value: '', label: '-- Chọn --' }, { value: 'Online', label: 'Online' }, { value: 'Offline', label: 'Offline (tại trung tâm)' }, { value: 'Online + Offline', label: 'Online + Offline' }] },
            { key: 'seats', label: 'Số chỗ (không bắt buộc)', placeholder: 'VD: Còn 5 chỗ' },
            { key: 'note', label: 'Ghi chú (không bắt buộc)', placeholder: 'VD: Giảm 10% khi đăng ký trước 1 tuần' }
          ]}
          blank={{ courseId: '', course: '', startDate: '', time: '', mode: '', seats: '', note: '' }}
          itemTitle={(x) => [x.course, x.startDate && new Date(x.startDate).toLocaleDateString('vi-VN'), x.startDate && x.startDate < today ? '(đã qua - đang ẩn)' : ''].filter(Boolean).join(' · ')}
          addLabel="Thêm lớp"
        />
      </Section>

      <Section title="Giới thiệu - Tại sao chọn chúng tôi">
        <Field label="Tiêu đề" value={why.title} onChange={set('why', 'title')} />
        <Field
          label="Các lý do (mỗi dòng 1 ý, tối đa 8)" textarea value={why.items.join('\n')}
          onChange={(v) => set('why', 'items')(v.split('\n'))}
        />
        <div className="hpa-grid">
          <Field label="Tên thương hiệu (thẻ bên phải)" value={why.brandName} onChange={set('why', 'brandName')} />
          <Field label="Mô tả ngắn dưới tên" value={why.brandTagline} onChange={set('why', 'brandTagline')} />
          <Field label="Chữ trên nút" value={why.buttonLabel} onChange={set('why', 'buttonLabel')} />
          <Field label="Link của nút" value={why.buttonUrl} onChange={set('why', 'buttonUrl')} />
        </div>
      </Section>

      <Section title="Khoá học" desc="Thẻ khoá học lấy tự động từ các cấp độ (khoá đang bán xếp trước, mỗi nhóm tối đa 8). Giá, số bài, mục tiêu khoá sửa ở trang từng khoá học">
        <Field label="Tiêu đề" value={courses.title} onChange={set('courses', 'title')} />
        <Field label="Mô tả (chữ đỏ nghiêng)" textarea value={courses.desc} onChange={set('courses', 'desc')} />
      </Section>

      <Section title="Khoá học dành cho bạn nếu…" desc="4 ô ngay dưới banner: những vấn đề người học hay gặp">
        <Field label="Tiêu đề" value={data.fitFor.title} onChange={set('fitFor', 'title')} />
        <Field
          label="Các ô (mỗi dòng 1 ô, tối đa 6)" textarea value={data.fitFor.items.join('\n')}
          onChange={(v) => set('fitFor', 'items')(v.split('\n'))}
        />
      </Section>

      <Section title={`Học online có gì (${data.features.length})`} desc="Các ô tính năng dưới phần khoá học. Chỉ ghi tính năng web đang có thật">
        <ListEditor
          items={data.features} onChange={setList('features')} max={8}
          fields={[{ key: 'title', label: 'Tên tính năng' }, { key: 'desc', label: 'Mô tả ngắn', textarea: true }]}
          blank={{ title: '', desc: '' }} itemTitle={(x) => x.title} addLabel="Thêm tính năng"
        />
      </Section>

      <Section title={`Con số tin cậy (${data.trust.length})`} desc="Dải đỏ có số lớn (VD: 1.200+ học viên). Chỉ nhập số thật. Để trống thì trang chủ không hiện dải này">
        <ListEditor
          items={data.trust} onChange={setList('trust')} max={4}
          fields={[{ key: 'value', label: 'Con số', placeholder: 'VD: 1.200+' }, { key: 'label', label: 'Ý nghĩa', placeholder: 'VD: học viên đã học' }]}
          blank={{ value: '', label: '' }} itemTitle={(x) => [x.value, x.label].filter(Boolean).join(' ')} addLabel="Thêm con số"
        />
      </Section>

      <Section title={`Câu hỏi thường gặp (${data.faq.length})`} desc="Hiện ở cuối trang chủ, trên form đăng ký tư vấn. Google cũng đọc được phần này">
        <ListEditor
          items={data.faq} onChange={setList('faq')} max={15}
          fields={[{ key: 'q', label: 'Câu hỏi' }, { key: 'a', label: 'Trả lời', textarea: true }]}
          blank={{ q: '', a: '' }} itemTitle={(x) => x.q} addLabel="Thêm câu hỏi"
        />
      </Section>

      <Section
        title="Ảnh bìa sách"
        desc="Bìa các khoá học ở điện thoại minh hoạ trên banner và thẻ khoá học. Đổi/xoá ảnh lưu ngay, không cần bấm Lưu thay đổi"
      >
        <CoverManager />
      </Section>

      <Section title={`Tin tức & bài viết (${data.news.length})`}>
        <ListEditor
          items={data.news} onChange={setList('news')} max={12}
          fields={[
            { key: 'title', label: 'Tiêu đề' }, { key: 'date', label: 'Ngày đăng', placeholder: 'VD: 01/10/2026' },
            { key: 'excerpt', label: 'Tóm tắt', textarea: true }, { key: 'link', label: 'Link bài viết', placeholder: 'https://...' },
            { key: 'imageUrl', label: 'Ảnh', image: true }
          ]}
          blank={{ title: '', date: '', excerpt: '', link: '', imageUrl: '' }} itemTitle={(x) => x.title} addLabel="Thêm bài viết"
        />
      </Section>

      <Section title={`Video học miễn phí (${data.videos.length})`} desc="Dán link YouTube, ảnh thu nhỏ lấy tự động">
        <ListEditor
          items={data.videos} onChange={setList('videos')} max={12}
          fields={[
            { key: 'youtubeUrl', label: 'Link YouTube', placeholder: 'https://www.youtube.com/watch?v=...' },
            { key: 'title', label: 'Tiêu đề' }, { key: 'desc', label: 'Mô tả ngắn' }
          ]}
          blank={{ youtubeUrl: '', title: '', desc: '' }} itemTitle={(x) => x.title} addLabel="Thêm video"
        />
      </Section>

      <Section title={`Đội ngũ giảng viên (${data.teachers.length})`}>
        <ListEditor
          items={data.teachers} onChange={setList('teachers')} max={12}
          fields={[
            { key: 'name', label: 'Họ tên' }, { key: 'title', label: 'Chức danh (chữ đỏ)' },
            { key: 'workplace', label: 'Đơn vị công tác', textarea: true }, { key: 'degree', label: 'Học vị' },
            { key: 'major', label: 'Chuyên ngành' }, { key: 'school', label: 'Đơn vị đào tạo' },
            { key: 'experience', label: 'Kinh nghiệm', placeholder: 'VD: 5 năm kinh nghiệm' },
            { key: 'imageUrl', label: 'Ảnh', image: true }
          ]}
          blank={{ name: '', title: '', workplace: '', degree: '', major: '', school: '', experience: '', imageUrl: '' }}
          itemTitle={(x) => x.name} addLabel="Thêm giảng viên"
        />
      </Section>

      <Section title={`Cảm nhận học viên (${data.testimonials.length})`} desc="Chỉ nhập cảm nhận thật. Ghi đúng tên khoá (VD: HSK 3) ở ô 'Khoá đã học' để cảm nhận hiện cả ở trang khoá học đó">
        <ListEditor
          items={data.testimonials} onChange={setList('testimonials')} max={24}
          fields={[
            { key: 'name', label: 'Tên học viên' }, { key: 'course', label: 'Khoá đã học' },
            { key: 'content', label: 'Nội dung cảm nhận', textarea: true }, { key: 'achievement', label: 'Thành tích (dòng có cúp)' },
            { key: 'link', label: 'Link bài đánh giá gốc (Facebook...)' }, { key: 'avatarUrl', label: 'Ảnh đại diện', image: true }
          ]}
          blank={{ name: '', course: '', content: '', achievement: '', link: '', avatarUrl: '' }}
          itemTitle={(x) => x.name} addLabel="Thêm cảm nhận"
        />
      </Section>

      <Section title="Khung đăng ký tư vấn">
        <div className="hpa-grid">
          <Field label="Dòng chữ nhỏ phía trên" value={consult.eyebrow} onChange={set('consult', 'eyebrow')} />
          <Field label="Tiêu đề (chữ trắng)" value={consult.title} onChange={set('consult', 'title')} />
          <Field label="Dòng nổi bật (chữ vàng)" value={consult.highlight} onChange={set('consult', 'highlight')} />
        </div>
        <Field label="Mô tả" textarea value={consult.desc} onChange={set('consult', 'desc')} />
        <ImageField label="Ảnh nền khung đỏ (để trống dùng ảnh mái ngói mặc định)" value={consult.imageUrl} onChange={set('consult', 'imageUrl')} />
      </Section>

      <Section title="🔍 Hiển thị trên Google (SEO trang chủ)" desc="Tiêu đề và mô tả khi trang chủ hiện trong kết quả tìm kiếm Google">
        <SeoFields
          title={data.seo.title} description={data.seo.description}
          onTitle={set('seo', 'title')} onDescription={set('seo', 'description')}
          autoTitle="HSK 360 - Học tiếng Trung HSK, YCT online từ cơ bản đến nâng cao"
          autoDescription={hero.promo || 'Học tiếng Trung online theo giáo trình chuẩn HSK, YCT...'}
          url="hsk360.com.vn"
        />
        <small className="hpa-hint">Trang khoá học: sửa ở Quản trị → bấm vào khoá → "Sửa thông tin" → mục "Hiển thị trên Google". Bài viết: có sẵn trong trang soạn bài.</small>
      </Section>

      <Section title="📊 Google Analytics & Search Console" desc="Đo số người xem web và báo cho Google biết anh là chủ web (để gửi sitemap)">
        <ol className="hpa-steps">
          <li><b>Google Analytics</b>: vào <a href="https://analytics.google.com" target="_blank" rel="noopener noreferrer">analytics.google.com</a> → tạo tài khoản → "Luồng dữ liệu" → <b>Web</b> → nhập hsk360.com.vn → sao chép <b>Mã đo lường</b> (dạng <code>G-XXXXXXXXXX</code>) dán vào ô dưới.</li>
          <li><b>Search Console</b>: vào <a href="https://search.google.com/search-console" target="_blank" rel="noopener noreferrer">search.google.com/search-console</a> → "Thêm sản phẩm" → chọn <b>Tiền tố URL</b>, nhập https://hsk360.com.vn → chọn cách xác minh <b>Thẻ HTML</b> → sao chép cả thẻ, dán vào ô dưới → bấm <b>Lưu</b> ở đây → quay lại Google bấm <b>Xác minh</b>.</li>
          <li>Xác minh xong: trong Search Console chọn <b>Sơ đồ trang web</b> → nhập <code>sitemap.xml</code> → <b>Gửi</b>.</li>
        </ol>
        <div className="hpa-grid">
          <Field label="Mã Google Analytics (G-...)" value={(data.tracking || {}).gaId} onChange={set('tracking', 'gaId')} placeholder="G-XXXXXXXXXX" />
          <Field label="Thẻ xác minh Google Search Console" value={(data.tracking || {}).googleVerification} onChange={set('tracking', 'googleVerification')} placeholder='<meta name="google-site-verification" content="..." />' />
        </div>
        <small className="hpa-hint">Dán nguyên thẻ Google đưa cũng được, web tự lấy phần mã. Để trống = không đo / không xác minh.</small>
      </Section>

      <Section title="Chân trang">
        <Field label="Giới thiệu ngắn dưới logo" textarea value={footer.about} onChange={set('footer', 'about')} />
      </Section>

      <div className="hpa-savebar">
        {error && <div className="form-error">{error}</div>}
        {msg && <span className="save-ok"><Check size={15} /> {msg}</span>}
        <button type="button" className="btn-primary" onClick={save} disabled={saving || !dirty}>{saving ? 'Đang lưu...' : 'Lưu thay đổi'}</button>
      </div>
    </div>
    </ScheduleOnly.Provider>
  );
}
