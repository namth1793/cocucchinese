import { useEffect, useMemo, useRef, useState } from 'react';
import { Download, ExternalLink, FileText, Pencil, Sparkles, Trash2, Upload } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import { fetchAuthFile, openAuthFile } from '../../utils/openAuthFile';
import { extractBook, extractKind, extractPreview } from '../../utils/bookExtract';
import { BOOK_CATEGORIES, guessCategory } from '../../utils/bookCategory';
import { refreshPublicSite } from '../../utils/publicSite';
import CourseCover from '../../components/CourseCover';
import CoverEditor from '../../components/CoverEditor';

const ACCEPT = '.pdf,.jpg,.jpeg,.png,.webp,.epub,.mobi,.azw3,.djvu,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,.zip,.rar,.7z,.mp3,.m4a,.wav,.mp4';
// Mặc định coi là sách có bản quyền: chỉ cho đọc thử 10 trang (tài liệu tự soạn thì bỏ tick để cho tải).
const EMPTY = { title: '', author: '', category: '', note: '', description: '', downloadUrl: '', showOnHome: true, needContact: false, previewOnly: true, previewCount: 10 };

function fileSize(bytes) {
  if (!bytes) return '—';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
const fileExt = (name) => (name || '').split('.').pop().toUpperCase();
const SOURCE_LABEL = { pdf: 'trang 1 của file PDF', pptx: 'slide 1 của file PowerPoint', image: 'ảnh chụp sách' };
const postLink = (id) => `/admin/posts?sua=${id}`;
/** Dữ liệu gửi máy chủ để viết bài giới thiệu (chữ + ảnh vài trang đầu). */
const introBody = (ex, replace) => (ex ? { kind: ex.kind, text: ex.text, images: ex.images, pages: ex.pages, replace } : { replace });
/** Danh mục chuẩn trước (đúng thứ tự khoá học), danh mục tự gõ thêm xếp sau. */
const catRank = (c) => { const i = BOOK_CATEGORIES.indexOf(c); return i < 0 ? 999 : i; };
const sortCats = (list) => [...list].sort((a, b) => catRank(a) - catRank(b) || a.localeCompare(b, 'vi'));
/** Dữ liệu cho CourseCover/CoverEditor (chưa có bìa thì khung màu ghi "SÁCH"). */
const coverOf = (b) => ({ id: b.id, name: b.title, code: 'SÁCH', coverUrl: b.coverUrl || null });
const toForm = (b) => ({
  title: b.title || '', author: b.author || '', category: b.category || '', note: b.note || '',
  description: b.description || '', downloadUrl: b.downloadUrl || '', showOnHome: b.showOnHome === true, needContact: b.needContact === true,
  previewOnly: b.previewOnly === true, previewCount: b.previewCount || 10
});
/** Gửi ảnh các trang đọc thử lên máy chủ -> sách đã cập nhật. */
async function uploadPreview(bookId, blobs) {
  const body = new FormData();
  blobs.forEach((b, i) => body.append('files', new File([b], `trang-${i + 1}.jpg`, { type: 'image/jpeg' })));
  return (await api.post(`/library/${bookId}/preview`, body)).data;
}

/** Các ô thông tin sách - dùng chung cho form tải lên và form sửa. */
function BookFields({ value, onChange, categories }) {
  const set = (k) => (e) => onChange({ ...value, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  return (
    <>
      <div className="admin-form-row">
        <div className="form-field"><label>Tên sách</label><input value={value.title} onChange={set('title')} placeholder="VD: Giáo trình chuẩn HSK 1" maxLength={200} /></div>
        <div className="form-field"><label>Tác giả / NXB</label><input value={value.author} onChange={set('author')} maxLength={160} /></div>
      </div>
      <div className="form-field">
        <label>Giới thiệu sách</label>
        <textarea rows={4} value={value.description} onChange={set('description')} maxLength={4000} placeholder="Tổng quan nội dung sách, dành cho ai, có gì bên trong... (hiện trên trang chủ)" />
      </div>
      <div className="admin-form-row">
        <div className="form-field">
          <label>Link tải sách (không bắt buộc)</label>
          <input type="url" value={value.downloadUrl} onChange={set('downloadUrl')} placeholder="https://drive.google.com/..." maxLength={1000} />
          <small className="lib-muted">Dùng khi không tải file lên (VD: sách để trên Google Drive). Có file thì học viên tải file.</small>
        </div>
        <div className="form-field">
          <label>Danh mục</label>
          <input value={value.category} onChange={set('category')} list="lib-categories" placeholder="Sách HSK, Sách giao tiếp hoặc Sách cho trẻ em" maxLength={80} />
          <datalist id="lib-categories">{categories.map((c) => <option key={c} value={c} />)}</datalist>
        </div>
      </div>
      <div className="form-field"><label>Ghi chú nội bộ</label><input value={value.note} onChange={set('note')} maxLength={1000} placeholder="Chỉ quản trị viên/giáo viên thấy" /></div>
      <label className="lib-check">
        <input type="checkbox" checked={value.showOnHome} onChange={set('showOnHome')} />
        <span><b>Hiện công khai - tải miễn phí</b>: hiện ở trang <b>Tài liệu miễn phí</b> (/tai-lieu) và mục Kho tài liệu trên trang chủ, ai cũng tải được (không cần đăng nhập)</span>
      </label>
      <div className="lib-check lib-check-preview">
        <input type="checkbox" id="lib-preview-only" checked={value.previewOnly} onChange={set('previewOnly')} />
        <label htmlFor="lib-preview-only"><b>Sách có bản quyền - chỉ cho đọc thử</b> (giáo trình, sách của nhà xuất bản): khách chỉ đọc
          {' '}<input type="number" min={1} max={30} value={value.previewCount} onChange={set('previewCount')} aria-label="Số trang đọc thử" disabled={!value.previewOnly} />{' '}
          trang đầu ngay trên web, <b>không tải về</b>. Bỏ tick với tài liệu trung tâm tự soạn để khách tải được.</label>
      </div>
      <label className="lib-check">
        <input type="checkbox" checked={value.needContact} onChange={set('needContact')} />
        <span><b>Tài liệu "xịn" - cần để lại Zalo</b>: khách nhập tên + số Zalo/điện thoại mới tải hoặc đọc được. Thông tin của khách vào mục <b>Đăng ký tư vấn</b> để trung tâm gọi lại</span>
      </label>
    </>
  );
}

/** Kho tài liệu: cất file sách; sách được tick "Hiện trên trang chủ" thì học viên/khách tải được ở trang chủ. */
export default function AdminLibrary() {
  const [items, setItems] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [file, setFile] = useState(null);
  const [cover, setCover] = useState(null);
  const [progress, setProgress] = useState(null);
  const [error, setError] = useState('');
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('');
  const [editing, setEditing] = useState(null);
  // Tự đọc file sách: ảnh bìa lấy từ trang/slide đầu + chữ cho AI viết bài giới thiệu.
  const [extracted, setExtracted] = useState(null);
  const [reading, setReading] = useState(false);
  const [autoCover, setAutoCover] = useState(false);
  const [writeIntro, setWriteIntro] = useState(true);
  const [notice, setNotice] = useState(null); // { text, postId, warn }
  const [bookBusy, setBookBusy] = useState(''); // việc đang làm ở form sửa sách
  const pickSeq = useRef(0);
  const [autoCat, setAutoCat] = useState(''); // danh mục tự đoán (admin sửa thì thôi)
  const manualCover = useRef(false);
  const noticeRef = useRef(null);
  useEffect(() => { if (notice) noticeRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, [notice]);
  const autoCatRef = useRef(''); // admin tự chọn ảnh bìa -> không ghi đè bằng ảnh tự lấy
  const fileInput = useRef(null);
  const coverInput = useRef(null);
  const coverPreview = useMemo(() => (cover ? URL.createObjectURL(cover) : ''), [cover]);
  useEffect(() => () => coverPreview && URL.revokeObjectURL(coverPreview), [coverPreview]);

  useEffect(() => {
    api.get('/library').then((r) => setItems(r.data)).catch(() => setItems([]));
  }, []);

  const categories = useMemo(
    () => sortCats(new Set([...BOOK_CATEGORIES, ...(items || []).map((b) => b.category).filter(Boolean)])),
    [items]
  );
  const shown = (items || []).filter((b) => {
    const term = q.trim().toLowerCase();
    const hay = `${b.title} ${b.author} ${b.note} ${b.description || ''} ${b.originalName || ''}`.toLowerCase();
    return (!cat || b.category === cat) && (!term || hay.includes(term));
  });

  const replaceItem = (data) => {
    setItems((list) => list.map((b) => (b.id === data.id ? data : b)));
    refreshPublicSite();
  };

  const baseName = (f) => (f ? f.name.replace(/\.[^.]+$/, '') : '');
  const pick = async (f) => {
    if (!f) return;
    // Tên sách đang trống hoặc vẫn là tên tự điền từ file trước -> thay bằng tên file mới.
    setForm((x) => (!x.title || x.title === baseName(file) ? { ...x, title: baseName(f) } : x));
    // Tự xếp danh mục theo tên file (HSK 1-6, HSKK, YCT 1-6, Sách giao tiếp) nếu admin chưa chọn.
    const applyCat = (guess) => guess && setForm((x) => {
      if (x.category && x.category !== autoCatRef.current) return x;
      autoCatRef.current = guess;
      setAutoCat(guess);
      return { ...x, category: guess };
    });
    applyCat(guessCategory(f.name));
    setFile(f);
    setError('');
    setExtracted(null);
    if (autoCover) { setCover(null); setAutoCover(false); }
    if (!extractKind(f.name)) return;
    const seq = ++pickSeq.current;
    setReading(true);
    try {
      const ex = await extractBook(f);
      if (seq !== pickSeq.current || !ex) return;
      setExtracted(ex);
      if (!autoCatRef.current) applyCat(guessCategory(ex.text.slice(0, 3000)));
      // Chưa tự chọn ảnh bìa -> dùng trang/slide đầu (hoặc chính ảnh chụp sách) làm bìa.
      if (ex.cover && !manualCover.current) {
        setCover(new File([ex.cover], 'bia-sach.jpg', { type: 'image/jpeg' }));
        setAutoCover(true);
      }
    } catch (err) {
      console.warn('[doc-sach]', err);
      if (seq === pickSeq.current) setError('Không tự đọc được file này (file hỏng hoặc có mật khẩu) - bạn chọn ảnh bìa bằng tay nhé.');
    } finally {
      if (seq === pickSeq.current) setReading(false);
    }
  };
  const pickCover = (f) => {
    if (!f) return;
    if (!f.type.startsWith('image/')) { setError('Ảnh bìa phải là file ảnh (JPG, PNG, WEBP).'); return; }
    if (f.size > 15 * 1024 * 1024) { setError('Ảnh bìa quá lớn (tối đa 15MB).'); return; }
    setCover(f);
    setAutoCover(false);
    manualCover.current = true;
    setError('');
  };

  /** Gọi máy chủ viết bài giới thiệu (nháp). Trả kết quả hoặc null nếu người dùng huỷ. */
  const requestIntro = async (bookId, ex, replace = false) => {
    try {
      return (await api.post(`/library/${bookId}/intro`, introBody(ex, replace))).data;
    } catch (err) {
      const d = err?.response?.data;
      if (err?.response?.status === 409 && d?.postId && !replace && !/đã đăng/.test(d.error || '')) {
        if (!window.confirm('Sách này đã có bài giới thiệu (bản nháp). Viết lại sẽ thay nội dung bản nháp cũ. Viết lại?')) return null;
        return requestIntro(bookId, ex, true);
      }
      throw err;
    }
  };
  const introNotice = (r) => ({
    postId: r.postId,
    slug: r.published ? r.slug : '',
    warn: !r.ai,
    text: r.ai
      ? 'AI đã viết và ĐĂNG bài giới thiệu sách. Muốn sửa thì bấm "Sửa bài" - sửa xong bấm Lưu là trang web cập nhật ngay.'
      : r.aiError
        ? `AI đang lỗi (${r.aiError}) nên đã tạo bài khung có sẵn - chỗ [cần bổ sung] bạn điền thêm.`
        : 'Đã tạo bài giới thiệu khung (bản nháp) - chỗ [cần bổ sung] bạn điền thêm. Muốn AI tự viết: đặt OPENAI_API_KEY trên Railway.'
  });

  /** Sách đã có trong kho: tải file về trình duyệt để đọc lại (lấy bìa / cho AI đọc). */
  const readStoredBook = async (b) => {
    if (!b.fileUrl || !extractKind(b.originalName || '')) return null;
    return extractBook(await fetchAuthFile(`/api/library/${b.id}/file`, b.originalName));
  };
  const coverFromFile = async (b) => {
    setBookBusy('cover');
    try {
      const ex = await readStoredBook(b);
      if (!ex?.cover) { window.alert('Không lấy được ảnh từ file này. Bạn tải ảnh bìa lên bằng tay nhé.'); return; }
      const body = new FormData();
      body.append('file', new File([ex.cover], 'bia-sach.jpg', { type: 'image/jpeg' }));
      replaceItem((await api.post(`/library/${b.id}/cover`, body)).data);
    } catch (err) {
      window.alert(err?.response?.data?.error || err.message || 'Lấy ảnh bìa thất bại');
    } finally {
      setBookBusy('');
    }
  };
  const previewFromFile = async (b, count) => {
    setBookBusy('preview');
    try {
      const file = await fetchAuthFile(`/api/library/${b.id}/file`, b.originalName);
      const pages = await extractPreview(file, Number(count) || 10);
      if (!pages.length) { window.alert('Không lấy được trang nào từ file này.'); return; }
      replaceItem(await uploadPreview(b.id, pages));
    } catch (err) {
      window.alert(err?.response?.data?.error || err.message || 'Tạo trang đọc thử thất bại');
    } finally {
      setBookBusy('');
    }
  };
  const writeIntroFor = async (b) => {
    setBookBusy('intro');
    try {
      const ex = await readStoredBook(b).catch(() => null);
      const r = await requestIntro(b.id, ex);
      if (!r) return;
      replaceItem(r.book);
      setNotice(introNotice(r));
    } catch (err) {
      const d = err?.response?.data;
      if (d?.postId) setNotice({ text: d.error, postId: d.postId, warn: true });
      else window.alert(d?.error || 'Viết bài thất bại');
    } finally {
      setBookBusy('');
    }
  };

  const upload = async (e) => {
    e.preventDefault();
    if (!file && !form.downloadUrl.trim()) { setError('Vui lòng chọn file sách hoặc nhập link tải sách'); return; }
    if (!file && !form.title.trim()) { setError('Vui lòng nhập tên sách'); return; }
    setError('');
    setNotice(null);
    setProgress(0);
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, String(v)));
    if (file) fd.append('file', file);
    try {
      let { data } = await api.post('/library', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (ev) => ev.total && setProgress(Math.round((ev.loaded / ev.total) * 100))
      });
      if (cover) {
        const body = new FormData();
        body.append('file', cover);
        try {
          data = (await api.post(`/library/${data.id}/cover`, body)).data;
        } catch (err) {
          window.alert(`Đã lưu sách nhưng tải ảnh bìa thất bại: ${err?.response?.data?.error || 'lỗi không xác định'}. Bấm sửa sách để thử lại.`);
        }
      }
      if (form.previewOnly && file && extractKind(file.name)) {
        try {
          const pages = await extractPreview(file, Number(form.previewCount) || 10);
          if (pages.length) data = await uploadPreview(data.id, pages);
        } catch (err) {
          console.warn('[doc-thu]', err);
          window.alert('Đã lưu sách nhưng chưa tạo được trang đọc thử. Bấm sửa sách -> "Tạo trang đọc thử" để thử lại.');
        }
      }
      if (writeIntro) {
        setProgress(100);
        try {
          const r = await requestIntro(data.id, extracted);
          if (r) { data = r.book; setNotice(introNotice(r)); }
        } catch (err) {
          setNotice({ text: `Đã lưu sách nhưng chưa viết được bài giới thiệu: ${err?.response?.data?.error || 'lỗi không xác định'}. Bấm sửa sách để thử lại.`, warn: true });
        }
      }
      setItems((list) => [data, ...(list || [])]);
      refreshPublicSite();
      setForm(EMPTY);
      setFile(null);
      setCover(null);
      setAutoCover(false);
      manualCover.current = false;
      autoCatRef.current = '';
      setAutoCat('');
      setExtracted(null);
      if (fileInput.current) fileInput.current.value = '';
      if (coverInput.current) coverInput.current.value = '';
    } catch (err) {
      setError(err?.response?.data?.error || 'Tải file lên thất bại');
    } finally {
      setProgress(null);
    }
  };

  const saveEdit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.put(`/library/${editing.id}`, editing.form);
      replaceItem(data);
      setEditing(null);
    } catch (err) {
      window.alert(err?.response?.data?.error || 'Lưu thất bại');
    }
  };

  const remove = async (b) => {
    if (!window.confirm(`Xoá "${b.title}" khỏi kho tài liệu?`)) return;
    await api.delete(`/library/${b.id}`);
    setItems((list) => list.filter((x) => x.id !== b.id));
    refreshPublicSite();
  };

  const uploading = progress !== null;
  const editingBook = editing && (items || []).find((b) => b.id === editing.id);

  return (
    <div className="lib">
      <h2 style={{ marginTop: 0 }}>Kho tài liệu</h2>
      <p className="page-sub">
        Nơi cất file sách (giáo trình, sách bài tập, đề thi, audio kèm sách...). Sách được tick <b>Hiện trên trang chủ</b> sẽ hiện
        ở mục "Kho tài liệu" của trang chủ kèm ảnh bìa, giới thiệu và nút tải về cho học viên; sách không tick chỉ quản trị viên và giáo viên thấy.
      </p>

      {editingBook && (
        <form className="admin-form lib-upload lib-editor" onSubmit={saveEdit}>
          <h3 style={{ margin: 0 }}>Sửa sách: {editingBook.title}</h3>
          <CoverEditor
            level={coverOf(editingBook)} label="Ảnh bìa sách" endpoint={`/library/${editingBook.id}/cover`}
            onChanged={replaceItem}
          />
          <div className="lib-intro-tools">
            {editingBook.fileUrl && extractKind(editingBook.originalName || '') && (
              <button type="button" className="btn-secondary" disabled={!!bookBusy} onClick={() => coverFromFile(editingBook)}>
                {bookBusy === 'cover' ? 'Đang đọc file...' : 'Lấy ảnh bìa từ trang đầu của file'}
              </button>
            )}
            {editingBook.fileUrl && extractKind(editingBook.originalName || '') && (
              <button type="button" className="btn-secondary" disabled={!!bookBusy} onClick={() => previewFromFile(editingBook, editing.form.previewCount)}>
                {bookBusy === 'preview' ? 'Đang tạo trang đọc thử...' : `Tạo ${Number(editing.form.previewCount) || 10} trang đọc thử${editingBook.previewUrls?.length ? ` (đang có ${editingBook.previewUrls.length})` : ''}`}
              </button>
            )}
            {editingBook.introPostId && <Link className="btn-secondary" to={postLink(editingBook.introPostId)}><FileText size={14} /> Mở bài giới thiệu</Link>}
            <button type="button" className="btn-secondary" disabled={!!bookBusy} onClick={() => writeIntroFor(editingBook)}>
              <Sparkles size={14} /> {bookBusy === 'intro' ? 'Đang viết bài...' : editingBook.introPostId ? 'Viết lại bài giới thiệu' : 'Viết bài giới thiệu'}
            </button>
          </div>
          <BookFields value={editing.form} onChange={(f) => setEditing({ ...editing, form: f })} categories={categories} />
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="submit" className="btn-primary">Lưu thay đổi</button>
            <button type="button" className="btn-secondary" onClick={() => setEditing(null)}>Đóng</button>
          </div>
        </form>
      )}

      {notice && (
        <div ref={noticeRef} className={`lib-notice ${notice.warn ? 'is-warn' : ''}`} role="status">
          <Sparkles size={18} />
          <span>{notice.text}</span>
          {notice.slug && <a className="btn-secondary" href={`/bai-viet/${notice.slug}`} target="_blank" rel="noopener noreferrer">Xem bài trên web</a>}
          {notice.postId && <Link className="btn-primary" to={postLink(notice.postId)}>{notice.slug ? 'Sửa bài' : 'Mở bài để sửa'}</Link>}
          <button type="button" className="lib-notice-x" onClick={() => setNotice(null)} aria-label="Đóng">×</button>
        </div>
      )}

      <form className="admin-form lib-upload" onSubmit={upload}>
        <div className="lib-upload-top">
          <label
            className={`lib-drop ${file ? 'has-file' : ''}`}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); pick(e.dataTransfer.files?.[0]); }}
          >
            <input ref={fileInput} type="file" accept={ACCEPT} onChange={(e) => pick(e.target.files?.[0])} disabled={uploading} />
            <Upload size={22} />
            {file
              ? <span><b>{file.name}</b> · {fileSize(file.size)}</span>
              : <span><b>Chọn file sách</b> hoặc kéo thả vào đây<br /><small>PDF, PowerPoint, ảnh chụp sách, EPUB, Word, Excel, ZIP/RAR, audio · tối đa 500MB</small></span>}
          </label>
          <label className="lib-cover-pick" title="Chọn ảnh bìa sách">
            <input ref={coverInput} type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={(e) => pickCover(e.target.files?.[0])} disabled={uploading} hidden />
            {coverPreview
              ? <span className="cover-frame cover-thumb"><img src={coverPreview} alt="Ảnh bìa đã chọn" /></span>
              : <span className="cover-frame cover-thumb cover-fallback lib-cover-empty">+ Ảnh bìa</span>}
            <small>{reading ? 'Đang lấy ảnh bìa...' : cover ? (autoCover ? 'Tự lấy từ file · bấm để đổi' : 'Đổi ảnh bìa') : 'Ảnh bìa (JPG/PNG, dọc ~4:5)'}</small>
          </label>
        </div>
        {autoCover && extracted && (
          <p className="lib-auto-note"><Sparkles size={14} /> Ảnh bìa tự lấy từ <b>{SOURCE_LABEL[extracted.kind]}</b>{extracted.pages ? ` (file có ${extracted.pages} ${extracted.kind === 'pptx' ? 'slide' : 'trang'})` : ''}. Không ưng thì bấm vào ảnh để chọn ảnh khác.</p>
        )}
        <BookFields value={form} onChange={setForm} categories={categories} />
        {autoCat && form.category === autoCat && (
          <p className="lib-auto-note"><Sparkles size={14} /> Tự xếp vào loại <b>{autoCat}</b> theo tên / nội dung sách. Sai thì sửa ở ô <b>Danh mục</b>.</p>
        )}
        <label className="lib-check lib-check-ai">
          <input type="checkbox" checked={writeIntro} onChange={(e) => setWriteIntro(e.target.checked)} />
          <span><Sparkles size={14} /> <b>Tự viết và đăng bài giới thiệu sách</b> (giống các bài giới thiệu sách trên trang tiếng Trung): tổng quan, nội dung, dành cho ai, cách học, link tải.
            AI viết xong là <b>đăng luôn</b> ở mục <b>Viết bài</b> (ảnh bìa sách làm ảnh đại diện), bạn sửa lại bất cứ lúc nào. Chưa có AI thì chỉ tạo bài khung để <b>nháp</b>.</span>
        </label>
        {error && <div className="form-error">{error}</div>}
        {uploading && (
          <div className="lib-progress" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
            <span style={{ width: `${progress}%` }} /><em>{progress < 100 ? `Đang tải lên ${progress}%` : writeIntro ? 'Đang lưu và viết bài giới thiệu...' : 'Đang lưu...'}</em>
          </div>
        )}
        <div><button type="submit" className="btn-primary" disabled={uploading || reading}>{uploading ? 'Đang tải lên...' : '+ Thêm vào kho'}</button></div>
      </form>


      <div className="lib-filter">
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm theo tên sách, tác giả, giới thiệu..." aria-label="Tìm tài liệu" />
        <select value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Lọc danh mục">
          <option value="">Mọi danh mục ({items?.length || 0})</option>
          {categories.map((c) => <option key={c} value={c}>{c} ({(items || []).filter((b) => b.category === c).length})</option>)}
        </select>
      </div>

      {items === null && <p className="empty-state">Đang tải...</p>}
      {items && items.length === 0 && <p className="empty-state">Kho chưa có tài liệu nào. Tải file sách đầu tiên ở khung phía trên.</p>}
      {items && items.length > 0 && shown.length === 0 && <p className="empty-state">Không tìm thấy tài liệu phù hợp.</p>}
      {shown.length > 0 && (
        <div style={{ overflowX: 'auto' }}>
          <table className="admin-table lib-table">
            <thead>
              <tr><th>Bìa</th><th>Tên sách</th><th>Trang chủ</th><th>File / link</th><th>Ngày tải</th><th /></tr>
            </thead>
            <tbody>
              {shown.map((b) => (
                <tr key={b.id} className={editing?.id === b.id ? 'is-editing' : ''}>
                  <td><CourseCover course={coverOf(b)} className="lib-thumb" /></td>
                  <td>
                    <b>{b.title}</b>
                    {(b.author || b.category) && <><br /><small className="lib-muted">{[b.author, b.category].filter(Boolean).join(' · ')}</small></>}
                    {b.description && <><br /><small className="lib-muted lib-desc">{b.description}</small></>}
                    {b.note && <><br /><small className="lib-muted">Ghi chú: {b.note}</small></>}
                    {b.introPostId && <><br /><Link className="lib-intro-link" to={postLink(b.introPostId)}><FileText size={13} /> Bài giới thiệu</Link></>}
                  </td>
                  <td>
                    {b.showOnHome ? <span className="lib-badge is-on">Đang hiện</span> : <span className="lib-badge">Nội bộ</span>}
                    {b.previewOnly && <><br /><span className="lib-badge" title="Sách có bản quyền: khách chỉ đọc thử">{b.previewUrls?.length ? `Đọc thử ${b.previewUrls.length} trang` : 'Đọc thử: chưa có trang'}</span></>}
                  </td>
                  <td style={{ whiteSpace: 'nowrap' }}>
                    {b.fileUrl
                      ? <><span className="lib-ext">{fileExt(b.originalName)}</span> {fileSize(b.size)}</>
                      : <span className="lib-ext">LINK</span>}
                  </td>
                  <td style={{ whiteSpace: 'nowrap' }}>{new Date(b.createdAt).toLocaleDateString('vi-VN')}{b.uploadedByName && <><br /><small className="lib-muted">{b.uploadedByName}</small></>}</td>
                  <td className="lib-actions">
                    {b.fileUrl
                      ? <button type="button" className="btn-secondary" onClick={() => openAuthFile(b.fileUrl, b.originalName)} title="Mở / tải về"><Download size={14} /> Mở</button>
                      : b.downloadUrl && <a className="btn-secondary" href={b.downloadUrl} target="_blank" rel="noopener noreferrer" title="Mở link tải"><ExternalLink size={14} /> Mở</a>}
                    <button
                      type="button" className="btn-secondary" aria-label="Sửa" title="Sửa ảnh bìa, giới thiệu, link tải"
                      onClick={() => { setEditing({ id: b.id, form: toForm(b) }); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                    ><Pencil size={14} /></button>
                    <button type="button" className="btn-danger" onClick={() => remove(b)} aria-label="Xoá" title="Xoá"><Trash2 size={14} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
