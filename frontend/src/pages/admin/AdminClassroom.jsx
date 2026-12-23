import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Upload } from 'lucide-react';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import LeadAlert, { canSeeLeads } from '../../components/LeadAlert';
import ClassroomVersions from '../../components/ClassroomVersions';
import { API_BASE } from '../HtmlLesson';

/** Phiên cũ còn ghi trong máy thì trang đăng nhập tưởng đã đăng nhập và quay lại đây: xoá trước rồi mới sang. */
const reLogin = () => {
  ['cocuc_token', 'cocuc_user'].forEach((k) => localStorage.removeItem(k));
  window.location.href = '/login?next=/diem-danh';
};

/** Gọi thẳng, không qua api: phiên hết hạn thì trả null chứ không bị đẩy ra trang đăng nhập. */
async function fetchTokens() {
  const r = await fetch(`${API_BASE}/classroom/token`, { headers: { Authorization: `Bearer ${localStorage.getItem('cocuc_token')}` } });
  if (r.status === 403) return { denied: (await r.json()).error };
  return r.ok ? r.json() : null;
}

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

  const isStaff = !!user && (user.role === 'admin' || user.role === 'teacher');
  const [needLogin, setNeedLogin] = useState(false);
  const frameRef = useRef(null);

  // Thêm mốc thời gian để iframe luôn tải lại đúng bản đang dùng.
  const loadApp = useCallback(async () => {
    setError('');
    const openStaff = (token) => setSrc(`${API_BASE}/classroom/view?token=${encodeURIComponent(token)}&t=${Date.now()}`);
    if (!isPublic) {
      api.get('/classroom/token').then((res) => openStaff(res.data.token))
        .catch((e) => setError(e.response?.status === 403 ? e.response.data.error : 'Không tải được trang điểm danh, vui lòng thử lại.'));
      return;
    }
    // Menu công khai. Dữ liệu còn ở Firebase: file HTML tự có mật khẩu, ai cũng mở được; người xem được khách tư vấn
    // dùng bản quản trị để khách mới tự vào danh sách. Đã chuyển về máy chủ web: bắt buộc đăng nhập.
    try {
      const info = await fetch(`${API_BASE}/classroom/public-info`).then((r) => r.json());
      if (wantsLeads || (info.needLogin && isStaff)) {
        const tokens = await fetchTokens();
        if (tokens?.token) { openStaff(tokens.token); return; }
        if (tokens?.denied && info.needLogin) { setError(tokens.denied); return; }
        if (!tokens) setExpired(true);
      }
      if (info.needLogin) setNeedLogin(true);
      else setSrc(`${API_BASE}/classroom/public?t=${Date.now()}`);
    } catch (e) {
      setError('Không tải được trang điểm danh, vui lòng thử lại.');
    }
  }, [isPublic, wantsLeads, isStaff]);

  // Phiên trong trang điểm danh hết hạn: đã đăng nhập lại (kể cả ở tab khác) thì gửi mã mới vào, không phải tải lại.
  useEffect(() => {
    const onMessage = async (e) => {
      const frame = frameRef.current;
      if (e.data !== 'hsk-classroom-token' || !frame || e.source !== frame.contentWindow) return;
      const tokens = await fetchTokens().catch(() => null);
      if (tokens?.dataToken) frame.contentWindow.postMessage({ hskClassroomToken: tokens.dataToken }, new URL(frame.src, window.location.href).origin);
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);
  const closePanel = useCallback(() => setPanelOpen(false), []);

  useEffect(() => { loadApp(); }, [loadApp]);

  return (
    <div className="html-viewer">
      <div className="html-viewer-bar">
        <button type="button" className="html-viewer-back" onClick={() => navigate(isPublic ? '/' : '/admin')}>
          <ArrowLeft size={16} /> <span>{isPublic ? 'Về trang chủ' : 'Về trang quản trị'}</span>
        </button>
        <div className="html-viewer-title">Điểm danh học sinh</div>
        {expired ? <button type="button" className="html-viewer-back" onClick={reLogin}>Đăng nhập lại</button> : <LeadAlert />}
        {user?.role === 'admin' && (
          <button type="button" className="html-viewer-back classroom-update" onClick={() => setPanelOpen(true)}>
            <Upload size={16} /> Cập nhật HTML
          </button>
        )}
      </div>
      {error && <p className="empty-state" style={{ padding: 24 }}>{error}</p>}
      {needLogin && (
        <div className="empty-state" style={{ padding: 40 }}>
          <p>Trang điểm danh chỉ dành cho người được cấp quyền. Bạn đăng nhập để xem.</p>
          <button type="button" className="btn-primary" onClick={reLogin}>Đăng nhập</button>
        </div>
      )}
      {!error && !needLogin && !src && <p className="empty-state" style={{ padding: 24 }}>Đang tải...</p>}
      {src && !error && <iframe ref={frameRef} key={src} title="Điểm danh học sinh" src={src} allow="autoplay; fullscreen" className="html-viewer-frame" />}
      {panelOpen && <ClassroomVersions onClose={closePanel} onChanged={loadApp} />}
    </div>
  );
}
