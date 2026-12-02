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
    return <p className="text-center text-gray-500 py-8">Cargando producto…</p>;
  }

  if (error) {
    return (
      <div className="text-red-700 bg-red-50 p-4 rounded max-w-md mx-auto mt-8 text-center">
        {error}
      </div>
    );
  }

  if (!product) {
    return (
      <p className="text-center text-gray-500 py-8">
        Producto no encontrado.
      </p>
    );
  }

  return (
    <div className="max-w-2xl mx-auto mt-8">
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <div className="flex justify-between items-start mb-6">
          <h2 className="text-xl font-semibold text-gray-900">
            {product.description}
          </h2>
          {isAdmin && (
            <div className="flex gap-3 items-center">
              <a
                href={`/products/${product.id}/edit`}
                className="px-4 py-2 bg-blue-600 text-white rounded text-sm no-underline hover:bg-blue-700"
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

        <div className="grid gap-3 mb-6">
          <DetailRow label="UPC" value={product.upcCode} />
          <DetailRow label="Categoría" value={product.categoryCode} />
          <DetailRow
            label="Subcategoría"
            value={product.subCategoryCode}
          />
          <DetailRow
            label="Fecha de creación"
            value={formatDate(product.dateAdded)}
          />
          <DetailRow
            label="Fecha de modificación"
            value={formatDate(product.updatedDate)}
          />
          <DetailRow label="Agregado por" value={product.addedBy} />
          <DetailRow
            label="Modificado por"
            value={product.modifiedBy}
          />
        </div>

        <Link
          href="/products"
          className="text-blue-700 text-sm no-underline hover:underline"
        >
          ← Volver al listado
        </Link>
      </div>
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
    <div className="flex justify-between py-2 border-b border-gray-100">
      <span className="text-sm font-medium text-gray-500">{label}</span>
      <span className="text-sm text-gray-900">{value}</span>
    </div>
  );
}
