'use client';

import Link from 'next/link';
import type { Product } from '../types/product.types';
import { DeleteButton } from './delete-button';

interface ProductTableProps {
  products: Product[];
  isAdmin: boolean;
  onDeleted: () => void;
}

function formatDate(isoString: string): string {
  try {
    return new Date(isoString).toLocaleString('es-AR');
  } catch {
    return isoString;
  }
}

export function ProductTable({
  products,
  isAdmin,
  onDeleted,
}: ProductTableProps) {
  if (products.length === 0) {
    return (
      <p style={{ textAlign: 'center', color: '#666', padding: '2rem' }}>
        No hay productos para mostrar.
      </p>
    );
  }

  return (
    <table style={styles.table}>
      <thead>
        <tr>
          <th style={styles.th}>Descripción</th>
          <th style={styles.th}>UPC</th>
          <th style={styles.th}>Categoría</th>
          <th style={styles.th}>Subcategoría</th>
          <th style={styles.th}>Fecha creación</th>
          <th style={styles.th}>Fecha modificación</th>
          {isAdmin && <th style={styles.th}>Acciones</th>}
        </tr>
      </thead>
      <tbody>
        {products.map((product) => (
          <tr key={product.id} style={styles.tr}>
            <td style={styles.td}>
              <Link href={`/products/${product.id}`} style={styles.link}>
                {product.description}
              </Link>
            </td>
            <td style={styles.td}>{product.upcCode}</td>
            <td style={styles.td}>{product.categoryCode}</td>
            <td style={styles.td}>{product.subCategoryCode}</td>
            <td style={styles.td}>
              {formatDate(product.dateAdded)}
            </td>
            <td style={styles.td}>
              {formatDate(product.updatedDate)}
            </td>
            {isAdmin && (
              <td style={styles.td}>
                <div style={styles.actions}>
                  <Link
                    href={`/products/${product.id}/edit`}
                    style={styles.editLink}
                  >
                    Editar
                  </Link>
                  <DeleteButton
                    productId={product.id}
                    productDescription={product.description}
                    onDeleted={onDeleted}
                  />
                </div>
              </td>
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

const styles: Record<string, React.CSSProperties> = {
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    backgroundColor: '#fff',
    borderRadius: '8px',
    overflow: 'hidden',
    border: '1px solid #e0e0e0',
  },
  th: {
    textAlign: 'left',
    padding: '0.75rem 1rem',
    backgroundColor: '#f5f5f5',
    borderBottom: '2px solid #e0e0e0',
    fontSize: '0.85rem',
    fontWeight: 600,
    color: '#333',
  },
  tr: {
    borderBottom: '1px solid #eee',
  },
  td: {
    padding: '0.6rem 1rem',
    fontSize: '0.85rem',
    color: '#333',
  },
  link: {
    color: '#1565c0',
    textDecoration: 'none',
    fontWeight: 500,
  },
  editLink: {
    padding: '0.25rem 0.5rem',
    fontSize: '0.8rem',
    backgroundColor: '#1976d2',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    textDecoration: 'none',
  },
  actions: {
    display: 'flex',
    gap: '0.5rem',
    alignItems: 'center',
  },
};
