import { createContext, useContext, useState, useCallback } from 'react';
import api from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('cocuc_user');
    return raw ? JSON.parse(raw) : null;
  });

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
