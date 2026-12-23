import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Upload } from 'lucide-react';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import LeadAlert, { canSeeLeads } from '../../components/LeadAlert';
import ClassroomVersions from '../../components/ClassroomVersions';
import { API_BASE } from '../HtmlLesson';

/** Phiên cũ còn ghi trong máy thì trang đăng nhập tưởng đã đăng nhập và quay lại: xoá trước rồi mới sang. */
const reLogin = () => {
  ['cocuc_token', 'cocuc_user'].forEach((k) => localStorage.removeItem(k));
  window.location.href = '/login?next=/diem-danh';
};

/**
 * Điểm danh học sinh: ứng dụng quản lý lớp (file HTML riêng, admin thay được) mở toàn màn
 * hình. Không dùng sandbox: file do admin cung cấp và cần localStorage, Firebase, in, tải Excel.
 */
export default function AdminClassroom({ isPublic = false }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [panelOpen, setPanelOpen] = useState(false);
  const [src, setSrc] = useState('');
  const [error, setError] = useState('');
  const [expired, setExpired] = useState(false);
  // Người xem được khách tư vấn mở từ menu công khai cũng dùng bản quản trị, để khách mới tự vào danh sách.
  const wantsLeads = isPublic && canSeeLeads(user);

  // Thêm mốc thời gian để iframe luôn tải lại đúng bản đang dùng.
  const loadApp = useCallback(() => {
    setError('');
    // Bản công khai (menu trang chủ): file HTML tự có mật khẩu, không cần token đăng nhập.
    const openPublic = () => setSrc(`${API_BASE}/classroom/public?t=${Date.now()}`);
    const openStaff = (token) => setSrc(`${API_BASE}/classroom/view?token=${encodeURIComponent(token)}&t=${Date.now()}`);
    if (wantsLeads) {
      // Gọi thẳng, không qua api: phiên hết hạn thì vẫn mở bản công khai chứ không bị đẩy ra trang đăng nhập.
      fetch(`${API_BASE}/classroom/token`, { headers: { Authorization: `Bearer ${localStorage.getItem('cocuc_token')}` } })
        .then((r) => { if (!r.ok) throw new Error(); return r.json(); })
        .then((d) => openStaff(d.token))
        .catch(() => { setExpired(true); openPublic(); });
      return;
    }
    if (isPublic) { openPublic(); return; }
    api.get('/classroom/token')
      .then((res) => openStaff(res.data.token))
      .catch(() => setError('Không tải được trang điểm danh, vui lòng thử lại.'));
  }, [isPublic, wantsLeads]);
  const closePanel = useCallback(() => setPanelOpen(false), []);

  useEffect(() => { loadApp(); }, [loadApp]);

  return (
    <div className="html-viewer">
      <div className="html-viewer-bar">
        <button type="button" className="html-viewer-back" onClick={() => navigate(isPublic ? '/' : '/admin')}>
          <ArrowLeft size={16} /> <span>{isPublic ? 'Về trang chủ' : 'Về trang quản trị'}</span>
        </button>
        <div className="html-viewer-title">Điểm danh học sinh</div>
        {expired ? <button type="button" className="html-viewer-back" onClick={reLogin}>Đăng nhập lại để nhận khách mới</button> : <LeadAlert />}
        {user?.role === 'admin' && (
          <button type="button" className="html-viewer-back classroom-update" onClick={() => setPanelOpen(true)}>
            <Upload size={16} /> Cập nhật HTML
          </button>
        )}
      </div>
      {error && <p className="empty-state" style={{ padding: 24 }}>{error}</p>}
      {!error && !src && <p className="empty-state" style={{ padding: 24 }}>Đang tải...</p>}
      {src && !error && <iframe key={src} title="Điểm danh học sinh" src={src} allow="autoplay; fullscreen" className="html-viewer-frame" />}
      {panelOpen && <ClassroomVersions onClose={closePanel} onChanged={loadApp} />}
    </div>
  );
}
