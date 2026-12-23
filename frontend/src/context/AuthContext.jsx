import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api from '../api/client';
import { disablePush } from '../utils/leadPush';
import { canRestore, forgetSession, rememberSession, restoreSession } from '../utils/rememberSession';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('cocuc_user');
    return raw ? JSON.parse(raw) : null;
  });

  // Trình duyệt đã xoá phiên nhưng cookie còn nhớ học viên này: khôi phục trước khi hiện web.
  const [restoring, setRestoring] = useState(canRestore);
  useEffect(() => {
    if (!restoring) return;
    restoreSession().then((u) => { if (u) setUser(u); setRestoring(false); });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { if (user) rememberSession(); }, [user]);

  const login = useCallback(async (email, password) => {
    const { data } = await api.post('/auth/login', { login: email, password });
    localStorage.setItem('cocuc_token', data.token);
    localStorage.setItem('cocuc_user', JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  }, []);

  // Tự đăng ký: server tạo tài khoản và trả luôn phiên đăng nhập, không phải đăng nhập lại.
  const register = useCallback(async (form) => {
    const { data } = await api.post('/auth/register', form);
    localStorage.setItem('cocuc_token', data.token);
    localStorage.setItem('cocuc_user', JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  }, []);

  // Đăng nhập bằng Google: gửi ID token Google lên server, nhận phiên đăng nhập như bình thường.
  const loginWithGoogle = useCallback(async (credential) => {
    const { data } = await api.post('/auth/google', { credential });
    localStorage.setItem('cocuc_token', data.token);
    localStorage.setItem('cocuc_user', JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(async () => {
    await disablePush().catch(() => {}); // trước khi mất phiên
    await Promise.all([api.post('/auth/logout').catch(() => {}), forgetSession()]);
    localStorage.removeItem('cocuc_token');
    localStorage.removeItem('cocuc_user');
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, login, register, loginWithGoogle, logout }}>
      {restoring ? <div className="page-loading" aria-busy="true">Đang tải…</div> : children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
