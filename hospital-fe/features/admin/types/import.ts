export type ImportEntity =
  | "doctors"
  | "cashiers"
  | "department-managers"
  | "department-doctors";

export type ImportColumnType = "text" | "date" | "number" | "enum";

export interface ImportColumnSpec {
  name: string;
  type?: ImportColumnType;
  description?: string;
}

export interface ImportEntitySpec {
  key: ImportEntity;
  title: string;
  description: string;
  endpoint: string;
  columns: ImportColumnSpec[];
  notes?: string[];
}

export interface ExcelImportResult {
  ok: boolean;
  message: string;
  errors: string[];
}
