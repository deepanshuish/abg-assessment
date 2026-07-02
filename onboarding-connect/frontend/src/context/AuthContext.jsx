import { createContext, useContext, useState } from 'react';
import api from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('oc_user')); }
    catch { return null; }
  });

  async function login(email, password) {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('oc_token', data.token);
    localStorage.setItem('oc_user', JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  }

  async function register(form) {
    const { data } = await api.post('/auth/register', form);
    localStorage.setItem('oc_token', data.token);
    localStorage.setItem('oc_user', JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  }

  function logout() {
    localStorage.removeItem('oc_token');
    localStorage.removeItem('oc_user');
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
