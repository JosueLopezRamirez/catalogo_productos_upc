export interface Product {
  id: number;
  upcCode: string;
  description: string;
  categoryCode: string;
  subCategoryCode: string;
  dateAdded: string;
  updatedDate: string;
  addedBy: string;
  modifiedBy: string;
}

export interface Category {
  id: number;
  code: string;
}

export interface Subcategory {
  id: number;
  code: string;
  categoryId: number;
}

export interface CreateProductDto {
  upcCode: string;
  description: string;
  categoryCode: string;
  subCategoryCode: string;
  dateAdded: string;
  updatedDate: string;
  addedBy: string;
  modifiedBy: string;
}

export type UpdateProductDto = Partial<CreateProductDto>;
