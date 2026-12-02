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
      <p className="text-center text-gray-500 py-8">
        No hay productos para mostrar.
      </p>
    );
  }

  return (
    <table className="w-full border-collapse bg-white rounded-lg overflow-hidden border border-gray-200">
      <thead>
        <tr>
          <th className="text-left px-4 py-3 bg-gray-50 border-b-2 border-gray-200 text-sm font-semibold text-gray-700">
            Descripción
          </th>
          <th className="text-left px-4 py-3 bg-gray-50 border-b-2 border-gray-200 text-sm font-semibold text-gray-700">
            UPC
          </th>
          <th className="text-left px-4 py-3 bg-gray-50 border-b-2 border-gray-200 text-sm font-semibold text-gray-700">
            Categoría
          </th>
          <th className="text-left px-4 py-3 bg-gray-50 border-b-2 border-gray-200 text-sm font-semibold text-gray-700">
            Subcategoría
          </th>
          <th className="text-left px-4 py-3 bg-gray-50 border-b-2 border-gray-200 text-sm font-semibold text-gray-700">
            Fecha creación
          </th>
          <th className="text-left px-4 py-3 bg-gray-50 border-b-2 border-gray-200 text-sm font-semibold text-gray-700">
            Fecha modificación
          </th>
          {isAdmin && (
            <th className="text-left px-4 py-3 bg-gray-50 border-b-2 border-gray-200 text-sm font-semibold text-gray-700">
              Acciones
            </th>
          )}
        </tr>
      </thead>
      <tbody>
        {products.map((product) => (
          <tr key={product.id} className="border-b border-gray-100">
            <td className="px-4 py-2.5 text-sm text-gray-700">
              <Link
                href={`/products/${product.id}`}
                className="text-blue-700 no-underline font-medium hover:underline"
              >
                {product.description}
              </Link>
            </td>
            <td className="px-4 py-2.5 text-sm text-gray-700">
              {product.upcCode}
            </td>
            <td className="px-4 py-2.5 text-sm text-gray-700">
              {product.categoryCode}
            </td>
            <td className="px-4 py-2.5 text-sm text-gray-700">
              {product.subCategoryCode}
            </td>
            <td className="px-4 py-2.5 text-sm text-gray-700">
              {formatDate(product.dateAdded)}
            </td>
            <td className="px-4 py-2.5 text-sm text-gray-700">
              {formatDate(product.updatedDate)}
            </td>
            {isAdmin && (
              <td className="px-4 py-2.5 text-sm text-gray-700">
                <div className="flex gap-2 items-center">
                  <Link
                    href={`/products/${product.id}/edit`}
                    className="px-2 py-1 text-xs bg-blue-600 text-white border-none rounded no-underline hover:bg-blue-700"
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
