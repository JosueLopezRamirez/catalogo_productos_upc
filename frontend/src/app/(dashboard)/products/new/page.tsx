'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ProductForm } from '@/features/products/components/product-form';
import { createProduct } from '@/features/products/services/products.service';
import type { CreateProductDto } from '@/features/products/types/product.types';

export default function NewProductPage() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);

  async function handleSubmit(data: CreateProductDto) {
    setSaving(true);
    try {
      await createProduct(data);
      router.push('/products');
    } catch (err) {
      setSaving(false);
      throw err; // rethrow so ProductForm catches and shows error
    }
  }

  return (
    <ProductForm onSubmit={handleSubmit} isLoading={saving} />
  );
}
