import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { BookOpen, CalendarCheck, ChevronRight, FileCheck2, GraduationCap, LogOut, Plus, ReceiptText, ShieldCheck, Trash2, X, Type, House, Inbox, CircleHelp, KeyRound, Library, Lock, MonitorPlay, Route, DatabaseBackup } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/client';
import { COURSE_CATEGORIES, LEVEL_TYPE_OPTIONS } from '../../constants/courseCategories';
import Logo from '../../components/Logo';
import LeadAlert from '../../components/LeadAlert';
import GuidePopup, { getHiddenGuides } from '../../components/GuidePopup';
import { guideKeyFor } from '../../constants/adminGuides';

const EMPTY_LEVEL_FORM = { code: '', name: '', type: 'HSK', order: 1 };

function AdminLevelLinks({ items, onDelete }) {
  if (items.length === 0) return <span className="sidebar-sublink sidebar-sublink-empty">Trống</span>;
  return items.map((lv) => (
    <NavLink key={lv.id} to={`/admin/levels/${lv.id}`} className={({ isActive }) => `sidebar-sublink admin-level-link ${isActive ? 'active' : ''}`}>
      <span className="admin-level-link-label">{lv.code} — {lv.name}</span>
      <button type="button" className="admin-level-delete" title="Xoá cấp độ" onClick={(e) => onDelete(e, lv)}>
        <Trash2 size={13} />
      </button>
    </NavLink>
  ));
}

function AdminLevelsNav() {
  const [levels, setLevels] = useState([]);
  const [openCats, setOpenCats] = useState(() => new Set(COURSE_CATEGORIES.map((c) => c.key)));
  const [openGroups, setOpenGroups] = useState(() => new Set());
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState(EMPTY_LEVEL_FORM);

  const load = () => { api.get('/levels').then((res) => setLevels(res.data)); };
  useEffect(load, []);

  const toggleCat = (key) => setOpenCats((s) => { const n = new Set(s); n.has(key) ? n.delete(key) : n.add(key); return n; });
  const toggleGroup = (key) => setOpenGroups((s) => { const n = new Set(s); n.has(key) ? n.delete(key) : n.add(key); return n; });

  const itemsFor = (catKey, groupKey) => levels
    .filter((lv) => lv.category === catKey && (groupKey === undefined || lv.group === groupKey))
    .sort((a, b) => a.order - b.order);

  const createLevel = async (e) => {
    e.preventDefault();
    await api.post('/levels', { ...form, order: Number(form.order) || 1 });
    setForm(EMPTY_LEVEL_FORM);
    setAdding(false);
    load();
  };

  const deleteLevel = async (e, lv) => {
    e.preventDefault();
    e.stopPropagation();
    if (!window.confirm(`Xoá cấp độ "${lv.name}"? Bài học/nội dung bên trong sẽ không còn hiển thị cho cấp độ này.`)) return;
    await api.delete(`/levels/${lv.id}`);
    load();
  };

  return (
    <>
      {COURSE_CATEGORIES.map((cat) => {
        const catOpen = openCats.has(cat.key);
        return (
          <div key={cat.key}>
            <button type="button" className={`sidebar-group-header ${catOpen ? 'open' : ''}`} onClick={() => toggleCat(cat.key)}>
              {cat.label}
              <ChevronRight size={15} className="chevron" />
            </button>
            {catOpen && (
              <div className="sidebar-group-items">
                {cat.groups ? cat.groups.map((g) => {
                  const groupKey = `${cat.key}:${g.key}`;
                  const groupOpen = openGroups.has(groupKey);
                  return (
                    <div key={g.key}>
                      <button
                        type="button"
                        className={`sidebar-group-header sidebar-subgroup-header ${groupOpen ? 'open' : ''}`}
                        onClick={() => toggleGroup(groupKey)}
                      >
                        {g.label}
                        <ChevronRight size={13} className="chevron" />
                      </button>
                      {groupOpen && (
                        <div className="sidebar-group-items sidebar-group-items-nested">
                          <AdminLevelLinks items={itemsFor(cat.key, g.key)} onDelete={deleteLevel} />
                        </div>
                      )}
                    </div>
                  );
                }) : (
                  <AdminLevelLinks items={itemsFor(cat.key, undefined)} onDelete={deleteLevel} />
                )}
              </div>
            )}
          </div>
        );
      })}

      {adding ? (
        <form className="admin-level-add-form" onSubmit={createLevel}>
          <input placeholder="Mã (VD: HSK4)" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} required />
          <input placeholder="Tên hiển thị" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
            {LEVEL_TYPE_OPTIONS.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
          <input type="number" placeholder="Thứ tự" value={form.order} onChange={(e) => setForm({ ...form, order: e.target.value })} />
          <div style={{ display: 'flex', gap: 6 }}>
            <button type="submit" className="btn-primary" style={{ flex: 1, padding: '7px 0', fontSize: 12.5 }}>Tạo</button>
            <button type="button" className="admin-level-cancel" onClick={() => { setAdding(false); setForm(EMPTY_LEVEL_FORM); }}><X size={14} /></button>
          </div>
        </form>
      ) : (
        <button type="button" className="sidebar-sublink admin-level-add-btn" onClick={() => setAdding(true)}>
          <Plus size={14} /> Thêm cấp độ
        </button>
      )}
    </>
  );
}

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const initial = user.name?.trim()?.[0]?.toUpperCase() || '?';
  // Quản trị phụ: vai trò 'teacher' + các quyền được quản trị chính tích (perms).
  const can = (perm) => user.role === 'admin' || (user.perms || []).includes(perm);
  const roleLabel = user.role === 'admin' ? 'Quản trị viên' : user.isSubAdmin ? 'Quản trị viên phụ' : 'Giáo viên';
  const canChangePassword = user.role !== 'admin' && !user.isSubAdmin;

  const doLogout = async () => { await logout(); navigate('/login'); };

  // Mỗi khi vào một mục (hoặc đổi tab trong trình soạn bài) tự mở hướng dẫn của mục đó,
  // trừ khi người dùng đã chọn "Không tự mở lại ở mục này".
  const location = useLocation();
  const guideKey = guideKeyFor(location.pathname, location.search);
  const [openGuide, setOpenGuide] = useState(null);
  useEffect(() => {
    setOpenGuide(guideKey && !getHiddenGuides().has(guideKey) ? guideKey : null);
  }, [guideKey]);

  return (
    <div className="app-shell">
      <aside className="sidebar admin-sidebar">
        <div className="sidebar-brand"><Logo size="sm" /></div>

        <nav className="sidebar-nav">
          <div className="sidebar-section-label">Khoá học</div>
          <AdminLevelsNav />

          <div className="sidebar-section-label">Khác</div>
          <NavLink to="/admin/guide" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
            Hướng dẫn sử dụng
          </NavLink>
          <NavLink to="/admin/attendance" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
            Điểm danh học sinh
          </NavLink>
          <NavLink to="/admin/tests" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
            Bài kiểm tra & đề thi
          </NavLink>
          <NavLink to="/admin/mock-exams" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
            Phòng thi ảo
          </NavLink>
          <NavLink to="/admin/instructors" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
            Giảng viên
          </NavLink>
          <NavLink to="/admin/library" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
            Kho tài liệu
          </NavLink>
          <NavLink to="/admin/posts" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
            Viết bài (SEO)
          </NavLink>
          <NavLink to="/admin/online-rooms" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
            Lớp học online
          </NavLink>
          {user.role === 'admin' && (
            <NavLink to="/admin/policies" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              Chính sách & điều khoản
            </NavLink>
          )}
          {user.role === 'admin' && (
            <NavLink to="/admin/course-locks" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              Khoá / Mở khoá
            </NavLink>
          )}
          {user.role === 'admin' && (
            <NavLink to="/admin/tuition" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              Học phí
            </NavLink>
          )}
          {user.role === 'admin' && (
            <NavLink to="/admin/students" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              Học viên &amp; thanh toán
            </NavLink>
          )}
          <NavLink to="/admin/roadmap" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
            Theo dõi học viên
          </NavLink>
          <NavLink to="/admin/users" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
            {can('teachers') ? 'Tài khoản' : 'Tài khoản học sinh'}
          </NavLink>
          {can('consultations') && (
            <NavLink to="/admin/consultations" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              Đăng ký tư vấn
            </NavLink>
          )}
          {can('consultations') && (
            <NavLink to="/admin/tutoring" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              Gia sư tiếng Trung
            </NavLink>
          )}
          {user.role !== 'admin' && can('schedule') && (
            <NavLink to="/admin/schedule" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              Lịch khai giảng
            </NavLink>
          )}
          {user.role === 'admin' && (
            <NavLink to="/admin/homepage" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              Trang web & liên hệ
            </NavLink>
          )}
          {user.role === 'admin' && (
            <NavLink to="/admin/typography" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              Font chữ &amp; hiển thị
            </NavLink>
          )}
          {user.role === 'admin' && (
            <NavLink to="/admin/backup" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              Tải toàn bộ dữ liệu
            </NavLink>
          )}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <span className="sidebar-avatar">{initial}</span>
            <div className="sidebar-user-info">
              <span className="sidebar-user-name">{user.name}</span>
              <span className="sidebar-user-role">{roleLabel}</span>
            </div>
          </div>
          {/* Quản trị đổi mật khẩu qua email (trang đăng nhập > Quên mật khẩu), không đổi ở đây. */}
          {canChangePassword && <Link to="/admin/password" className="sidebar-logout">Đổi mật khẩu</Link>}
          <button type="button" className="sidebar-logout" onClick={doLogout}>
            Đăng xuất
          </button>
        </div>
      </aside>

      <div className="app-content-col">
        <header className="navbar">
          <Link to="/admin" className="navbar-mobile-only"><Logo size="sm" /></Link>
          <div className="navbar-actions">
            <LeadAlert />
            {guideKey && (
              <button type="button" className="guide-trigger" onClick={() => setOpenGuide(guideKey)} title="Xem hướng dẫn cho mục này">
                <CircleHelp size={16} /> <span>Hướng dẫn</span>
              </button>
            )}
            <span className="navbar-user-chip">
              <span className="navbar-avatar">{initial}</span>
              <span className="navbar-user">{user.name}</span>
            </span>
            {canChangePassword && (
              <Link to="/admin/password" className="navbar-logout navbar-mobile-only" aria-label="Đổi mật khẩu" title="Đổi mật khẩu">
                <KeyRound size={15} />
              </Link>
            )}
            <button type="button" className="navbar-logout navbar-mobile-only" aria-label="Đăng xuất" onClick={doLogout}>
              <LogOut size={15} />
            </button>
          </div>
        </header>

        <div className="admin-mobile-nav navbar-mobile-only">
        <nav className="admin-tabs" aria-label="Mục quản trị">
          <NavLink to="/admin/guide" className={({ isActive }) => `tab-btn ${isActive ? 'active' : ''}`}>
            <BookOpen size={13} style={{ marginRight: 4, verticalAlign: -2 }} />Hướng dẫn
          </NavLink>
          <NavLink to="/admin/attendance" className={({ isActive }) => `tab-btn ${isActive ? 'active' : ''}`}>
            <CalendarCheck size={13} style={{ marginRight: 4, verticalAlign: -2 }} />Điểm danh
          </NavLink>
          <NavLink to="/admin/tests" className={({ isActive }) => `tab-btn ${isActive ? 'active' : ''}`}>
            <FileCheck2 size={13} style={{ marginRight: 4, verticalAlign: -2 }} />Kiểm tra & đề thi
          </NavLink>
          <NavLink to="/admin/mock-exams" className={({ isActive }) => `tab-btn ${isActive ? 'active' : ''}`}>
            <MonitorPlay size={13} style={{ marginRight: 4, verticalAlign: -2 }} />Phòng thi ảo
          </NavLink>
          <NavLink to="/admin/instructors" className={({ isActive }) => `tab-btn ${isActive ? 'active' : ''}`}>
            <GraduationCap size={13} style={{ marginRight: 4, verticalAlign: -2 }} />Giảng viên
          </NavLink>
          <NavLink to="/admin/library" className={({ isActive }) => `tab-btn ${isActive ? 'active' : ''}`}>
            <Library size={13} style={{ marginRight: 4, verticalAlign: -2 }} />Kho tài liệu
          </NavLink>
          {user.role === 'admin' && (
            <NavLink to="/admin/course-locks" className={({ isActive }) => `tab-btn ${isActive ? 'active' : ''}`}>
              <Lock size={13} style={{ marginRight: 4, verticalAlign: -2 }} />Khoá / Mở khoá
            </NavLink>
          )}
          {user.role === 'admin' && (
            <NavLink to="/admin/tuition" className={({ isActive }) => `tab-btn ${isActive ? 'active' : ''}`}>
              <ReceiptText size={13} style={{ marginRight: 4, verticalAlign: -2 }} />Học phí
            </NavLink>
          )}
          {user.role === 'admin' && (
            <NavLink to="/admin/students" className={({ isActive }) => `tab-btn ${isActive ? 'active' : ''}`}>
              <ReceiptText size={13} style={{ marginRight: 4, verticalAlign: -2 }} />Học viên
            </NavLink>
          )}
          <NavLink to="/admin/roadmap" className={({ isActive }) => `tab-btn ${isActive ? 'active' : ''}`}>
            <Route size={13} style={{ marginRight: 4, verticalAlign: -2 }} />Theo dõi học viên
          </NavLink>
          <NavLink to="/admin/users" className={({ isActive }) => `tab-btn ${isActive ? 'active' : ''}`}>
            <ShieldCheck size={13} style={{ marginRight: 4, verticalAlign: -2 }} />{can('teachers') ? 'Tài khoản' : 'Học sinh'}
          </NavLink>
          {can('consultations') && (
            <NavLink to="/admin/consultations" className={({ isActive }) => `tab-btn ${isActive ? 'active' : ''}`}>
              <Inbox size={13} style={{ marginRight: 4, verticalAlign: -2 }} />Tư vấn
            </NavLink>
          )}
          {can('consultations') && (
            <NavLink to="/admin/tutoring" className={({ isActive }) => `tab-btn ${isActive ? 'active' : ''}`}>
              <GraduationCap size={13} style={{ marginRight: 4, verticalAlign: -2 }} />Gia sư
            </NavLink>
          )}
          {user.role !== 'admin' && can('schedule') && (
            <NavLink to="/admin/schedule" className={({ isActive }) => `tab-btn ${isActive ? 'active' : ''}`}>
              <CalendarCheck size={13} style={{ marginRight: 4, verticalAlign: -2 }} />Lịch khai giảng
            </NavLink>
          )}
          {user.role === 'admin' && (
            <NavLink to="/admin/homepage" className={({ isActive }) => `tab-btn ${isActive ? 'active' : ''}`}>
              <House size={13} style={{ marginRight: 4, verticalAlign: -2 }} />Trang web &amp; liên hệ
            </NavLink>
          )}
          {user.role === 'admin' && (
            <NavLink to="/admin/typography" className={({ isActive }) => `tab-btn ${isActive ? 'active' : ''}`}>
              <Type size={13} style={{ marginRight: 4, verticalAlign: -2 }} />Font chữ
            </NavLink>
          )}
          {user.role === 'admin' && (
            <NavLink to="/admin/backup" className={({ isActive }) => `tab-btn ${isActive ? 'active' : ''}`}>
              <DatabaseBackup size={13} style={{ marginRight: 4, verticalAlign: -2 }} />Tải dữ liệu
            </NavLink>
          )}
        </nav>
        <nav className="admin-tabs admin-tabs-levels" aria-label="Khoá học">
          <MobileLevelTabs />
        </nav>
        </div>

        <main className="app-main">
          <Outlet />
        </main>
        {openGuide && <GuidePopup guideKey={openGuide} onClose={() => setOpenGuide(null)} />}
      </div>
    </div>
  );
}

function MobileLevelTabs() {
  const [levels, setLevels] = useState([]);
  useEffect(() => { api.get('/levels').then((res) => setLevels(res.data)); }, []);
  return levels.map((lv) => (
    <NavLink key={lv.id} to={`/admin/levels/${lv.id}`} className={({ isActive }) => `tab-btn ${isActive ? 'active' : ''}`}>
      {lv.code}
    </NavLink>
  ));
}
