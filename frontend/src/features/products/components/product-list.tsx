'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { getProducts } from '../services/products.service';
import type { Product } from '../types/product.types';
import { ProductTable } from './product-table';

export function ProductList() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getProducts();
      setProducts(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Error al cargar productos',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold text-gray-900">
          Listado de productos
        </h2>
        {isAdmin && (
          <Link
            href="/products/new"
            className="px-3 py-2 bg-green-700 text-white rounded no-underline text-sm font-medium hover:bg-green-800"
          >
            + Nuevo producto
          </Link>
        )}
      </div>

      {error && (
        <div className="text-red-700 bg-red-50 px-3 py-2 rounded text-sm mb-4">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-center text-gray-500 py-8">
          Cargando productos…
        </p>
      ) : (
        <ProductTable
          products={products}
          isAdmin={isAdmin}
          onDeleted={fetchProducts}
        />
      )}
    </div>
  );
}
