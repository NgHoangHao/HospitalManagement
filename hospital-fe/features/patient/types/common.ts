export interface PageResponse<T> {
  data: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  isLast: boolean;
  totalRecords?: number;
}

export interface PageRequestParams {
  page?: number;
  size?: number;
  search?: string;
  sortDirection?: "ASC" | "DESC";
  filter?: Record<string, string>;
}

