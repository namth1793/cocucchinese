import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ClipboardList, FileCheck2, FolderOpen, NotebookPen, Pencil, Trophy } from 'lucide-react';
import api from '../../api/client';
import { SeoBox, SeoFields } from '../../components/GooglePreview';
import AdminLessons from './AdminLessons';
import AdminExamPapers from './AdminExamPapers';
import LevelHtmlUploader from './LevelHtmlUploader';
import { MENU_GROUP_OPTIONS } from '../../constants/menuGroups';
import { LEVEL_TYPE_OPTIONS } from '../../constants/courseCategories';
import CoverEditor from '../../components/CoverEditor';

/** Cùng quy tắc với backend/src/utils/workbooks.js: chưa đặt thì "<MÃ>-SBT" là sách bài tập của khoá "<MÃ>". */
function workbookOfValue(level, levels) {
  if (typeof level.workbookOf === 'string') return level.workbookOf;
  const m = /^(.+)-SBT$/i.exec(String(level.code || '').trim());
  const parent = m && levels.find((l) => l.id !== level.id && String(l.code || '').trim().toUpperCase() === m[1].toUpperCase());
  return parent ? parent.id : '';
}

function EditLevelForm({ level, onSaved, onCancel, onCoverChanged }) {
  const [levels, setLevels] = useState([]);
  useEffect(() => {
    api.get('/levels').then((res) => {
      setLevels([...res.data].sort((a, b) => (a.order || 0) - (b.order || 0)));
      setForm((f) => ({ ...f, workbookOf: workbookOfValue(level, res.data) }));
    });
  }, [level]);
  const [form, setForm] = useState({
    workbookOf: '',
    code: level.code, name: level.name, type: level.type, menuGroup: level.menuGroup || '', order: level.order ?? 1,
    price: typeof level.price === 'number' ? level.price : '',
    duration: level.duration || '', audience: level.audience || '', description: level.description || '',
    seoTitle: level.seoTitle || '', seoDescription: level.seoDescription || '',
    outcomes: (level.outcomes || []).join('\n'),
    listed: level.listed !== false,
    examOnly: level.examOnly === true,
    // '' = mặc định (miễn phí toàn bộ); 'all' = miễn phí toàn bộ; số = số bài học thử.
    freeLessons: level.freeLessons === -1 ? 'all' : Number.isInteger(level.freeLessons) ? String(level.freeLessons) : ''
  });
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await api.put(`/levels/${level.id}`, {
        ...form,
        order: Number(form.order) || 1,
        price: form.price === '' ? null : Math.max(0, Number(form.price) || 0),
        freeLessons: form.freeLessons === 'all' ? -1 : form.freeLessons === '' ? null : Math.max(0, parseInt(form.freeLessons, 10) || 0),
        outcomes: form.outcomes.split('\n').map((x) => x.trim()).filter(Boolean)
      });
      onSaved(res.data);
    } catch (e2) {
      setError(e2?.response?.data?.error || 'Có lỗi xảy ra, vui lòng thử lại.');
    }
  };

  return (
    <form className="admin-form" onSubmit={submit} style={{ marginBottom: 18 }}>
      {error && <div className="form-error">{error}</div>}
      <CoverEditor level={level} onChanged={onCoverChanged} label="Ảnh bìa (dạng bìa sách, hiện ở trang chủ và danh sách khoá học)" />
      <div className="form-field">
        <label>Mã cấp độ (VD: HSK1, CONVO-BASIC)</label>
        <input type="text" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} required />
      </div>
      <div className="form-field">
        <label>Tên hiển thị</label>
        <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
      </div>
      <div className="form-field">
        <label>Loại</label>
        <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} required>
          {LEVEL_TYPE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <span style={{ fontSize: 12, color: 'var(--muted)' }}>Sidebar sẽ tự sắp xếp cấp độ vào đúng mục/nhóm con dựa theo Loại đã chọn.</span>
      </div>
      <div className="form-field">
        <label>Nhóm trên menu</label>
        <select value={form.menuGroup} onChange={(e) => setForm({ ...form, menuGroup: e.target.value })}>
          <option value="">Tự động theo tên và loại</option>
          {MENU_GROUP_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <small className="lib-muted">Menu và trang Khoá học xếp sách vào nhóm này. Sách nhiều tập (cùng tên, khác số tập) tự gộp thành 1 dòng.</small>
      </div>
      <div className="form-field">
        <label>Thứ tự trong nhóm</label>
        <input type="number" value={form.order} onChange={(e) => setForm({ ...form, order: e.target.value })} />
      </div>
      <h3 style={{ margin: '6px 0 0' }}>Thông tin bán khoá học</h3>
      <div className="form-field">
        <label>Học phí (VNĐ)</label>
        <input type="number" min="0" step="1000" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="Để trống = không bán / không hiện ở trang khoá học" />
        <span style={{ fontSize: 12, color: 'var(--muted)' }}>Chỉ khoá đã nhập học phí mới hiện ở trang công khai và cho phép đăng ký.</span>
      </div>
      <div className="form-field">
        <label>Là sách bài tập của khoá</label>
        <select value={form.workbookOf} onChange={(e) => setForm({ ...form, workbookOf: e.target.value })}>
          <option value="">Không (là khoá học riêng)</option>
          {levels.filter((lv) => lv.id !== level.id).map((lv) => <option key={lv.id} value={lv.id}>{lv.code} — {lv.name}</option>)}
        </select>
        <small className="lib-muted">Chọn khoá chính thì các bài của cấp độ này hiện ở mục <b>Sách bài tập</b> trong trang khoá đó, không hiện thành khoá riêng.</small>
      </div>
      <div className="form-field">
        <label className="check-label"><input type="checkbox" checked={form.examOnly} onChange={(e) => setForm({ ...form, examOnly: e.target.checked })} /> Khoá luyện đề (trang khoá chỉ có mục Đề thi mẫu và Đề thi thật, không có Giáo trình / Sách bài tập)</label>
      </div>
      <div className="form-field">
        <label>Học thử miễn phí</label>
        <select value={form.freeLessons === '' || form.freeLessons === 'all' ? '' : 'n'} onChange={(e) => setForm({ ...form, freeLessons: e.target.value === 'n' ? '2' : e.target.value })}>
          <option value="">Miễn phí toàn bộ (chưa khoá)</option>
          <option value="n">Khoá: chỉ miễn phí vài bài đầu</option>
        </select>
        {form.freeLessons !== '' && form.freeLessons !== 'all' && (
          <input type="number" min="0" value={form.freeLessons} onChange={(e) => setForm({ ...form, freeLessons: e.target.value })} style={{ marginTop: 6 }} aria-label="Số bài học thử miễn phí" />
        )}
        <small className="lib-muted">Bài sau số bài học thử chỉ mở cho học viên đã mua hoặc được cấp quyền.</small>
      </div>
      <div className="form-field">
        <label className="check-label"><input type="checkbox" checked={form.listed} onChange={(e) => setForm({ ...form, listed: e.target.checked })} /> Hiển thị công khai (bỏ chọn để tạm ẩn khoá khỏi trang đăng ký)</label>
      </div>
      <div className="form-field">
        <label>Thời lượng (VD: 3 tháng, 15 bài)</label>
        <input type="text" value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} />
      </div>
      <div className="form-field">
        <label>Đối tượng phù hợp</label>
        <input type="text" value={form.audience} onChange={(e) => setForm({ ...form, audience: e.target.value })} />
      </div>
      <div className="form-field">
        <label>Giới thiệu khoá học</label>
        <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
      </div>
      <div className="form-field">
        <label>Kết quả đạt được (mỗi dòng một ý)</label>
        <textarea rows={4} value={form.outcomes} onChange={(e) => setForm({ ...form, outcomes: e.target.value })} />
      </div>
      <div className="form-field" style={{ gridColumn: '1 / -1' }}>
        <SeoBox defaultOpen={!!(level.seoTitle || level.seoDescription)} summary={<><b>🔍 Hiển thị trên Google (SEO)</b> - tiêu đề và mô tả khi khoá học hiện trong kết quả tìm kiếm</>}>
          <SeoFields
            title={form.seoTitle} description={form.seoDescription}
            onTitle={(v) => setForm({ ...form, seoTitle: v })} onDescription={(v) => setForm({ ...form, seoDescription: v })}
            autoTitle={`Khoá học ${form.name || '...'} online | HSK 360`}
            autoDescription={form.description || `Khoá học ${form.name || '...'} online: từ vựng, ngữ pháp, hội thoại, luyện nghe nói và bài tập có chấm điểm. Học thử miễn phí các bài đầu.`}
            url={`hsk360.com.vn › courses › ${form.code || ''}`}
          />
        </SeoBox>
      </div>
      <div className="admin-actions">
        <button type="submit" className="btn-primary">Lưu thay đổi</button>
        <button type="button" className="btn-secondary" onClick={onCancel}>Huỷ</button>
      </div>
    </form>
  );
}

/**
 * Lối tắt từ trang 1 khoá tới các phần nằm ở chỗ khác: sách bài tập (cấp độ riêng gắn vào khoá),
 * bài kiểm tra / đề thi (trang /admin/tests, chọn sẵn khoá + loại).
 */
function LevelShortcuts({ level }) {
  const [levels, setLevels] = useState([]);
  useEffect(() => { api.get('/levels').then((res) => setLevels(res.data)); }, [level.id]);
  const workbooks = levels.filter((lv) => lv.id !== level.id && workbookOfValue(lv, levels) === level.id);
  const parent = levels.find((lv) => lv.id === workbookOfValue(level, levels));
  const testLink = (kind) => `/admin/tests?levelId=${level.id}&kind=${kind}`;
  return (
    <div className="level-shortcuts">
      {parent && <Link to={`/admin/levels/${parent.id}`} className="btn-secondary"><ArrowLeft size={14} /> Khoá chính: {parent.name}</Link>}
      {!level.examOnly && workbooks.map((wb) => (
        <Link key={wb.id} to={`/admin/levels/${wb.id}`} className="btn-secondary"><NotebookPen size={14} /> {wb.name}{wb.listed === false ? ' (đang ẩn)' : ''}</Link>
      ))}
      {level.type === 'GRAMMAR' && <Link to={`/ngu-phap/${level.grammarLevel ? `hsk-${level.grammarLevel}` : level.id}`} className="btn-secondary"><FolderOpen size={14} /> Xem trang ngữ pháp</Link>}
      {!parent && !level.examOnly && <Link to={testLink('test')} className="btn-secondary"><FileCheck2 size={14} /> Bài kiểm tra</Link>}
      {!parent && <Link to={testLink('sample')} className="btn-secondary"><ClipboardList size={14} /> Đề thi mẫu</Link>}
      {!parent && <Link to={testLink('real')} className="btn-secondary"><Trophy size={14} /> Đề thi thật</Link>}
    </div>
  );
}

export default function AdminLevelDetail() {
  const { levelId } = useParams();
  const [level, setLevel] = useState(null);
  const [editing, setEditing] = useState(false);
  const [lessonsKey, setLessonsKey] = useState(0);

  const load = () => { api.get(`/levels/${levelId}`).then((res) => setLevel(res.data)); };

  useEffect(load, [levelId]);
  useEffect(() => setEditing(false), [levelId]);

  return (
    <div>
      <Link to="/admin" className="top-back-link"><ArrowLeft size={14} style={{ verticalAlign: -2, marginRight: 4 }} />Tất cả cấp độ</Link>

      {level && !editing && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 6, marginBottom: 2 }}>
          <h2 style={{ margin: 0 }}>{`${level.code} — ${level.name}`}</h2>
          <button type="button" className="btn-secondary" onClick={() => setEditing(true)} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Pencil size={13} /> Sửa thông tin cấp độ
          </button>
        </div>
      )}
      {!level && <h2 style={{ marginTop: 6, marginBottom: 2 }}>Đang tải...</h2>}

      {level && !editing && <LevelShortcuts level={level} />}

      {level && editing ? (
        <EditLevelForm
          level={level}
          onCancel={() => setEditing(false)}
          onCoverChanged={setLevel}
          onSaved={(updated) => { setLevel(updated); setEditing(false); }}
        />
      ) : (
        <p style={{ fontSize: 13, color: 'var(--muted)', marginTop: 0, marginBottom: 18 }}>
          Danh sách bài học thuộc cấp độ này. Bấm "Nội dung" trên mỗi bài để chỉnh sửa từ vựng, ngữ pháp, câu, PPT, video, bài hát...
        </p>
      )}

      <LevelHtmlUploader levelId={levelId} grammar={level?.type === 'GRAMMAR'} onDone={() => setLessonsKey((k) => k + 1)} />
      <AdminLessons key={`${levelId}-${lessonsKey}`} levelId={levelId} grammar={level?.type === 'GRAMMAR'} />

      <hr style={{ margin: '28px 0', border: 0, borderTop: '1px solid var(--line)' }} />
      <AdminExamPapers levelId={levelId} />
    </div>
  );
}
