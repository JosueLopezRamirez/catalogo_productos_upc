export interface CsvRow {
  Id: string;
  UpcDescription: string;
  UpcCode: string;
  CategoryCode: string;
  SubCategoryCode: string;
  DateAdded: string;
  UpdatedDate: string;
  AddedBy: string;
  ModifiedBy: string;
}

export interface ImportWarning {
  row: string;
  field: string;
  message: string;
  fix: string;
}

export interface ImportError {
  row: string;
  message: string;
}

export interface ImportSummary {
  status: 'success' | 'partial' | 'failed';
  categories: { created: number; existing: number };
  subcategories: { created: number; existing: number };
  products: { created: number; existing: number };
  users: { created: number; existing: number };
  warnings: ImportWarning[];
  errors: ImportError[];
  totalRows: number;
  processedRows: number;
  skippedRows: number;
}

export interface NormalizedRow {
  row: CsvRow;
  rowLabel: string;
  catCode: string;
  subCatCode: string;
  upcCleaned: string;
  description: string;
  dateAdded: Date;
  updatedDate: Date;
}
