import { useEffect, useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, CheckCircle2, CircleAlert, CircleX, ExternalLink, ImagePlus, Pencil, Plus, Trash2 } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import api from '../../api/client';
import { assetUrl } from '../../utils/assetUrl';
import RichEditor from '../../components/RichEditor';
import { GooglePreview, SeoCounter, SEO_LIMITS } from '../../components/GooglePreview';
import { analyzePost, scoreColor, scoreLabel, slugify } from '../../utils/seoCheck';

const EMPTY = {
  title: '', slug: '', focusKeyword: '', seoTitle: '', description: '', category: '',
  coverUrl: '', coverAlt: '', author: '', content: '', status: 'draft', order: ''
};

/** Viết bài "Kho kiến thức" chuẩn SEO: danh sách bài + trang soạn bài có chấm điểm SEO. */
export default function AdminPosts() {
  const [list, setList] = useState(null);
  const [editing, setEditing] = useState(null); // bài đang soạn (object) hoặc null = xem danh sách
  const [tab, setTab] = useState('posts');
  const [cats, setCats] = useState([]);
  useEffect(() => { api.get('/posts/admin/categories').then((r) => setCats(r.data)).catch(() => {}); }, [editing, tab]);

  const load = () => api.get('/posts/admin/list').then((r) => setList(r.data)).catch(() => setList([]));
  useEffect(() => { load(); }, []);

  const open = async (id) => {
    if (!id) { setEditing({ ...EMPTY }); return; }
    const { data } = await api.get(`/posts/admin/${id}`);
    setEditing({ ...EMPTY, ...data });
  };
  // ?sua=<id>: mở thẳng bài cần sửa (VD: bài giới thiệu sách vừa tự viết ở Kho tài liệu).
  const [params, setParams] = useSearchParams();
  useEffect(() => {
    const id = params.get('sua');
    if (!id) return;
    setParams({}, { replace: true });
    open(id).catch(() => window.alert('Không tìm thấy bài viết'));
  }, [params]); // eslint-disable-line react-hooks/exhaustive-deps
  const remove = async (p) => {
    if (!window.confirm(`Xoá hẳn bài "${p.title}"? Không khôi phục được.`)) return;
    await api.delete(`/posts/${p.id}`);
    load();
  };

  if (editing) return <PostEditor initial={editing} categories={[...new Set([...cats.map((c) => c.name), ...(list || []).map((p) => p.category)].filter(Boolean))]} onClose={() => { setEditing(null); load(); }} />;

  return (
    <div>
      <h2 style={{ marginTop: 0 }}>Viết bài chuẩn SEO (Kho kiến thức)</h2>
      <div className="card hpa-quickstart">
        <b>Bài viết giúp web lên Google và kéo học viên mới.</b>
        <ol>
          <li>Bấm <b>"Viết bài mới"</b>, nhập tiêu đề và nội dung (giống soạn Word).</li>
          <li>Nhập <b>Từ khoá chính</b> - cụm từ người học hay tìm, VD "học tiếng Trung HSK 3 online".</li>
          <li>Làm theo <b>bảng chấm điểm SEO</b> bên phải đến khi điểm xanh (từ 80).</li>
          <li>Bấm <b>"Đăng bài"</b>. Bài hiện ở trang <a href="/bai-viet" target="_blank" rel="noopener noreferrer">/bai-viet</a>, tự gửi vào sơ đồ trang cho Google.</li>
        </ol>
      </div>
      <div className="tabs">
        <button type="button" className={`tab-btn ${tab === 'posts' ? 'active' : ''}`} onClick={() => setTab('posts')}>Bài viết ({list?.length || 0})</button>
        <button type="button" className={`tab-btn ${tab === 'cats' ? 'active' : ''}`} onClick={() => setTab('cats')}>Chuyên mục ({cats.length})</button>
      </div>
      {tab === 'cats' ? <CategoryManager initial={cats} onSaved={setCats} /> : <>
      <button type="button" className="btn-primary" onClick={() => open(null)}><Plus size={16} /> Viết bài mới</button>

      {!list && <p className="empty-state">Đang tải...</p>}
      {list && !list.length && <p className="empty-state">Chưa có bài viết nào.</p>}
      {list && list.length > 0 && (
        <ul className="user-rows" style={{ marginTop: 14 }}>
          {list.map((p) => (
            <li key={p.id} className="user-row">
              <div className="user-row-info">
                <b className="user-row-name">{p.title}</b>
                <span className="user-row-meta">
                  <span className={`lib-badge ${p.status === 'published' ? 'is-on' : ''}`}>{p.status === 'published' ? 'Đã đăng' : 'Bản nháp'}</span>
                  {p.seoScore !== null && <span style={{ color: scoreColor(p.seoScore), fontWeight: 700 }}>SEO {p.seoScore}/100</span>}
                  {p.category && <span>{p.category}</span>}
                  {p.focusKeyword && <span>Từ khoá: {p.focusKeyword}</span>}
                  <span>{p.views} lượt xem</span>
                </span>
              </div>
              <div className="user-row-actions">
                {p.status === 'published' && <a className="btn-secondary btn-sm" href={`/bai-viet/${p.slug}`} target="_blank" rel="noopener noreferrer"><ExternalLink size={14} /> Xem</a>}
                <button type="button" className="btn-primary btn-sm" onClick={() => open(p.id)}><Pencil size={14} /> Sửa</button>
                <button type="button" className="btn-danger btn-sm" onClick={() => remove(p)}><Trash2 size={14} /></button>
              </div>
            </li>
          ))}
        </ul>
      )}
      </>}
    </div>
  );
}

/** Chuyên mục: tên, mô tả, ảnh banner, kiểu "danh sách đánh số Bài 1, Bài 2..." (như "Tài liệu học cơ bản"). */
function CategoryManager({ initial, onSaved }) {
  const [items, setItems] = useState(initial);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(-1);
  useEffect(() => { setItems(initial); }, [initial]);
  const upd = (i, k, v) => { setItems((xs) => xs.map((x, j) => (j === i ? { ...x, [k]: v } : x))); setMsg(''); };
  const move = (i, d) => setItems((xs) => { const n = [...xs]; [n[i], n[i + d]] = [n[i + d], n[i]]; return n; });
  const upload = async (i, file) => {
    if (!file) return;
    setBusy(i);
    try {
      const fd = new FormData(); fd.append('file', file);
      const { data } = await api.post('/posts/image', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      upd(i, 'imageUrl', data.url);
    } catch (e) { window.alert(e?.response?.data?.error || 'Tải ảnh thất bại'); } finally { setBusy(-1); }
  };
  const save = async () => {
    const { data } = await api.put('/posts/admin/categories', { items });
    onSaved(data); setItems(data); setMsg('Đã lưu chuyên mục.');
  };
  return (
    <div>
      <p className="page-sub" style={{ marginTop: 0 }}>
        Chuyên mục hiện thành <b>ô có ảnh</b> ở trang <a href="/bai-viet" target="_blank" rel="noopener noreferrer">/bai-viet</a>, mỗi chuyên mục có trang riêng.
        Tích <b>"Danh sách đánh số"</b> để hiện kiểu <i>Bài 1, Bài 2...</i> (dùng ô "Bài số" trong từng bài để xếp thứ tự).
      </p>
      <div className="hpa-list">
        {items.map((c, i) => (
          <div key={i} className="hpa-item">
            <div className="hpa-item-head">
              <b>{i + 1}. {c.name || '(chưa đặt tên)'}</b>
              <span className="hpa-item-tools">
                <button type="button" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Lên"><ArrowUp size={15} /></button>
                <button type="button" disabled={i === items.length - 1} onClick={() => move(i, 1)} aria-label="Xuống"><ArrowDown size={15} /></button>
                <button type="button" className="danger" onClick={() => window.confirm('Xoá chuyên mục này? (Bài viết không bị xoá)') && setItems(items.filter((_, j) => j !== i))} aria-label="Xoá"><Trash2 size={15} /></button>
              </span>
            </div>
            <div className="hpa-grid">
              <div className="form-field"><label>Tên chuyên mục</label><input value={c.name} onChange={(e) => upd(i, 'name', e.target.value)} placeholder="VD: Tài liệu học cơ bản" maxLength={60} /></div>
              <div className="form-field"><label>Mô tả ngắn (không bắt buộc)</label><input value={c.description || ''} onChange={(e) => upd(i, 'description', e.target.value)} maxLength={300} /></div>
              <div className="form-field">
                <label>Ảnh banner (không bắt buộc)</label>
                <div className="hpa-image">
                  {c.imageUrl ? <img src={assetUrl(c.imageUrl)} alt="" /> : <span className="hpa-image-empty">Chưa có ảnh</span>}
                  <div className="hpa-image-actions">
                    <label className="btn-secondary hpa-upload"><ImagePlus size={15} /> {busy === i ? 'Đang tải...' : c.imageUrl ? 'Đổi ảnh' : 'Tải ảnh lên'}
                      <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden onChange={(e) => { upload(i, e.target.files?.[0]); e.target.value = ''; }} />
                    </label>
                    {c.imageUrl && <button type="button" className="btn-danger" onClick={() => upd(i, 'imageUrl', '')}><Trash2 size={14} /> Bỏ ảnh</button>}
                  </div>
                </div>
              </div>
              <label className="check-label" style={{ alignSelf: 'center' }}>
                <input type="checkbox" checked={!!c.numbered} onChange={(e) => upd(i, 'numbered', e.target.checked)} /> Danh sách đánh số (Bài 1, Bài 2...)
              </label>
            </div>
          </div>
        ))}
        <button type="button" className="btn-secondary" onClick={() => setItems([...items, { name: '', description: '', imageUrl: '', numbered: false }])}><Plus size={15} /> Thêm chuyên mục</button>
      </div>
      <div style={{ marginTop: 14, display: 'flex', gap: 10, alignItems: 'center' }}>
        <button type="button" className="btn-primary" onClick={save}>Lưu chuyên mục</button>
        {msg && <span className="save-ok">{msg}</span>}
      </div>
    </div>
  );
}

function PostEditor({ initial, categories, onClose }) {
  const [post, setPost] = useState(initial);
  const [slugTouched, setSlugTouched] = useState(!!initial.id);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');
  const [coverBusy, setCoverBusy] = useState(false);
  const set = (k) => (v) => { setPost((p) => ({ ...p, [k]: v, ...(k === 'title' && !slugTouched ? { slug: slugify(v) } : {}) })); setMsg(''); };
  const seo = useMemo(() => analyzePost(post), [post]);

  const save = async (status) => {
    setSaving(true); setError(''); setMsg('');
    try {
      const body = { ...post, status, seoScore: seo.score };
      const { data } = post.id ? await api.put(`/posts/${post.id}`, body) : await api.post('/posts', body);
      setPost({ ...EMPTY, ...data });
      setSlugTouched(true);
      setMsg(status === 'published' ? 'Đã đăng bài.' : 'Đã lưu bản nháp.');
    } catch (err) {
      setError(err?.response?.data?.error || 'Lưu thất bại');
    } finally {
      setSaving(false);
    }
  };

  const uploadCover = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setCoverBusy(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const { data } = await api.post('/posts/image', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      set('coverUrl')(data.url);
    } catch (err) {
      setError(err?.response?.data?.error || 'Tải ảnh thất bại');
    } finally {
      setCoverBusy(false);
    }
  };

  const Icon = ({ ok }) => (ok === 'good' ? <CheckCircle2 size={16} color="#15803d" /> : ok === 'warn' ? <CircleAlert size={16} color="#b45309" /> : <CircleX size={16} color="#b91c1c" />);

  return (
    <div className="post-editor">
      <div className="post-editor-top">
        <button type="button" className="link-btn" onClick={() => { if (!msg && post !== initial && !window.confirm('Thoát mà không lưu?')) return; onClose(); }}>← Danh sách bài viết</button>
        <span className="lib-badge">{post.status === 'published' ? 'Đang đăng công khai' : 'Bản nháp (chưa ai thấy)'}</span>
      </div>
      <div className="post-editor-grid">
        <div>
          <div className="form-field">
            <label>Tiêu đề bài viết</label>
            <input className="post-title-input" value={post.title} onChange={(e) => set('title')(e.target.value)} placeholder="VD: Học tiếng Trung HSK 3 online: lộ trình 3 tháng cho người đi làm" maxLength={200} />
          </div>
          <RichEditor value={post.content} onChange={set('content')} />
          <small className="hpa-hint">Mẹo: dùng "Tiêu đề lớn" để chia bài thành nhiều phần; bôi đen chữ rồi bấm "Chèn link" để dẫn tới khoá học.</small>
        </div>

        <aside className="post-side">
          <div className="card">
            <b>Đăng bài</b>
            {error && <div className="form-error">{error}</div>}
            {msg && <div className="save-ok" style={{ margin: '6px 0' }}>{msg} {post.status === 'published' && post.slug && <a href={`/bai-viet/${post.slug}`} target="_blank" rel="noopener noreferrer">Xem bài</a>}</div>}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
              <button type="button" className="btn-secondary" disabled={saving || !post.title} onClick={() => save('draft')}>{post.status === 'published' ? 'Chuyển về nháp' : 'Lưu nháp'}</button>
              <button type="button" className="btn-primary" disabled={saving || !post.title} onClick={() => save('published')}>{post.status === 'published' ? 'Cập nhật bài' : 'Đăng bài'}</button>
            </div>
          </div>

          <div className="card">
            <div className="seo-score" style={{ '--c': scoreColor(seo.score) }}>
              <span className="seo-score-num">{seo.score}</span>
              <span><b>Điểm SEO: {scoreLabel(seo.score)}</b><small>{seo.wordCount} từ · làm theo các mục đỏ/cam bên dưới</small></span>
            </div>
            <div className="form-field">
              <label>Từ khoá chính</label>
              <input value={post.focusKeyword} onChange={(e) => set('focusKeyword')(e.target.value)} placeholder="VD: học tiếng Trung HSK 3" maxLength={80} />
            </div>
            <ul className="seo-checks">
              {seo.checks.map((c, i) => (
                <li key={i}><Icon ok={c.ok} /><span>{c.text}{c.ok !== 'good' && c.tip && <small>{c.tip}</small>}</span></li>
              ))}
            </ul>
          </div>

          <div className="card">
            <b>Hiển thị trên Google</b>
            <div className="form-field">
              <label>Tiêu đề trên Google (để trống = dùng tiêu đề bài)</label>
              <input value={post.seoTitle} onChange={(e) => set('seoTitle')(e.target.value)} maxLength={80} placeholder={post.title} />
              <SeoCounter value={post.seoTitle || post.title} limits={SEO_LIMITS.TITLE} />
            </div>
            <div className="form-field">
              <label>Mô tả (đoạn chữ dưới tiêu đề trên Google)</label>
              <textarea rows={3} value={post.description} onChange={(e) => set('description')(e.target.value)} maxLength={200} />
              <SeoCounter value={post.description} limits={SEO_LIMITS.DESC} />
            </div>
            <div className="form-field">
              <label>Đường dẫn bài</label>
              <input value={post.slug} onChange={(e) => { setSlugTouched(true); set('slug')(slugify(e.target.value)); }} />
              <small className="hpa-hint">hsk360.com.vn/bai-viet/<b>{post.slug || slugify(post.title) || '...'}</b> - tự tạo không dấu từ tiêu đề.</small>
            </div>
            <GooglePreview title={`${post.seoTitle || post.title} | HSK 360`} description={post.description} url={`hsk360.com.vn › bai-viet › ${post.slug || slugify(post.title)}`} />
          </div>

          <div className="card">
            <b>Ảnh đại diện</b>
            <div className="hpa-image" style={{ marginTop: 8 }}>
              {post.coverUrl ? <img src={assetUrl(post.coverUrl)} alt="" /> : <span className="hpa-image-empty">Chưa có ảnh</span>}
              <div className="hpa-image-actions">
                <label className="btn-secondary hpa-upload">
                  <ImagePlus size={15} /> {coverBusy ? 'Đang tải...' : post.coverUrl ? 'Đổi ảnh' : 'Tải ảnh lên'}
                  <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={uploadCover} disabled={coverBusy} hidden />
                </label>
                {post.coverUrl && <button type="button" className="btn-danger" onClick={() => set('coverUrl')('')}><Trash2 size={14} /> Bỏ ảnh</button>}
              </div>
            </div>
            <div className="form-field">
              <label>Chú thích ảnh (mô tả ảnh có gì)</label>
              <input value={post.coverAlt} onChange={(e) => set('coverAlt')(e.target.value)} maxLength={200} placeholder="VD: Học viên HSK 360 luyện viết chữ Hán" />
            </div>
            <small className="hpa-hint">Nên dùng ảnh ngang khoảng 1200 x 630 - đẹp khi chia sẻ Facebook/Zalo.</small>
          </div>

          <div className="card">
            <div className="form-field">
              <label>Chuyên mục</label>
              <input value={post.category} onChange={(e) => set('category')(e.target.value)} list="post-cats" placeholder="VD: Kinh nghiệm thi HSK" maxLength={60} />
              <datalist id="post-cats">{categories.map((c) => <option key={c} value={c} />)}</datalist>
            </div>
            <div className="form-field">
              <label>Bài số (thứ tự trong chuyên mục, không bắt buộc)</label>
              <input type="number" min="0" value={post.order ?? ''} onChange={(e) => set('order')(e.target.value)} placeholder="VD: 1" />
              <small className="hpa-hint">Dùng cho chuyên mục kiểu "danh sách đánh số": bài số 1 xếp đầu.</small>
            </div>
            <div className="form-field">
              <label>Tác giả</label>
              <input value={post.author} onChange={(e) => set('author')(e.target.value)} placeholder="VD: Cô Lan - giáo viên HSK 360" maxLength={80} />
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
