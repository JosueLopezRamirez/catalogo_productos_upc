import { apiClient } from '@/shared/lib/api-client';
import type {
  Product,
  Category,
  Subcategory,
  CreateProductDto,
  UpdateProductDto,
} from '../types/product.types';

export async function getProducts(): Promise<Product[]> {
  const res = await apiClient('/products');
  if (!res.ok) throw new Error('Error al obtener productos');
  return res.json();
}

export async function getProduct(id: string): Promise<Product> {
  const res = await apiClient(`/products/${id}`);
  if (!res.ok) throw new Error('Producto no encontrado');
  return res.json();
}

export async function createProduct(
  dto: CreateProductDto,
): Promise<Product> {
  const token =
    typeof window !== 'undefined'
      ? localStorage.getItem('auth-token')
      : null;
  const res = await apiClient('/products', {
    method: 'POST',
    body: JSON.stringify({ ...dto, token }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || 'Error al crear producto');
  }
  return res.json();
}

export async function updateProduct(
  id: string,
  dto: UpdateProductDto,
): Promise<Product> {
  const token =
    typeof window !== 'undefined'
      ? localStorage.getItem('auth-token')
      : null;
  const res = await apiClient(`/products/${id}`, {
    method: 'PUT',
    body: JSON.stringify({ ...dto, token }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || 'Error al actualizar producto');
  }
  return res.json();
}

export async function deleteProduct(id: string): Promise<void> {
  const res = await apiClient(`/products/${id}/delete`);
  if (!res.ok) throw new Error('Error al eliminar producto');
}

export async function getCategories(): Promise<Category[]> {
  const res = await apiClient('/categories');
  if (!res.ok) throw new Error('Error al obtener categorías');
  return res.json();
}

export async function getSubcategories(
  categoryCode: string,
): Promise<Subcategory[]> {
  const res = await apiClient(
    `/categories/${categoryCode}/subcategories`,
  );
  if (!res.ok) throw new Error('Error al obtener subcategorías');
  return res.json();
}
