import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '@/services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('basecamp_token'));
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }
    api
      .getProfile(token)
      .then((data) => setUser(data.user))
      .catch(() => {
        setToken(null);
        localStorage.removeItem('basecamp_token');
      })
      .finally(() => setLoading(false));
  }, [token]);

  function loginWithResponse(data) {
    setToken(data.token);
    setUser(data.user);
    localStorage.setItem('basecamp_token', data.token);
  }

  async function login(email, password) {
    const data = await api.login({ email, password });
    loginWithResponse(data);
  }

  async function register(name, email, password) {
    const data = await api.register({ name, email, password });
    loginWithResponse(data);
  }

  function logout() {
    setToken(null);
    setUser(null);
    localStorage.removeItem('basecamp_token');
  }

  return (
    <AuthContext.Provider value={{ token, user, loading, login, register, logout, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}
