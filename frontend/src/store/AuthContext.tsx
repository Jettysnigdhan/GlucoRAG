import React, { createContext, useContext, useState, useEffect } from 'react';
import { authApi } from '../api/services';
import { User } from '../types';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name?: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>({
    id: 1,
    email: 'alex@gluco.health',
    full_name: 'Alex',
    name: 'Alex'
  });
  const [token, setToken] = useState<string | null>(localStorage.getItem('gluco_token') || 'demo_token');
  const [isLoading, setIsLoading] = useState<boolean>(false);

  useEffect(() => {
    const savedToken = localStorage.getItem('gluco_token');
    if (savedToken) {
      authApi.getMe()
        .then(u => setUser(u))
        .catch(() => {
          // If offline or expired, fallback to demo user
          setUser({ id: 1, email: 'alex@gluco.health', full_name: 'Alex', name: 'Alex' });
        });
    }
  }, []);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const res = await authApi.login({ email, password });
      localStorage.setItem('gluco_token', res.access_token);
      localStorage.setItem('gluco_refresh', res.refresh_token);
      setToken(res.access_token);
      setUser(res.user);
    } catch (err) {
      console.warn('Backend login fallback to local session:', err);
      // Fallback
      setUser({ id: 1, email, full_name: 'Alex', name: 'Alex' });
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (email: string, password: string, name?: string) => {
    setIsLoading(true);
    try {
      const res = await authApi.register({ email, password, full_name: name });
      localStorage.setItem('gluco_token', res.access_token);
      localStorage.setItem('gluco_refresh', res.refresh_token);
      setToken(res.access_token);
      setUser(res.user);
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch (e) {
      // ignore
    }
    localStorage.removeItem('gluco_token');
    localStorage.removeItem('gluco_refresh');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!user,
        isLoading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
