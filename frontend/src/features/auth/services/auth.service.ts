import type { LoginCredentials, LoginResponse } from '../types/auth.types';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';
const JWT_SECRET = process.env.NEXT_PUBLIC_JWT_SECRET ?? 'test-secret';

export async function login(credentials: LoginCredentials): Promise<LoginResponse> {
  const params = new URLSearchParams({
    username: credentials.username,
    password: credentials.password,
  });

  const response = await fetch(`${API_URL}/auth/login?${params.toString()}`, {
    method: 'GET',
    headers: {
      'X-Jwt-Secret': JWT_SECRET,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Error de autenticación' }));
    throw new Error(error.message ?? 'Error de autenticación');
  }

  return response.json();
}

const TOKEN_KEY = 'auth-token';

export function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function saveToken(token: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(TOKEN_KEY, token);
}

export function removeToken(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(TOKEN_KEY);
}
