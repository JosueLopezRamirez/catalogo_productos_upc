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
    <form onSubmit={handleSubmit} style={styles.form}>
      <h2 style={styles.title}>
        {isEdit ? 'Editar producto' : 'Nuevo producto'}
      </h2>

      {error && <div style={styles.error}>{error}</div>}

      <div style={styles.field}>
        <label htmlFor="upcCode" style={styles.label}>
          Código UPC
        </label>
        <input
          id="upcCode"
          type="text"
          value={upcCode}
          onChange={(e) => setUpcCode(e.target.value)}
          style={styles.input}
          maxLength={14}
          disabled={busy}
        />
      </div>

      <div style={styles.field}>
        <label htmlFor="description" style={styles.label}>
          Descripción
        </label>
        <input
          id="description"
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          style={styles.input}
          disabled={busy}
        />
      </div>

      <div style={styles.field}>
        <label htmlFor="category" style={styles.label}>
          Categoría
        </label>
        <select
          id="category"
          value={categoryCode}
          onChange={(e) => handleCategoryChange(e.target.value)}
          style={styles.select}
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

      <div style={styles.field}>
        <label htmlFor="subcategory" style={styles.label}>
          Subcategoría
        </label>
        <select
          id="subcategory"
          value={subCategoryCode}
          onChange={(e) => setSubCategoryCode(e.target.value)}
          style={styles.select}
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

      <div style={styles.field}>
        <label htmlFor="dateAdded" style={styles.label}>
          Fecha de creación
        </label>
        <input
          id="dateAdded"
          type="datetime-local"
          value={dateAdded}
          onChange={(e) => setDateAdded(e.target.value)}
          style={styles.input}
          disabled={busy}
        />
      </div>

      <div style={styles.field}>
        <label htmlFor="updatedDate" style={styles.label}>
          Fecha de modificación
        </label>
        <input
          id="updatedDate"
          type="datetime-local"
          value={updatedDate}
          onChange={(e) => setUpdatedDate(e.target.value)}
          style={styles.input}
          disabled={busy}
        />
      </div>

      <div style={styles.field}>
        <label htmlFor="addedBy" style={styles.label}>
          Agregado por
        </label>
        <input
          id="addedBy"
          type="text"
          value={addedBy}
          onChange={(e) => setAddedBy(e.target.value)}
          style={styles.input}
          disabled={busy}
        />
      </div>

      <div style={styles.field}>
        <label htmlFor="modifiedBy" style={styles.label}>
          Modificado por
        </label>
        <input
          id="modifiedBy"
          type="text"
          value={modifiedBy}
          onChange={(e) => setModifiedBy(e.target.value)}
          style={styles.input}
          disabled={busy}
        />
      </div>

      <button
        type="submit"
        disabled={busy}
        style={{
          ...styles.button,
          ...(busy ? styles.buttonDisabled : {}),
        }}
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

const styles: Record<string, React.CSSProperties> = {
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
    maxWidth: '500px',
    margin: '2rem auto',
    padding: '2rem',
    border: '1px solid #e0e0e0',
    borderRadius: '8px',
    backgroundColor: '#fff',
  },
  title: {
    fontSize: '1.25rem',
    fontWeight: 600,
    margin: 0,
    color: '#171717',
    textAlign: 'center',
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.25rem',
  },
  label: {
    fontSize: '0.875rem',
    fontWeight: 500,
    color: '#333',
  },
  input: {
    padding: '0.5rem 0.75rem',
    border: '1px solid #ccc',
    borderRadius: '4px',
    fontSize: '1rem',
    color: '#171717',
    backgroundColor: '#fff',
  },
  select: {
    padding: '0.5rem 0.75rem',
    border: '1px solid #ccc',
    borderRadius: '4px',
    fontSize: '1rem',
    color: '#171717',
    backgroundColor: '#fff',
  },
  button: {
    padding: '0.5rem 1rem',
    backgroundColor: '#171717',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    fontSize: '1rem',
    cursor: 'pointer',
    marginTop: '0.5rem',
  },
  buttonDisabled: {
    opacity: 0.5,
    cursor: 'not-allowed',
  },
  error: {
    color: '#d32f2f',
    backgroundColor: '#ffebee',
    padding: '0.5rem 0.75rem',
    borderRadius: '4px',
    fontSize: '0.875rem',
  },
};
