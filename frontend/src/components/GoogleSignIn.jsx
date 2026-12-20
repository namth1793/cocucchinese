import { useEffect, useRef, useState } from 'react';

/**
 * Nút "Tiếp tục với Google" (Google Identity Services, nút chính chủ của Google).
 * Chỉ hiện khi đã khai báo VITE_GOOGLE_CLIENT_ID. Bấm xong Google trả về 1 ID token
 * -> gọi onCredential(token) để gửi lên /api/auth/google.
 */
const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';
const SCRIPT_SRC = 'https://accounts.google.com/gsi/client';
let scriptPromise = null;

function loadScript() {
  if (window.google?.accounts?.id) return Promise.resolve();
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = SCRIPT_SRC;
      s.async = true;
      s.onload = resolve;
      s.onerror = () => { scriptPromise = null; reject(new Error('gsi')); };
      document.head.appendChild(s);
    });
  }
  return scriptPromise;
}

export const googleEnabled = !!CLIENT_ID;

export default function GoogleSignIn({ onCredential, text = 'continue_with' }) {
  const box = useRef(null);
  const cb = useRef(onCredential);
  cb.current = onCredential;
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!CLIENT_ID) return undefined;
    let alive = true;
    loadScript().then(() => {
      if (!alive || !box.current) return;
      window.google.accounts.id.initialize({
        client_id: CLIENT_ID,
        callback: (resp) => cb.current?.(resp.credential),
        ux_mode: 'popup',
        context: 'signin'
      });
      const width = Math.min(400, Math.max(220, box.current.offsetWidth || 320));
      window.google.accounts.id.renderButton(box.current, {
        type: 'standard', theme: 'outline', size: 'large', shape: 'rectangular',
        text, logo_alignment: 'center', locale: 'vi', width
      });
    }).catch(() => alive && setFailed(true));
    return () => { alive = false; };
  }, [text]);

  if (!CLIENT_ID) return null;
  if (failed) return <p className="auth-switch-note">Không tải được nút Google. Bạn vẫn đăng nhập bằng số điện thoại được.</p>;
  return <div ref={box} className="google-signin-box" />;
}
