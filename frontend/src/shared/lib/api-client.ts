const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';
const JWT_SECRET = process.env.NEXT_PUBLIC_JWT_SECRET ?? 'test-secret';

export async function apiClient(
  path: string,
  options: RequestInit = {},
): Promise<Response> {
  const token =
    typeof window !== 'undefined' ? localStorage.getItem('auth-token') : null;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'X-Jwt-Secret': JWT_SECRET,
  };

  if (options.headers) {
    const extra = options.headers as Record<string, string>;
    for (const key of Object.keys(extra)) {
      headers[key] = extra[key];
    }
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  return fetch(`${API_URL}${path}`, { ...options, headers });
}
