import React, { createContext, useContext, useState } from 'react';
import { apiService } from '../services/api';
import { AuthState, User } from '../types';

interface AuthContextValue extends AuthState {
  language: 'en' | 'ta';
  setLanguage: (lang: 'en' | 'ta') => void;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  updateUserProfile: (partial: Partial<User>) => void;
}

const DEFAULT_USER: User = {
  id: 'usr-demo-01',
  username: 'Arivuselvee',
  email: 'arivuselvee@hercareconnect.org',
  role: 'healthcare_worker',
  district: 'Chennai',
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('hercare_user');
    return saved ? (JSON.parse(saved) as User) : DEFAULT_USER;
  });
  const [token, setToken] = useState<string | null>(() => {
    return localStorage.getItem('hercare_token') || 'demo-jwt-token-hercare-connect';
  });
  const [language, setLanguage] = useState<'en' | 'ta'>('en');

  const login = async (email: string, password: string) => {
    const result = await apiService.login(email, password);
    setUser(result.user);
    setToken(result.token);
    localStorage.setItem('hercare_user', JSON.stringify(result.user));
    localStorage.setItem('hercare_token', result.token);
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('hercare_user');
    localStorage.removeItem('hercare_token');
  };

  const updateUserProfile = (partial: Partial<User>) => {
    if (!user) return;
    const updated = { ...user, ...partial };
    setUser(updated);
    localStorage.setItem('hercare_user', JSON.stringify(updated));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(user && token),
        language,
        setLanguage,
        login,
        logout,
        updateUserProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
