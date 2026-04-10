import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authAPI } from '../lib/api';

export type UserRole = 'admin' | 'army' | 'general';
export type UserStatus = 'active' | 'pending' | 'blocked' | 'approved';

export interface AuthUser {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
}

interface AuthContextType {
  user: AuthUser | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; message: string; isPending?: boolean }>;
  signup: (data: { name: string; email: string; password: string; role: string }) => Promise<{ success: boolean; message: string }>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Initialize from localStorage on mount
  useEffect(() => {
    const storedToken = localStorage.getItem('nsa_token');
    const storedUser = localStorage.getItem('nsa_user');
    if (storedToken && storedUser) {
      try {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
      } catch {
        localStorage.removeItem('nsa_token');
        localStorage.removeItem('nsa_user');
      }
    }
    setIsLoading(false);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    try {
      const res = await authAPI.login({ email, password });
      const { token: newToken, user: newUser } = res.data;
      localStorage.setItem('nsa_token', newToken);
      localStorage.setItem('nsa_user', JSON.stringify(newUser));
      setToken(newToken);
      setUser(newUser);
      return { success: true, message: 'Login successful' };
    } catch (err: any) {
      const message = err.response?.data?.message || 'Login failed';
      const isPending = err.response?.data?.isPending || false;
      return { success: false, message, isPending };
    }
  }, []);

  const signup = useCallback(async (data: { name: string; email: string; password: string; role: string }) => {
    try {
      const res = await authAPI.signup(data);
      const { token: newToken, user: newUser } = res.data;
      // Auto-login for general users (token is returned)
      if (newToken && newUser) {
        localStorage.setItem('nsa_token', newToken);
        localStorage.setItem('nsa_user', JSON.stringify(newUser));
        setToken(newToken);
        setUser(newUser);
      }
      return { success: true, message: res.data.message };
    } catch (err: any) {
      const message = err.response?.data?.message || 'Signup failed';
      return { success: false, message };
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('nsa_token');
    localStorage.removeItem('nsa_user');
    setToken(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, token, isLoading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
