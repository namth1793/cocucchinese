import { useEffect } from 'react';
import { X } from 'lucide-react';

export const errorText = (err) => err.response?.data?.error || 'Gửi chưa được, bạn thử lại hoặc nhắn Zalo cho trung tâm nhé.';

export default function TutoringModal({ label, onClose, children }) {
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    const before = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = before; };
  }, [onClose]);
  return (
    <div className="os-modal tt-modal" role="dialog" aria-modal="true" aria-label={label}>
      <div className="os-modal-box">
        <button type="button" className="os-modal-x" onClick={onClose} aria-label="Đóng"><X size={20} /></button>
        {children}
      </div>
    </div>
  );
}
