'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';

import { useAuth } from '../hooks/use-auth';

export function LoginForm() {
  const { login, isLoading: authLoading } = useAuth();
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const isLoading = authLoading || submitting;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      await login({ username: email, password });
      router.push('/products');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al iniciar sesión');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-4 max-w-sm mx-auto mt-16 p-8 border border-gray-200 rounded-lg bg-white"
    >
      <h1 className="text-2xl font-semibold text-center text-gray-900">
        Iniciar sesión
      </h1>

      {error && (
        <div className="text-red-700 bg-red-50 px-3 py-2 rounded text-sm">
          {error}
        </div>
      )}

      <div className="flex flex-col gap-1">
        <label htmlFor="email" className="text-sm font-medium text-gray-700">
          Correo electrónico
        </label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded text-base text-gray-900 bg-white disabled:opacity-50"
          required
          autoComplete="email"
          disabled={isLoading}
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="password" className="text-sm font-medium text-gray-700">
          Contraseña
        </label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded text-base text-gray-900 bg-white disabled:opacity-50"
          required
          autoComplete="current-password"
          disabled={isLoading}
        />
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="px-4 py-2 bg-gray-900 text-white rounded text-base cursor-pointer mt-2 hover:bg-gray-800 disabled:opacity-50"
      >
        {submitting ? 'Ingresando…' : 'Ingresar'}
      </button>
    </form>
  );
}
