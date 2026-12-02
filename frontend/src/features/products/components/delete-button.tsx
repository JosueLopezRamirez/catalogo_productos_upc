'use client';

import { useState } from 'react';
import { toast } from 'sonner';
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
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    setDeleting(true);
    try {
      await deleteProduct(String(productId));
      toast.success(`"${productDescription}" eliminado`);
      onDeleted();
    } catch {
      toast.error('Error al eliminar el producto');
    } finally {
      setDeleting(false);
      setConfirming(false);
    }
  }

  if (confirming) {
    return (
      <div className="flex items-center gap-2">
        <span className="text-sm text-gray-600">¿Eliminar?</span>
        <button
          onClick={handleDelete}
          disabled={deleting}
          className="px-2 py-1 text-xs bg-red-600 text-white border-none rounded hover:bg-red-700 disabled:opacity-50"
        >
          {deleting ? 'Eliminando…' : 'Sí'}
        </button>
        <button
          onClick={() => setConfirming(false)}
          disabled={deleting}
          className="px-2 py-1 text-xs border border-gray-300 rounded text-gray-600 hover:bg-gray-100 disabled:opacity-50"
        >
          No
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={() => setConfirming(true)}
      className="px-2 py-1 text-xs bg-red-600 text-white border-none rounded hover:bg-red-700"
    >
      Eliminar
    </button>
  );
}
