'use client';

import { useState } from 'react';
import { deleteProduct } from '../services/products.service';

interface DeleteButtonProps {
  productId: number;
  productDescription: string;
  onDeleted: () => void;
}

export function DeleteButton({
  productId,
  productDescription,
  onDeleted,
}: DeleteButtonProps) {
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDelete() {
    setLoading(true);
    setError(null);
    try {
      await deleteProduct(String(productId));
      onDeleted();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Error al eliminar producto',
      );
    } finally {
      setLoading(false);
    }
  }

  if (showConfirm) {
    return (
      <div style={styles.confirmWrapper}>
        <span style={styles.confirmText}>
          ¿Eliminar &ldquo;{productDescription}&rdquo;?
        </span>
        <div style={styles.confirmActions}>
          <button
            onClick={handleDelete}
            disabled={loading}
            style={{ ...styles.btnDanger, ...(loading ? styles.btnDisabled : {}) }}
          >
            {loading ? 'Eliminando…' : 'Sí'}
          </button>
          <button
            onClick={() => {
              setShowConfirm(false);
              setError(null);
            }}
            disabled={loading}
            style={{ ...styles.btnNeutral, ...(loading ? styles.btnDisabled : {}) }}
          >
            No
          </button>
        </div>
        {error && <div style={styles.error}>{error}</div>}
      </div>
    );
  }

  return (
    <button
      onClick={() => setShowConfirm(true)}
      style={styles.btnDanger}
    >
      Eliminar
    </button>
  );
}

const styles: Record<string, React.CSSProperties> = {
  btnDanger: {
    padding: '0.25rem 0.5rem',
    fontSize: '0.8rem',
    backgroundColor: '#d32f2f',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
  },
  btnNeutral: {
    padding: '0.25rem 0.5rem',
    fontSize: '0.8rem',
    backgroundColor: '#e0e0e0',
    color: '#333',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
  },
  btnDisabled: {
    opacity: 0.5,
    cursor: 'not-allowed',
  },
  confirmWrapper: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.25rem',
    alignItems: 'flex-start',
  },
  confirmText: {
    fontSize: '0.8rem',
    color: '#333',
  },
  confirmActions: {
    display: 'flex',
    gap: '0.5rem',
  },
  error: {
    color: '#d32f2f',
    fontSize: '0.75rem',
  },
};
