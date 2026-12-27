import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { GraduationCap, KeyRound, Lock, MessageCircle, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ADMIN_ZALO, ADMIN_ZALO_LINK } from './ZaloAdminNote';

/** Giá mở khoá bộ đề và luyện đề với giáo viên (người dùng chốt 27/12). */
const SET_PRICE = '500.000đ';
const LESSON_PRICE = '200.000đ';

/**
 * Bộ đề chỉ mở vài đề đầu (backend/src/utils/examSetLock.js): file trong khung báo lên
 * { hsk360: 'locked-set', free, total } khi mở và { hsk360: 'locked', name } khi bấm vào đề khoá.
 */
export function useExamSetLock({ iframeRef, frameKey }) {
  const [set, setSet] = useState(null);
  const [asked, setAsked] = useState(null); // tên đề vừa bấm; '' = bấm nút Mở khoá trên thanh
  useEffect(() => {
    setSet(null);
    setAsked(null);
    const onMessage = (e) => {
      if (!iframeRef.current || e.source !== iframeRef.current.contentWindow || !e.data) return;
      if (e.data.hsk360 === 'locked-set') setSet({ free: Number(e.data.free) || 0, total: Number(e.data.total) || 0 });
      if (e.data.hsk360 === 'locked') setAsked(String(e.data.name || '').slice(0, 120));
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [iframeRef, frameKey]);
  return { set, asked, open: () => setAsked(''), close: () => setAsked(null) };
}

/** Hai cách học tiếp: mua tài liệu hoặc luyện với giáo viên, đều qua Zalo. */
export function ExamSetOffer() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  return (
    <div className="exam-set-offer">
      <div className="exam-set-option">
        <KeyRound size={20} />
        <div><b>Mua tài liệu: {SET_PRICE}/bộ</b><span>Mở khoá tất cả đề còn lại của bộ trên tài khoản của bạn.</span></div>
      </div>
      <div className="exam-set-option">
        <GraduationCap size={20} />
        <div><b>Luyện đề với giáo viên: {LESSON_PRICE}/buổi</b><span>Khoá luyện 20 đề trong 30 buổi. Bạn cần học hết HSK 4 trước khi vào khoá.</span></div>
      </div>
      <a href={ADMIN_ZALO_LINK} target="_blank" rel="noopener noreferrer" className="btn-primary btn-block">
        <MessageCircle size={18} /> Nhắn Zalo {ADMIN_ZALO}
      </a>
      <p className="exam-set-note">
        {user
          ? <>Khi nhắn, bạn gửi kèm tài khoản <b>{user.email || user.phone || user.name}</b> để được mở khoá.</>
          : <>Bạn cần có tài khoản để được mở khoá. <Link to={`/login?dang-ky&next=${encodeURIComponent(pathname)}`}>Đăng ký</Link> hoặc <Link to={`/login?next=${encodeURIComponent(pathname)}`}>đăng nhập</Link>.</>}
      </p>
    </div>
  );
}

export function ExamSetBar({ lock }) {
  if (!lock.set) return null;
  return (
    <div className="exam-set-bar">
      <span><Lock size={14} /> Bạn xem được {lock.set.free}/{lock.set.total} đề của bộ này</span>
      <button type="button" onClick={lock.open}>Mở khoá</button>
    </div>
  );
}

export function ExamSetDialog({ lock }) {
  const { asked, close } = lock;
  const open = asked !== null;
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!open) return null;
  return (
    <div className="classroom-overlay" role="dialog" aria-modal="true" aria-labelledby="exam-set-title" onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
      <div className="classroom-panel exam-set-dialog">
        <div className="classroom-panel-head">
          <h2 id="exam-set-title">{asked ? `${asked} cần mở khoá` : 'Mở khoá bộ đề'}</h2>
          <button type="button" className="btn-secondary" onClick={close} aria-label="Đóng" autoFocus><X size={18} /></button>
        </div>
        <ExamSetOffer />
      </div>
    </div>
  );
}
