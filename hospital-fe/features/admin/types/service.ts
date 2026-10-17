export interface HospitalService {
  serviceId: string;
  departmentId: string;
  departmentName: string;
  serviceName: string;
  description: string | null;
  price: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateServiceRequest {
  serviceName: string;
  departmentId: string;
  description?: string;
  price: number;
  isActive?: boolean;
}

export interface UpdateServiceRequest {
  serviceName: string;
  departmentId: string;
  description?: string;
  price: number;
  isActive: boolean;
}

export type ServiceStatusFilter = "ALL" | "ACTIVE" | "INACTIVE";

export type ServiceSortOption =
  | "name_asc"
  | "price_desc"
  | "price_asc"
  | "dept_asc"
  | "updated_desc";

export interface ServiceSummaryStats {
  total: number;
  active: number;
  activePercentage: number;
  inactive: number;
  averagePrice: number;
}

export interface DepartmentDistributionItem {
  departmentId: string;
  departmentName: string;
  count: number;
  percentage: number;
}
