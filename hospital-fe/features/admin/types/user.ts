export type AdminUserRole =
  | "PATIENT"
  | "DOCTOR"
  | "CASHIER"
  | "DEPARTMENT_MANAGER"
  | "ADMIN";

export type AdminUserStatus = "ACTIVE" | "INACTIVE" | "DELETED" | "FORGOT_PASS";

export type AdminUserGender = "MALE" | "FEMALE" | "OTHER";

export interface AdminUserListItem {
  userId: string;
  fullName: string | null;
  email: string;
  phone: string | null;
  dateOfBirth: string | null;
  gender: AdminUserGender | null;
  address: string | null;
  avatar: string | null;
  status: AdminUserStatus;
  roles: string[];
  primaryRole: AdminUserRole | string | null;
  createdAt: string | null;
  updatedAt: string | null;
  departmentName: string | null;
  specialty: string | null;
  licenseNumber: string | null;
  experienceYears: number | null;
  monthlyTargetHours: number | null;
  employeeCode: string | null;
  citizenId: string | null;
}

export interface AdminUserSummary {
  total: number;
  active: number;
  inactive: number;
  byRole: Record<string, number>;
}

export interface AdminUserPageRequest {
  page?: number;
  size?: number;
  search?: string;
  sortDirection?: "ASC" | "DESC";
  filter?: {
    role?: string;
    status?: string;
    gender?: string;
  };
}

export interface AdminUserPageResponse {
  data: AdminUserListItem[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  isLast: boolean;
}
