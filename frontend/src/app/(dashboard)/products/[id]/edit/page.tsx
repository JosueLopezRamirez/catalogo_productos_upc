'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { ProductForm } from '@/features/products/components/product-form';
import {
  getProduct,
  updateProduct,
  getProducts,
} from '@/features/products/services/products.service';
import type {
  Product,
  CreateProductDto,
} from '@/features/products/types/product.types';

interface Props {
  params: Promise<{ id: string }>;
}

export default function EditProductPage({ params }: Props) {
  const { id } = use(params);
  const router = useRouter();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getProduct(id)
      .then(setProduct)
      .catch((err) =>
        setError(
          err instanceof Error
            ? err.message
            : 'Error al cargar producto',
        ),
      )
      .finally(() => setLoading(false));
  }, [id]);

  async function handleSubmit(data: CreateProductDto) {
    setSaving(true);
    setError(null);
    try {
      await updateProduct(id, data);
      router.push('/products');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Error al actualizar producto',
      );
      throw err; // rethrow so ProductForm can catch
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <p style={{ textAlign: 'center', color: '#666', padding: '2rem' }}>
        Cargando producto…
      </p>
    );
  }

  if (error && !product) {
    return (
      <div
        style={{
          color: '#d32f2f',
          backgroundColor: '#ffebee',
          padding: '1rem',
          borderRadius: '4px',
          maxWidth: '500px',
          margin: '2rem auto',
          textAlign: 'center',
        }}
      >
        {error}
      </div>
    );
  }

  return (
    <ProductForm
      initialData={product}
      onSubmit={handleSubmit}
      isLoading={saving}
    />
  );
}
