import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { Bell, BellOff, BellRing, Phone, X } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { telHref } from '../utils/publicSite';
import { disablePush, enablePush, pushState } from '../utils/leadPush';

const POLL_MS = 20000;
const LOUD_MS = 3 * 60 * 1000; // kêu liên tục 3 phút, sau đó mỗi phút nhắc 1 lần tới khi có người bấm
const SOUND_KEY = 'hsk360_lead_sound'; // '0' = tắt nhạc trên máy này
const SEEN_KEY = 'hsk360_lead_seen'; // id khách đã bấm "Đã biết" trên máy này

const readSeen = () => { try { return JSON.parse(localStorage.getItem(SEEN_KEY)) || []; } catch (e) { return []; } };
export const canSeeLeads = (user) => !!user && (user.role === 'admin' || (user.perms || []).includes('consultations'));

/** 1 thẻ audio dùng suốt phiên: trình duyệt chỉ cho phát sau khi người dùng đã chạm vào trang. */
let audio = null;
const player = () => { audio = audio || new Audio('/sounds/khach-moi.mp3'); return audio; };

const PUSH_TEXT = {
  off: 'Nhận thông báo cả khi đã đóng web. Bấm bật ở từng máy, từng điện thoại.',
  on: 'Máy này đang nhận thông báo khi có khách mới.',
  blocked: 'Máy này đang chặn thông báo của hsk360.com.vn. Mở cài đặt trình duyệt, cho phép thông báo rồi tải lại trang.',
  ios: 'Trên iPhone: mở trang quản trị bằng Safari, bấm nút Chia sẻ, chọn "Thêm vào MH chính". Mở HSK 360 từ biểu tượng mới, đăng nhập rồi bật ở đây.',
  none: 'Trình duyệt này không nhận được thông báo. Bạn dùng Chrome, Edge hoặc Safari mới nhé.'
};

/** Nút chuông trên thanh đầu trang quản trị + bảng báo khách mới có nhạc. */
export default function LeadAlert() {
  const { user } = useAuth();
  const allowed = canSeeLeads(user);
  const [items, setItems] = useState([]);
  const [seen, setSeen] = useState(readSeen);
  const [sound, setSound] = useState(() => localStorage.getItem(SOUND_KEY) !== '0');
  const [muted, setMuted] = useState(false); // trình duyệt đang chặn nhạc vì chưa chạm vào trang
  const [open, setOpen] = useState(false);
  const [push, setPush] = useState('');
  const [note, setNote] = useState('');
  const testing = useRef(false);

  const fresh = items.filter((x) => !seen.includes(x.id));
  const ringing = allowed && sound && fresh.length > 0;

  // Hỏi máy chủ khách mới; quay lại tab thì hỏi ngay vì tab ẩn bị trình duyệt làm chậm.
  useEffect(() => {
    if (!allowed) return undefined;
    const load = () => api.get('/leads/new').then((r) => setItems(r.data.items)).catch(() => {});
    load();
    const timer = setInterval(load, POLL_MS);
    const onShow = () => { if (!document.hidden) load(); };
    document.addEventListener('visibilitychange', onShow);
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', onShow); };
  }, [allowed]);

  // Bấm "Đã biết" hoặc tắt nhạc ở 1 tab thì các tab khác cũng im.
  useEffect(() => {
    const sync = () => { setSeen(readSeen()); setSound(localStorage.getItem(SOUND_KEY) !== '0'); };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);

  // Để iPhone thêm được trang quản trị vào Màn hình chính như một ứng dụng (cần cho thông báo đẩy).
  useEffect(() => {
    if (!allowed) return undefined;
    const link = Object.assign(document.createElement('link'), { rel: 'manifest', href: '/quan-tri.webmanifest' });
    document.head.appendChild(link);
    pushState().then(setPush).catch(() => setPush('none'));
    return () => link.remove();
  }, [allowed]);

  // Mở khoá âm thanh ở lần chạm đầu tiên, để khi có khách là kêu được ngay.
  useEffect(() => {
    if (!allowed || !sound) return undefined;
    const unlock = () => {
      const a = player();
      if (!a.paused) return;
      a.muted = true;
      a.play().then(() => {
        if (a.muted) { a.pause(); a.currentTime = 0; }
        a.muted = false;
        off();
      }).catch(() => { a.muted = false; });
    };
    const off = () => ['click', 'touchend'].forEach((n) => document.removeEventListener(n, unlock, true));
    ['click', 'touchend'].forEach((n) => document.addEventListener(n, unlock, true));
    return off;
  }, [allowed, sound]);

  // Phát nhạc. Mở nhiều tab thì chỉ 1 tab kêu (navigator.locks).
  useEffect(() => {
    if (!ringing) return undefined;
    let stopped = false;
    let release = () => {};
    let timer = null;
    const start = Date.now();
    const a = player();
    const play = () => {
      if (stopped) return;
      const loud = Date.now() - start < LOUD_MS;
      testing.current = false;
      a.muted = false;
      a.loop = loud;
      if (a.paused) {
        a.currentTime = 0;
        a.play().then(() => setMuted(false)).catch((e) => { if (!stopped && e.name === 'NotAllowedError') setMuted(true); });
      }
      timer = setTimeout(play, loud ? 3000 : 60000);
    };
    const begin = () => new Promise((resolve) => { release = resolve; if (stopped) resolve(); else play(); });
    if (navigator.locks) navigator.locks.request('hsk360-lead-ring', begin).catch(() => {});
    else begin();
    return () => { stopped = true; clearTimeout(timer); a.loop = false; a.pause(); setMuted(false); release(); };
  }, [ringing]);

  const saveSeen = useCallback(() => {
    // Chỉ giữ id còn trong danh sách mới để không phình mãi.
    const ids = items.map((x) => x.id);
    localStorage.setItem(SEEN_KEY, JSON.stringify(ids));
    setSeen(ids);
  }, [items]);

  const toggleSound = () => {
    localStorage.setItem(SOUND_KEY, sound ? '0' : '1');
    setSound(!sound);
  };
  const tryOut = () => {
    const a = player();
    if (!a.paused && testing.current) { a.pause(); testing.current = false; return; }
    testing.current = true;
    a.muted = false; a.loop = false; a.currentTime = 0;
    a.play().catch(() => setNote('Máy không phát được nhạc, bạn kiểm tra lại âm lượng.'));
  };
  const togglePush = async () => {
    setNote('');
    try {
      if (push === 'on') { await disablePush(); setPush('off'); } else setPush(await enablePush());
    } catch (e) { setNote(`Chưa bật được thông báo: ${e.response?.data?.error || e.message}`); }
  };

  if (!allowed) return null;
  const Icon = !sound ? BellOff : fresh.length ? BellRing : Bell;
  return (
    <>
      <button type="button" className={`lead-bell ${fresh.length ? 'is-ringing' : ''}`} onClick={() => { setOpen(true); setNote(''); }} title="Báo khách mới">
        <Icon size={16} /> <span>Báo khách mới</span>{fresh.length > 0 && <em>{fresh.length}</em>}
      </button>

      {createPortal(
        <>
          {fresh.length > 0 && !open && (
            <div className="lead-pop" role="alertdialog" aria-label="Khách mới">
              <h3><BellRing size={20} /> {fresh.length === 1 ? 'Có khách mới' : `Có ${fresh.length} khách mới`}</h3>
              {muted && <button type="button" className="lead-unmute" onClick={() => player().play().then(() => setMuted(false)).catch(() => {})}>Trình duyệt đang chặn nhạc, bấm vào đây để bật tiếng</button>}
              <ul>
                {fresh.slice(0, 5).map((x) => (
                  <li key={x.id}>
                    <div><b>{x.name}</b><span>{[x.label, x.about].filter(Boolean).join(': ')}</span><small>{new Date(x.createdAt).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' })}</small></div>
                    <a className="lead-call" href={telHref(x.phone)}><Phone size={14} /> {x.phone}</a>
                    <Link to={x.url} onClick={saveSeen}>Xem</Link>
                  </li>
                ))}
              </ul>
              {fresh.length > 5 && <p>Và {fresh.length - 5} khách nữa.</p>}
              <button type="button" className="btn-primary" onClick={saveSeen}>Đã biết, tắt nhạc</button>
            </div>
          )}

          {open && (
            <div className="lead-back" onClick={() => setOpen(false)}>
              <div className="lead-set" role="dialog" aria-label="Báo khách mới" onClick={(e) => e.stopPropagation()}>
                <button type="button" className="lead-x" aria-label="Đóng" onClick={() => setOpen(false)}><X size={18} /></button>
                <h3>Báo khách mới</h3>
                <section>
                  <div><b>Nhạc chuông</b><p>Kêu khi đang mở trang quản trị hoặc trang điểm danh.</p></div>
                  <button type="button" className={sound ? 'btn-secondary' : 'btn-primary'} onClick={toggleSound}>{sound ? 'Tắt' : 'Bật'}</button>
                </section>
                <button type="button" className="lead-try" onClick={tryOut}>Nghe thử nhạc</button>
                <section>
                  <div><b>Thông báo về máy này</b><p>{PUSH_TEXT[push] || 'Đang kiểm tra...'}</p></div>
                  {(push === 'on' || push === 'off') && <button type="button" className={push === 'on' ? 'btn-secondary' : 'btn-primary'} onClick={togglePush}>{push === 'on' ? 'Tắt' : 'Bật'}</button>}
                </section>
                {note && <p className="lead-note" role="status">{note}</p>}
              </div>
            </div>
          )}
        </>, document.body
      )}
    </>
  );
}
