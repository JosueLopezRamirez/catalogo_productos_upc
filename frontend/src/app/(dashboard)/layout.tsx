'use client';

import { useAuth } from '@/features/auth/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isAuthenticated, isLoading, user, logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace('/login');
    }
  }, [isLoading, isAuthenticated, router]);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen text-gray-500">
        <p>Cargando…</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="flex justify-between items-center px-8 py-4 bg-gray-50 border-b border-gray-200">
        <span className="font-semibold text-gray-900">
          Catálogo de Productos
        </span>
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-600">
            {user?.email} ({user?.role})
          </span>
          <button
            onClick={logout}
            className="px-3 py-1.5 text-sm bg-red-600 text-white border-none rounded cursor-pointer hover:bg-red-700"
          >
            Cerrar sesión
          </button>
        </div>
      </header>
      <main className="flex-1 px-8 py-6">{children}</main>
    </div>
  );
}
