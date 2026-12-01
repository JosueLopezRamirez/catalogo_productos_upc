export interface CategoryResponse {
  id: number;
  code: string;
}

export interface SubcategoryResponse {
  id: number;
  code: string;
  categoryId: number;
}
