import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowLeft, ChevronRight, FolderOpen, Lock, Search } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import '../styles/grammar.css';

const HANZI = /[\u3400-\u9fff]+/;
const plain = (t) => String(t || '').normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/gi, 'd').toLowerCase();
const matches = (l, q) => plain(`${l.title} ${l.grammar?.formula || ''} ${l.grammar?.use || ''}`).includes(plain(q));
const folderTitle = (f) => `${f.name} tiếng Trung: danh sách điểm ngữ pháp | HSK 360`;

/** Gom bài theo nhóm (giữ thứ tự bài); bài admin tự thêm chưa có nhóm thì vào "Bài khác". */
function groupLessons(lessons) {
  const groups = [];
  lessons.forEach((l) => {
    const name = l.grammar?.group || 'Bài khác';
    const g = groups.find((x) => x.name === name);
    if (g) g.lessons.push(l); else groups.push({ name, lessons: [l] });
  });
  return groups;
}

/** 1 điểm ngữ pháp: tên, cấu trúc, câu ví dụ. Bài đang khoá thì dẫn tới trang đăng ký của thư mục. */
function PointRow({ lesson, folder }) {
  const g = lesson.grammar || {};
  const to = lesson.open ? `/lessons/${lesson.id}${lesson.htmlOnly ? '/html' : ''}` : `/courses/${folder.id}`;
  return (
    <li>
      <Link to={to} className={`gp-row ${lesson.ready ? '' : 'is-waiting'}`}>
        <span className="gp-num">{lesson.order}</span>
        <span className="gp-body">
          <span className="gp-title">{lesson.title}</span>
          {g.formula && <span className="gp-formula">{g.formula}</span>}
          {g.example && <span className="gp-example"><span lang="zh">{g.example}</span> {g.meaning}</span>}
        </span>
        {!lesson.ready && <span className="gp-tag">Chờ file</span>}
        {!lesson.open && <Lock size={15} className="gp-go" aria-label="Cần mở khoá" />}
        {lesson.open && <ChevronRight size={18} className="gp-go" aria-hidden="true" />}
      </Link>
    </li>
  );
}

function FolderCard({ folder }) {
  // Vài điểm tiêu biểu: chữ Hán đầu tiên trong tên của mỗi bài.
  const keys = [...new Set(folder.lessons.map((l) => (l.title.match(HANZI) || [])[0]).filter(Boolean))].slice(0, 6);
  return (
    <Link to={`/ngu-phap/${folder.slug}`} className="gp-folder">
      <span className="gp-folder-head"><FolderOpen size={22} aria-hidden="true" /> <b>{folder.name}</b></span>
      <span className="gp-folder-count">{folder.lessons.length} bài</span>
      <span className="gp-folder-keys" lang="zh">{keys.map((k) => <span key={k}>{k}</span>)}</span>
    </Link>
  );
}

/** /ngu-phap = chọn thư mục theo cấp HSK; /ngu-phap/:slug = các điểm ngữ pháp của 1 cấp. */
export default function GrammarFolders() {
  const { slug } = useParams();
  const { user } = useAuth();
  const [folders, setFolders] = useState(null);
  const [error, setError] = useState(false);
  const [q, setQ] = useState('');
  const staff = !!user && (user.role === 'admin' || user.role === 'teacher');

  useEffect(() => {
    api.get('/courses/grammar').then((r) => setFolders(r.data.folders)).catch(() => setError(true));
  }, [user?.id]);

  // Học viên chỉ thấy thư mục đã có bài; quản trị / giáo viên thấy đủ.
  const shown = useMemo(() => (folders || []).filter((f) => f.lessons.length || staff), [folders, staff]);
  const folder = slug ? shown.find((f) => f.slug === slug) : null;
  const term = q.trim();
  const scope = folder ? [folder] : shown;
  const found = term ? scope.map((f) => ({ f, lessons: f.lessons.filter((l) => matches(l, term)) })).filter((x) => x.lessons.length) : [];
  const waiting = scope.reduce((n, f) => n + f.lessons.filter((l) => !l.ready).length, 0);

  useEffect(() => { setQ(''); }, [slug]);
  useEffect(() => {
    document.title = folder ? folderTitle(folder) : 'Ngữ pháp tiếng Trung theo cấp độ HSK 1–6 | HSK 360';
  }, [folder]);

  if (error) return <p className="empty-state">Không tải được danh sách ngữ pháp, vui lòng thử lại.</p>;
  if (!folders) return <p className="empty-state">Đang tải...</p>;
  if (slug && !folder) return <Navigate to="/ngu-phap" replace />;

  return (
    <div className="gp">
      {folder && <Link to="/ngu-phap" className="top-back-link"><ArrowLeft size={14} aria-hidden="true" /> Tất cả thư mục ngữ pháp</Link>}
      <h1 className="page-title">{folder ? folder.name : 'Ngữ pháp tiếng Trung theo HSK'}</h1>
      <p className="gp-lead">
        {folder ? `${folder.lessons.length} bài, xếp theo thứ tự nên học.` : 'Chọn cấp độ của bạn. Mỗi điểm ngữ pháp là một bài riêng.'}
      </p>

      {folder && shown.length > 1 && (
        <nav className="gp-levels" aria-label="Chọn cấp HSK">
          {shown.map((f) => (
            <Link key={f.id} to={`/ngu-phap/${f.slug}`} className={f.id === folder.id ? 'is-on' : ''} aria-current={f.id === folder.id ? 'page' : undefined}>
              {f.name.replace(/^Ngữ pháp\s+/i, '')}
            </Link>
          ))}
        </nav>
      )}

      {staff && waiting > 0 && (
        <p className="gp-staff">
          Chỉ quản trị và giáo viên thấy {waiting} bài &quot;Chờ file&quot;. Tải file HTML lên thì bài tự hiện với học viên.
          {folder && <> <Link to={`/admin/levels/${folder.id}`}>Tải file cho {folder.name}</Link></>}
        </p>
      )}

      {shown.length > 0 && (
        <label className="gp-search">
          <Search size={17} aria-hidden="true" />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm bài, ví dụ: 了, so sánh" aria-label="Tìm điểm ngữ pháp" />
        </label>
      )}

      {shown.length === 0 && <p className="empty-state">Các bài ngữ pháp đang được cập nhật.</p>}

      {term && found.map(({ f, lessons }) => (
        <section key={f.id}>
          <h2 className="gp-group">{f.name}</h2>
          <ol className="gp-list">{lessons.map((l) => <PointRow key={l.id} lesson={l} folder={f} />)}</ol>
        </section>
      ))}
      {term && !found.length && <p className="empty-state">Không có điểm ngữ pháp nào khớp &quot;{term}&quot;.</p>}

      {!term && !folder && <div className="gp-folders">{shown.map((f) => <FolderCard key={f.id} folder={f} />)}</div>}

      {!term && folder && groupLessons(folder.lessons).map((g) => (
        <section key={g.name}>
          <h2 className="gp-group">{g.name} <small>{g.lessons.length} bài</small></h2>
          <ol className="gp-list">{g.lessons.map((l) => <PointRow key={l.id} lesson={l} folder={folder} />)}</ol>
        </section>
      ))}
    </div>
  );
}
