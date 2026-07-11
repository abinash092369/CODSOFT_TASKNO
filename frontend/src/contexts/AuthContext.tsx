import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { api } from '@/services/api';
import { User } from '@/types';

interface AuthContextType {
  token: string | null;
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<{ message: string; user: User }>;
  googleLogin: (idToken: string) => Promise<void>;
  logout: () => Promise<void>;
  setUser: React.Dispatch<React.SetStateAction<User | null>>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('basecamp_token'));
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Auto-login trigger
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

  function loginWithResponse(data: { accessToken: string; user: User }) {
    setToken(data.accessToken);
    setUser(data.user);
    localStorage.setItem('basecamp_token', data.accessToken);
  }

  async function login(email: string, password: string) {
    const data = await api.login({ email, password });
    loginWithResponse(data);
  }

  async function register(name: string, email: string, password: string) {
    const data = await api.register({ name, email, password });
    return data;
  }

  async function googleLogin(idToken: string) {
    const data = await api.googleLogin(idToken);
    loginWithResponse(data);
  }

  async function logout() {
    try {
      await api.logout();
    } catch {
      // Proceed with local logout cleanup even if server request fails
    }
    setToken(null);
    setUser(null);
    localStorage.removeItem('basecamp_token');
  }

  return (
    <AuthContext.Provider value={{ token, user, loading, login, register, googleLogin, logout, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}
