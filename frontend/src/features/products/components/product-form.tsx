'use client';

import { useState, useEffect, type FormEvent } from 'react';
import type {
  Product,
  Category,
  Subcategory,
  CreateProductDto,
} from '../types/product.types';
import {
  getCategories,
  getSubcategories,
  getProducts,
} from '../services/products.service';
import { useAuth } from '@/features/auth/hooks/use-auth';

interface ProductFormProps {
  initialData?: Product | null;
  onSubmit: (data: CreateProductDto) => Promise<void>;
  isLoading?: boolean;
}

export function ProductForm({
  initialData,
  onSubmit,
  isLoading: externalLoading = false,
}: ProductFormProps) {
  const { user } = useAuth();

  const [upcCode, setUpcCode] = useState(initialData?.upcCode ?? '');
  const [description, setDescription] = useState(
    initialData?.description ?? '',
  );
  const [categoryCode, setCategoryCode] = useState(
    initialData?.categoryCode ?? '',
  );
  const [subCategoryCode, setSubCategoryCode] = useState(
    initialData?.subCategoryCode ?? '',
  );
  const [dateAdded, setDateAdded] = useState(
    initialData?.dateAdded
      ? toDatetimeLocal(initialData.dateAdded)
      : toDatetimeLocal(new Date().toISOString()),
  );
  const [updatedDate, setUpdatedDate] = useState(
    initialData?.updatedDate
      ? toDatetimeLocal(initialData.updatedDate)
      : toDatetimeLocal(new Date().toISOString()),
  );
  const [addedBy, setAddedBy] = useState(
    initialData?.addedBy ?? user?.email ?? '',
  );
  const [modifiedBy, setModifiedBy] = useState(
    initialData?.modifiedBy ?? user?.email ?? '',
  );

  const [categories, setCategories] = useState<Category[]>([]);
  const [subcategories, setSubcategories] = useState<Subcategory[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [allUpcs, setAllUpcs] = useState<string[]>([]);

  const isEdit = !!initialData;

  // Load categories
  useEffect(() => {
    getCategories()
      .then(setCategories)
      .catch(() => setError('Error al cargar categorías'));
  }, []);

  // Load all UPCs for duplicate check
  useEffect(() => {
    getProducts()
      .then((products) => setAllUpcs(products.map((p) => p.upcCode)))
      .catch(() => {});
  }, []);

  // Load subcategories when category changes
  useEffect(() => {
    if (!categoryCode) {
      setSubcategories([]);
      return;
    }
    getSubcategories(categoryCode)
      .then(setSubcategories)
      .catch(() => setSubcategories([]));
  }, [categoryCode]);

  function handleCategoryChange(code: string) {
    setCategoryCode(code);
    // Reset subcategory when category changes
    setSubCategoryCode('');
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    // Frontend validation
    if (!upcCode.trim()) {
      setError('El código UPC es requerido');
      return;
    }
    if (!description.trim()) {
      setError('La descripción es requerida');
      return;
    }
    if (!categoryCode) {
      setError('La categoría es requerida');
      return;
    }
    if (!subCategoryCode) {
      setError('La subcategoría es requerida');
      return;
    }
    if (!dateAdded) {
      setError('La fecha de creación es requerida');
      return;
    }
    if (!updatedDate) {
      setError('La fecha de modificación es requerida');
      return;
    }
    if (!addedBy.trim()) {
      setError('El campo "Agregado por" es requerido');
      return;
    }
    if (!modifiedBy.trim()) {
      setError('El campo "Modificado por" es requerido');
      return;
    }

    // UPC duplicate check (only for create, or if UPC changed for edit)
    const upcExists = allUpcs.some((u) => u === upcCode.trim());
    if (!isEdit && upcExists) {
      setError('El UPC ya existe');
      return;
    }
    if (isEdit && upcCode.trim() !== initialData?.upcCode && upcExists) {
      setError('El UPC ya existe');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        upcCode: upcCode.trim(),
        description: description.trim(),
        categoryCode,
        subCategoryCode,
        dateAdded: new Date(dateAdded).toISOString(),
        updatedDate: new Date(updatedDate).toISOString(),
        addedBy: addedBy.trim(),
        modifiedBy: modifiedBy.trim(),
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Error al guardar producto',
      );
    } finally {
      setSubmitting(false);
    }
  }

  const busy = submitting || externalLoading;

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-4 max-w-xl mx-auto mt-8 p-6 border border-gray-200 rounded-lg bg-white"
    >
      <h2 className="text-xl font-semibold text-gray-900">
        {isEdit ? 'Editar producto' : 'Nuevo producto'}
      </h2>

      {error && (
        <div className="text-red-700 bg-red-50 px-3 py-2 rounded text-sm">
          {error}
        </div>
      )}

      <div className="flex flex-col gap-1">
        <label htmlFor="upcCode" className="text-sm font-medium text-gray-700">
          Código UPC
        </label>
        <input
          id="upcCode"
          type="text"
          value={upcCode}
          onChange={(e) => setUpcCode(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded text-base text-gray-900 bg-white disabled:opacity-50"
          maxLength={14}
          disabled={busy}
        />
      </div>

      <div className="flex flex-col gap-1">
        <label
          htmlFor="description"
          className="text-sm font-medium text-gray-700"
        >
          Descripción
        </label>
        <input
          id="description"
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded text-base text-gray-900 bg-white disabled:opacity-50"
          disabled={busy}
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="category" className="text-sm font-medium text-gray-700">
          Categoría
        </label>
        <select
          id="category"
          value={categoryCode}
          onChange={(e) => handleCategoryChange(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded text-base text-gray-900 bg-white disabled:opacity-50"
          disabled={busy}
        >
          <option value="">Seleccionar categoría</option>
          {categories.map((c) => (
            <option key={c.id} value={c.code}>
              {c.code}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-1">
        <label
          htmlFor="subcategory"
          className="text-sm font-medium text-gray-700"
        >
          Subcategoría
        </label>
        <select
          id="subcategory"
          value={subCategoryCode}
          onChange={(e) => setSubCategoryCode(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded text-base text-gray-900 bg-white disabled:opacity-50"
          disabled={busy || !categoryCode}
        >
          <option value="">Seleccionar subcategoría</option>
          {subcategories.map((s) => (
            <option key={s.id} value={s.code}>
              {s.code}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-1">
        <label
          htmlFor="dateAdded"
          className="text-sm font-medium text-gray-700"
        >
          Fecha de creación
        </label>
        <input
          id="dateAdded"
          type="datetime-local"
          value={dateAdded}
          onChange={(e) => setDateAdded(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded text-base text-gray-900 bg-white disabled:opacity-50"
          disabled={busy}
        />
      </div>

      <div className="flex flex-col gap-1">
        <label
          htmlFor="updatedDate"
          className="text-sm font-medium text-gray-700"
        >
          Fecha de modificación
        </label>
        <input
          id="updatedDate"
          type="datetime-local"
          value={updatedDate}
          onChange={(e) => setUpdatedDate(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded text-base text-gray-900 bg-white disabled:opacity-50"
          disabled={busy}
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="addedBy" className="text-sm font-medium text-gray-700">
          Agregado por
        </label>
        <input
          id="addedBy"
          type="text"
          value={addedBy}
          onChange={(e) => setAddedBy(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded text-base text-gray-900 bg-white disabled:opacity-50"
          disabled={busy}
        />
      </div>

      <div className="flex flex-col gap-1">
        <label
          htmlFor="modifiedBy"
          className="text-sm font-medium text-gray-700"
        >
          Modificado por
        </label>
        <input
          id="modifiedBy"
          type="text"
          value={modifiedBy}
          onChange={(e) => setModifiedBy(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded text-base text-gray-900 bg-white disabled:opacity-50"
          disabled={busy}
        />
      </div>

      <button
        type="submit"
        disabled={busy}
        className="px-4 py-2 bg-gray-900 text-white rounded text-base cursor-pointer mt-2 hover:bg-gray-800 disabled:opacity-50"
      >
        {submitting
          ? 'Guardando…'
          : isEdit
            ? 'Actualizar'
            : 'Crear producto'}
      </button>
    </form>
  );
}

function toDatetimeLocal(isoString: string): string {
  const date = new Date(isoString);
  if (isNaN(date.getTime())) return '';
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
}
