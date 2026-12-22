import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api from '../api/client';

const AuthContext = createContext(null);

/** Phiên cấp từ hơn 1 ngày trước, hoặc phiên ngắn 12 giờ kiểu cũ -> cần gia hạn. */
function needsRefresh(token) {
  try {
    const { iat, exp } = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    return Date.now() / 1000 - iat > 86400 || exp - iat < 86400;
  } catch (e) { return false; }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('cocuc_user');
    return raw ? JSON.parse(raw) : null;
  });

  // Học viên mở web: gia hạn phiên để thiết bị này luôn được nhớ, không phải đăng nhập lại.
  useEffect(() => {
    const token = localStorage.getItem('cocuc_token');
    if (!token || user?.role !== 'student' || !needsRefresh(token)) return;
    api.post('/auth/refresh').then(({ data }) => {
      // Đã đăng xuất / đổi tài khoản trong lúc chờ thì bỏ qua.
      if (data.token && localStorage.getItem('cocuc_token') === token) localStorage.setItem('cocuc_token', data.token);
    }).catch(() => {});
  }, [user]);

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
    try { await api.post('/auth/logout'); } catch (e) { /* ignore */ }
    localStorage.removeItem('cocuc_token');
    localStorage.removeItem('cocuc_user');
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, login, register, loginWithGoogle, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
