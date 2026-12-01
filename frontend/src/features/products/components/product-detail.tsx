'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { getProduct } from '../services/products.service';
import type { Product } from '../types/product.types';
import { DeleteButton } from './delete-button';
import { useRouter } from 'next/navigation';

interface ProductDetailProps {
  productId: string;
}

function formatDate(isoString: string): string {
  try {
    return new Date(isoString).toLocaleString('es-AR');
  } catch {
    return isoString;
  }
}

export function ProductDetail({ productId }: ProductDetailProps) {
  const { user } = useAuth();
  const router = useRouter();
  const isAdmin = user?.role === 'admin';

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    getProduct(productId)
      .then(setProduct)
      .catch((err) =>
        setError(
          err instanceof Error
            ? err.message
            : 'Error al cargar producto',
        ),
      )
      .finally(() => setLoading(false));
  }, [productId]);

  if (loading) {
    return (
      <p style={{ textAlign: 'center', color: '#666' }}>
        Cargando producto…
      </p>
    );
  }

  if (error) {
    return (
      <div style={{ ...styles.error, textAlign: 'center' }}>{error}</div>
    );
  }

  if (!product) {
    return (
      <p style={{ textAlign: 'center', color: '#666' }}>
        Producto no encontrado.
      </p>
    );
  }

  return (
    <div style={styles.card}>
      <div style={styles.header}>
        <h2 style={styles.title}>{product.description}</h2>
        {isAdmin && (
          <div style={styles.actions}>
            <a
              href={`/products/${product.id}/edit`}
              style={styles.editButton}
            >
              Editar
            </a>
            <DeleteButton
              productId={product.id}
              productDescription={product.description}
              onDeleted={() => router.push('/products')}
            />
          </div>
        )}
      </div>

      <div style={styles.grid}>
        <DetailRow label="UPC" value={product.upcCode} />
        <DetailRow label="Categoría" value={product.categoryCode} />
        <DetailRow label="Subcategoría" value={product.subCategoryCode} />
        <DetailRow
          label="Fecha de creación"
          value={formatDate(product.dateAdded)}
        />
        <DetailRow
          label="Fecha de modificación"
          value={formatDate(product.updatedDate)}
        />
        <DetailRow label="Agregado por" value={product.addedBy} />
        <DetailRow label="Modificado por" value={product.modifiedBy} />
      </div>

      <Link href="/products" style={styles.backLink}>
        ← Volver al listado
      </Link>
    </div>
  );
}

function DetailRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div style={styles.row}>
      <span style={styles.rowLabel}>{label}</span>
      <span style={styles.rowValue}>{value}</span>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  card: {
    maxWidth: '600px',
    margin: '2rem auto',
    padding: '2rem',
    border: '1px solid #e0e0e0',
    borderRadius: '8px',
    backgroundColor: '#fff',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '1.5rem',
  },
  title: {
    fontSize: '1.25rem',
    fontWeight: 600,
    color: '#171717',
    margin: 0,
  },
  actions: {
    display: 'flex',
    gap: '0.5rem',
    alignItems: 'center',
  },
  editButton: {
    padding: '0.25rem 0.5rem',
    fontSize: '0.8rem',
    backgroundColor: '#1976d2',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    textDecoration: 'none',
  },
  grid: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
    marginBottom: '1.5rem',
  },
  row: {
    display: 'flex',
    justifyContent: 'space-between',
    padding: '0.5rem 0',
    borderBottom: '1px solid #f0f0f0',
  },
  rowLabel: {
    fontWeight: 500,
    color: '#555',
    fontSize: '0.9rem',
  },
  rowValue: {
    color: '#171717',
    fontSize: '0.9rem',
  },
  backLink: {
    color: '#1565c0',
    textDecoration: 'none',
    fontSize: '0.9rem',
  },
  error: {
    color: '#d32f2f',
    backgroundColor: '#ffebee',
    padding: '1rem',
    borderRadius: '4px',
    fontSize: '0.875rem',
    maxWidth: '600px',
    margin: '2rem auto',
  },
};
