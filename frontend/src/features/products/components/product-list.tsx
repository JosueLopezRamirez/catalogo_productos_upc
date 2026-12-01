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
    <div style={styles.container}>
      <div style={styles.header}>
        <h2 style={styles.title}>Listado de productos</h2>
        {isAdmin && (
          <Link href="/products/new" style={styles.addButton}>
            + Nuevo producto
          </Link>
        )}
      </div>

      {error && <div style={styles.error}>{error}</div>}

      {loading ? (
        <p style={{ textAlign: 'center', color: '#666' }}>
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

const styles: Record<string, React.CSSProperties> = {
  container: {
    maxWidth: '1100px',
    margin: '0 auto',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1rem',
  },
  title: {
    fontSize: '1.25rem',
    fontWeight: 600,
    color: '#171717',
    margin: 0,
  },
  addButton: {
    padding: '0.5rem 1rem',
    backgroundColor: '#2e7d32',
    color: '#fff',
    borderRadius: '4px',
    textDecoration: 'none',
    fontSize: '0.9rem',
    fontWeight: 500,
  },
  error: {
    color: '#d32f2f',
    backgroundColor: '#ffebee',
    padding: '0.5rem 0.75rem',
    borderRadius: '4px',
    fontSize: '0.875rem',
    marginBottom: '1rem',
  },
};
