import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { api } from '@/services/api';
import { User } from '@/types';

interface AuthContextType {
  token: string | null;
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  setUser: React.Dispatch<React.SetStateAction<User | null>>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('basecamp_token'));
  const [user, setUser] = useState<User | null>(null);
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

  function loginWithResponse(data: { token: string; user: User }) {
    setToken(data.token);
    setUser(data.user);
    localStorage.setItem('basecamp_token', data.token);
  }

  async function login(email: string, password: string) {
    const data = await api.login({ email, password });
    loginWithResponse(data);
  }

  async function register(name: string, email: string, password: string) {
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
