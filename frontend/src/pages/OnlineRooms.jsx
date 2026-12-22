import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation, useParams } from 'react-router-dom';
import { CalendarClock, ChevronDown, FileCode2, FileUp, Maximize2, Minimize2, MonitorPlay, MonitorStop, Pencil, PencilLine, RefreshCw, Trash2, LogIn, Users, Video, X } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { assetUrl } from '../utils/assetUrl';
import Whiteboard from '../components/Whiteboard';
import { API_BASE, registerHtmlFrame, sandboxFor } from './HtmlLesson';
import { ResultNotice, useResultSaver } from '../components/ResultSaver';

/* ---------- Bài học HTML của phòng: cô tải lên, mở cho cả lớp cùng xem ---------- */
function RoomLessons({ roomId, isTeacher, pages, reload, onOpen, classDoc, setClassDoc }) {
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const upload = async (files) => {
    const list = [...(files || [])];
    if (!list.length) return;
    setError('');
    for (let i = 0; i < list.length; i += 1) {
      setBusy(`Đang tải lên ${i + 1}/${list.length}: ${list[i].name}`);
      const fd = new FormData();
      fd.append('roomId', roomId);
      fd.append('file', list[i]);
      try { await api.post('/html-pages', fd, { headers: { 'Content-Type': 'multipart/form-data' } }); }
      catch (e) { setError(`${list[i].name}: ${e?.response?.data?.error || 'tải lên thất bại'}`); }
    }
    setBusy('');
    reload();
  };
  const replace = async (p, file) => {
    if (!file) return;
    setBusy(`Đang thay file "${p.title}"...`);
    const fd = new FormData(); fd.append('file', file);
    try { await api.post(`/html-pages/${p.id}/file`, fd, { headers: { 'Content-Type': 'multipart/form-data' } }); }
    catch (e) { setError(e?.response?.data?.error || 'Thay file thất bại'); }
    setBusy(''); reload();
  };
  const rename = async (p) => {
    const title = window.prompt('Tên bài học:', p.title);
    if (!title || !title.trim()) return;
    await api.put(`/html-pages/${p.id}`, { title: title.trim() }); reload();
  };
  const remove = async (p) => {
    if (!window.confirm(`Xoá file "${p.title}" khỏi phòng học?`)) return;
    if (classDoc === p.id) setClassDoc(null);
    await api.delete(`/html-pages/${p.id}`); reload();
  };
  return (
    <div className="room-lessons">
      {isTeacher && (
        <div className="room-upload">
          <label className="btn-primary">
            <FileUp size={17} /> Tải file HTML lên
            <input type="file" accept=".html,.htm,text/html" multiple hidden onChange={(e) => { upload(e.target.files); e.target.value = ''; }} />
          </label>
          <span>Chọn được nhiều file cùng lúc, không giới hạn số file. Học viên trong phòng xem được ngay.</span>
        </div>
      )}
      {busy && <p className="room-busy">{busy}</p>}
      {error && <p className="form-error">{error}</p>}
      {!pages.length && <p className="empty-state">{isTeacher ? 'Phòng chưa có bài học nào. Bấm "Tải file HTML lên" để thêm.' : 'Cô chưa đưa bài học nào lên phòng.'}</p>}
      <ul className="room-lesson-list">
        {pages.map((p, i) => (
          <li key={p.id} className={classDoc === p.id ? 'is-live' : ''}>
            <span className="room-lesson-no">{i + 1}</span>
            <FileCode2 size={20} className="room-lesson-ico" />
            <b>{p.title}</b>
            {classDoc === p.id && <em className="room-lesson-live">Đang mở cho cả lớp</em>}
            <span className="room-lesson-btns">
              <button type="button" className="btn-secondary" onClick={() => onOpen(p.id)}>Xem</button>
              {isTeacher && (classDoc === p.id
                ? <button type="button" className="btn-danger" onClick={() => setClassDoc(null)}><MonitorStop size={15} /> Dừng</button>
                : <button type="button" className="btn-primary" onClick={() => { setClassDoc(p.id); onOpen(p.id); }}><MonitorPlay size={15} /> Mở cho cả lớp</button>)}
              {isTeacher && <>
                <button type="button" className="wb-mini" onClick={() => rename(p)} title="Đổi tên"><PencilLine size={15} /></button>
                <label className="wb-mini" title="Thay file mới"><RefreshCw size={15} /><input type="file" accept=".html,.htm,text/html" hidden onChange={(e) => { replace(p, e.target.files?.[0]); e.target.value = ''; }} /></label>
                <button type="button" className="wb-mini danger" onClick={() => remove(p)} title="Xoá"><Trash2 size={15} /></button>
              </>}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Khung xem 1 file bài học HTML ngay trong phòng (điểm và tiến độ học viên vẫn được lưu). */
function RoomDocViewer({ page, isTeacher, live, onLive, onClose }) {
  const [src, setSrc] = useState('');
  const [error, setError] = useState('');
  const [full, setFull] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const iframeRef = useRef(null);
  const saver = useResultSaver({ source: 'html', testId: page.id, iframeRef });
  useEffect(() => {
    setSrc(''); setError('');
    api.get(`/html-pages/${page.id}/token`)
      .then((r) => setSrc(`${API_BASE}/html-pages/${page.id}/view?token=${encodeURIComponent(r.data.token)}&v=${r.data.version}`))
      .catch(() => setError('Không mở được bài học này.'));
  }, [page.id, reloadKey]);
  useEffect(() => { if (src && iframeRef.current) registerHtmlFrame(iframeRef.current.contentWindow, page.id); }, [src, page.id]);
  const ui = (
    <div className={`room-doc ${full ? 'room-doc-full' : ''}`}>
      <div className="room-doc-bar">
        <b>{page.title}</b>
        {live && !isTeacher && <em className="room-lesson-live">Cô đang mở cho cả lớp</em>}
        <span className="room-doc-btns">
          {isTeacher && (live
            ? <button type="button" className="btn-danger" onClick={() => onLive(false)}><MonitorStop size={15} /> Dừng chiếu cho lớp</button>
            : <button type="button" className="btn-primary" onClick={() => onLive(true)}><MonitorPlay size={15} /> Mở cho cả lớp</button>)}
          <button type="button" className="wb-mini" onClick={() => setReloadKey((k) => k + 1)} title="Tải lại"><RefreshCw size={15} /></button>
          <button type="button" className="wb-mini" onClick={() => setFull((v) => !v)} title={full ? 'Thu nhỏ' : 'Toàn màn hình'}>{full ? <Minimize2 size={15} /> : <Maximize2 size={15} />}</button>
          <button type="button" className="btn-secondary" onClick={onClose}><X size={15} /> Về bảng trắng</button>
        </span>
      </div>
      {error && <p className="empty-state">{error}</p>}
      {!error && !src && <p className="empty-state">Đang mở bài học...</p>}
      {src && <iframe key={src} ref={iframeRef} title={page.title} src={src} sandbox={sandboxFor(src)} allow="autoplay; fullscreen; microphone" className="room-doc-frame" />}
      <ResultNotice saver={saver} />
    </div>
  );
  return full ? createPortal(ui, document.body) : ui;
}

/** Hướng dẫn ngắn, bấm để mở - giống mục "Hướng dẫn giáo viên / học viên" của các trang phòng học online. */
function Guide({ title, steps }) {
  return (
    <details className="room-guide">
      <summary>→ {title} <ChevronDown size={16} /></summary>
      <ol>{steps.map((s, i) => <li key={i}>{s}</li>)}</ol>
    </details>
  );
}

const STUDENT_STEPS = [
  'Đăng nhập bằng tài khoản HSK 360 đã được trung tâm mở khoá học.',
  'Vào mục "Lớp học online", chọn phòng của giáo viên dạy mình, bấm "Vào phòng".',
  'Bấm nút xanh "Vào Google Meet" để nghe và nhìn cô (trên điện thoại sẽ mở ứng dụng Google Meet).',
  'Quay lại trang phòng học để xem bảng trắng. Khi cô cho phép, bạn viết thẳng lên bảng của cô bằng ngón tay, bút hoặc chuột.',
  'Khi cô mở bài học cho cả lớp, màn hình của bạn tự chuyển sang bài đó. Bạn cũng tự xem lại các bài ở tab "Bài học".',
  'Viết sai thì bấm "Hoàn tác". Bấm "Ẩn công cụ" để có chỗ viết rộng hơn, bấm nút tròn ở góc bảng để mở lại.'
];
const TEACHER_STEPS = [
  'Quản trị → "Lớp học online" → bấm "Sửa" ở phòng của mình → dán link Google Meet cố định (meet.google.com → "Cuộc họp mới" → "Tạo cuộc họp để dùng sau" → sao chép link) → Lưu.',
  'Đến giờ học: mở phòng trên web, bấm "Vào Google Meet" để dạy qua video.',
  'Mở bảng trắng ngay trong phòng: chọn nền "Ô chữ" để viết chữ Hán, "Ô vuông" hoặc "Trắng" cho nội dung khác.',
  'Nút "Học viên được viết / Chỉ cô viết" để mở hoặc khoá cho học viên viết lên bảng.',
  'Tab "Bài học": bấm "Tải file HTML lên" (chọn nhiều file cùng lúc được). Bấm "Mở cho cả lớp" để màn hình mọi học viên tự mở đúng bài đó; bấm "Dừng" để cả lớp quay về bảng trắng.',
  'Có thể chia sẻ màn hình bảng trắng hoặc bài học lên Google Meet để học viên chỉ cần xem trong Meet.',
  'Xem ai đã vào lớp: Quản trị → "Lớp học online" → "Điểm danh".'
];

function RoomCard({ r }) {
  return (
    <Link to={`/lop-hoc-online/${r.id}`} className="room-card">
      <div className="room-card-head">{r.name}</div>
      <div className="room-card-img">
        {r.imageUrl ? <img src={assetUrl(r.imageUrl)} alt={r.name} loading="lazy" /> : <span>{(r.teachers[0] || r.name).split(' ').pop().charAt(0)}</span>}
        {r.online > 0 && <em className="room-live"><i /> {r.online} người đang trong phòng</em>}
      </div>
      <div className="room-card-body">
        {r.teachers.length > 0 && <p><Users size={14} /> {r.teachers.join(', ')}</p>}
        {r.schedule && <p><CalendarClock size={14} /> {r.schedule}</p>}
        {r.description && <p className="room-card-desc">{r.description}</p>}
        <span className="btn-primary room-card-btn">Vào phòng</span>
      </div>
    </Link>
  );
}

/** /lop-hoc-online - danh sách phòng học. */
export function OnlineRoomsList() {
  const [rooms, setRooms] = useState(null);
  useEffect(() => {
    document.title = 'Phòng học online - HSK 360';
    api.get('/rooms').then((r) => setRooms(r.data)).catch(() => setRooms([]));
  }, []);
  return (
    <div className="site-wrap free-docs kb">
      <nav className="free-docs-crumb"><Link to="/">Trang chủ</Link> / <span>Lớp học online</span></nav>
      <h1 className="pub-detail-title">Phòng học Online</h1>
      <p className="pub-detail-desc">Học trực tiếp với giáo viên qua Google Meet, kèm bảng trắng dùng chung để cô và trò cùng viết chữ Hán.</p>
      <div className="room-guides">
        <Guide title="Hướng dẫn dành cho Giáo viên quản trị lớp học Online" steps={TEACHER_STEPS} />
        <Guide title="Hướng dẫn Học viên đăng nhập và vào phòng học Online" steps={STUDENT_STEPS} />
      </div>
      {!rooms && <p className="empty-state">Đang tải...</p>}
      {rooms && !rooms.length && <p className="empty-state">Chưa có phòng học online nào. Bạn quay lại sau nhé.</p>}
      <div className="room-grid">{(rooms || []).map((r) => <RoomCard key={r.id} r={r} />)}</div>
    </div>
  );
}

/** /lop-hoc-online/:id - trong phòng: nút vào Google Meet + bảng trắng dùng chung. */
export function OnlineRoomPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const location = useLocation();
  const [room, setRoom] = useState(null);
  const [error, setError] = useState('');
  const [att, setAtt] = useState(null);
  const [tab, setTab] = useState('board'); // board | lessons | doc
  const [docId, setDocId] = useState(null); // file đang xem
  const [classDoc, setClassDocState] = useState(null); // file cô mở cho cả lớp
  const [pages, setPages] = useState([]);
  const control = useRef(null);
  const loadPages = () => api.get('/html-pages', { params: { roomId: id } }).then((r) => setPages(r.data)).catch(() => setPages([]));
  useEffect(() => { if (room) loadPages(); }, [room?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const setClassDoc = (v) => { control.current?.setDoc(v); setClassDocState(v); };
  // Cô mở / dừng 1 bài cho cả lớp -> màn hình học viên tự chuyển theo.
  const onDocChange = (v) => {
    setClassDocState(v);
    if (v) { setDocId(v); setTab('doc'); loadPages(); }
    else if (!room?.isTeacher) setTab((t) => (t === 'doc' ? 'board' : t));
  };

  useEffect(() => {
    if (!user) return;
    setRoom(null); setError('');
    api.get(`/rooms/${id}`).then((r) => { setRoom(r.data); document.title = `${r.data.name} - Phòng học online | HSK 360`; })
      .catch((e) => setError(e?.response?.data?.error || 'Không mở được phòng học'));
  }, [id, user]);

  useEffect(() => {
    if (!room?.isTeacher) return undefined;
    const load = () => api.get(`/rooms/${id}/attendance`).then((r) => setAtt(r.data)).catch(() => {});
    load();
    const t = setInterval(load, 30000);
    return () => clearInterval(t);
  }, [room?.isTeacher, id]);

  // Ghi điểm danh lúc bấm (không chặn việc mở Meet - link mở ngay bằng thẻ <a>).
  const recordJoin = () => { api.post(`/rooms/${id}/join`).catch(() => {}); };

  if (!user) {
    return (
      <div className="site-wrap free-docs kb">
        <nav className="free-docs-crumb"><Link to="/">Trang chủ</Link> / <Link to="/lop-hoc-online">Lớp học online</Link></nav>
        <div className="room-login card">
          <LogIn size={28} />
          <h1>Đăng nhập để vào phòng học</h1>
          <p>Phòng học online dành cho học viên đã đăng ký khoá học tại HSK 360.</p>
          <div className="free-docs-cta-btns">
            <Link to={`/login?next=${encodeURIComponent(location.pathname)}`} className="btn-primary">Đăng nhập</Link>
            <Link to="/login?dang-ky" className="btn-secondary">Đăng ký tài khoản</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="site-wrap free-docs kb room-page">
      <nav className="free-docs-crumb"><Link to="/">Trang chủ</Link> / <Link to="/lop-hoc-online">Lớp học online</Link>{room && <> / <span>{room.name}</span></>}</nav>
      {error && <div className="room-login card"><h1>Chưa vào được phòng</h1><p>{error}</p><Link to="/lop-hoc-online" className="btn-secondary">Xem các phòng khác</Link></div>}
      {!error && !room && <p className="empty-state">Đang mở phòng học...</p>}
      {room && (
        <>
          <div className="room-head">
            <div>
              <h1 className="pub-detail-title">{room.name}</h1>
              <p className="pub-detail-desc">
                {room.teachers.length > 0 && <>👩‍🏫 {room.teachers.join(', ')}</>}
                {room.schedule && <> · <CalendarClock size={14} /> {room.schedule}</>}
              </p>
              {room.description && <p className="pub-detail-desc">{room.description}</p>}
            </div>
            {room.meetUrl
              ? <a href={room.meetUrl} target="_blank" rel="noopener noreferrer" className="room-meet" onClick={recordJoin}><Video size={22} /> Vào Google Meet</a>
              : <span className="room-meet room-meet-off"><Video size={22} /> {room.isTeacher ? 'Chưa gắn link Meet' : 'Cô chưa mở phòng Meet'}</span>}
          </div>
          {room.isTeacher && !room.meetUrl && (
            <p className="room-hint"><Pencil size={14} /> Vào <Link to="/admin/online-rooms">Quản trị → Lớp học online</Link> để dán link Google Meet cho phòng này.</p>
          )}

          <div className="room-tabs">
            <button type="button" className={tab === 'board' ? 'on' : ''} onClick={() => setTab('board')}><Pencil size={16} /> Bảng trắng</button>
            <button type="button" className={tab !== 'board' ? 'on' : ''} onClick={() => setTab(docId && tab !== 'lessons' ? 'doc' : 'lessons')}><FileCode2 size={16} /> Bài học ({pages.length})</button>
            {classDoc && tab !== 'doc' && (
              <button type="button" className="room-tab-live" onClick={() => { setDocId(classDoc); setTab('doc'); }}><MonitorPlay size={16} /> Cô đang mở bài - bấm để xem</button>
            )}
          </div>
          {tab === 'lessons' && (
            <RoomLessons roomId={room.id} isTeacher={room.isTeacher} pages={pages} reload={loadPages}
              onOpen={(pid) => { setDocId(pid); setTab('doc'); }} classDoc={classDoc} setClassDoc={setClassDoc} />
          )}
          {tab === 'doc' && docId && pages.find((p) => p.id === docId) && (
            <RoomDocViewer page={pages.find((p) => p.id === docId)} isTeacher={room.isTeacher} live={classDoc === docId}
              onLive={(on) => setClassDoc(on ? docId : null)} onClose={() => setTab('board')} />
          )}
          {/* Bảng trắng luôn chạy ngầm để không lỡ nét cô viết và lệnh mở bài của cô. */}
          <div style={{ display: tab === 'board' ? 'block' : 'none' }}>
            <Whiteboard roomId={room.id} isTeacher={room.isTeacher} me={room.me} onDocChange={onDocChange} controlRef={control} />
          </div>

          {room.isTeacher && att && (
            <section className="room-att card">
              <h2>Điểm danh hôm nay ({att.rows.length} học viên)</h2>
              {!att.rows.length && <p className="empty-state">Chưa có học viên nào bấm "Vào Google Meet" hôm nay.</p>}
              <ul>{att.rows.map((a, i) => <li key={i}><b>{a.name}</b> <span>vào lúc {new Date(a.firstAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}{a.times > 1 ? ` · vào ${a.times} lần` : ''}</span></li>)}</ul>
            </section>
          )}
          <div className="room-guides">
            <Guide title="Cách học trong phòng" steps={room.isTeacher ? TEACHER_STEPS : STUDENT_STEPS} />
          </div>
        </>
      )}
    </div>
  );
}
