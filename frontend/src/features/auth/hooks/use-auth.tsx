'use client';

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import { decodeJwt } from 'jose';

import { login as loginService, getToken, saveToken, removeToken } from '../services/auth.service';
import type { LoginCredentials } from '../types/auth.types';

interface User {
  email: string;
  role: string;
}

interface AuthState {
  user: User | null;
  isLoading: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthState | undefined>(undefined);

function decodeUserToken(token: string): User | null {
  try {
    const payload = decodeJwt<{ email: string; role: string }>(token);
    if (!payload.email || !payload.role) return null;
    return { email: payload.email, role: payload.role };
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // On mount, try to restore session from localStorage
  useEffect(() => {
    const token = getToken();
    if (token) {
      const decoded = decodeUserToken(token);
      if (decoded) {
        setUser(decoded);
      } else {
        removeToken();
      }
    }
    setIsLoading(false);
  }, []);

  const handleLogin = useCallback(async (credentials: LoginCredentials) => {
    const response = await loginService(credentials);
    saveToken(response.accessToken);

    const decoded = decodeUserToken(response.accessToken);
    if (decoded) {
      setUser(decoded);
    }
  }, []);

  const handleLogout = useCallback(() => {
    removeToken();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        login: handleLogin,
        logout: handleLogout,
        isAuthenticated: user !== null,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthState {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
