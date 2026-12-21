import { api } from "@/lib/axios";
import { ApiResponse } from "@/components/types/ApiResponse";
import {
  AdminUserPageRequest,
  AdminUserPageResponse,
  AdminUserRole,
  AdminUserSummary,
} from "@/features/admin/types/user";

export const ALL_USER_ROLES: AdminUserRole[] = [
  "PATIENT",
  "DOCTOR",
  "CASHIER",
  "DEPARTMENT_MANAGER",
  "ADMIN",
];

export interface RoleDisplayConfig {
  label: string;
  shortLabel: string;
  badgeClass: string;
  dotClass: string;
}

export const ROLE_DISPLAY_CONFIG: Record<string, RoleDisplayConfig> = {
  PATIENT: {
    label: "Patient",
    shortLabel: "Patient",
    badgeClass: "bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950/40 dark:text-teal-300 dark:border-teal-800",
    dotClass: "bg-teal-500",
  },
  DOCTOR: {
    label: "Doctor",
    shortLabel: "Doctor",
    badgeClass: "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-800",
    dotClass: "bg-blue-500",
  },
  CASHIER: {
    label: "Cashier",
    shortLabel: "Cashier",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800",
    dotClass: "bg-emerald-500",
  },
  DEPARTMENT_MANAGER: {
    label: "Department Manager",
    shortLabel: "Dept Manager",
    badgeClass: "bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/40 dark:text-sky-300 dark:border-sky-800",
    dotClass: "bg-sky-500",
  },
  ADMIN: {
    label: "Admin",
    shortLabel: "Admin",
    badgeClass: "bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-950/40 dark:text-violet-300 dark:border-violet-800",
    dotClass: "bg-violet-500",
  },
};

export function getRoleDisplay(role: string | null | undefined): RoleDisplayConfig {
  const key = (role ?? "").toUpperCase();
  return (
    ROLE_DISPLAY_CONFIG[key] ?? {
      label: key || "User",
      shortLabel: key || "User",
      badgeClass: "bg-muted text-muted-foreground border-border",
      dotClass: "bg-muted-foreground",
    }
  );
}

export async function getUsersPage(
  request: AdminUserPageRequest = {}
): Promise<AdminUserPageResponse> {
  const filter: Record<string, string> = {};
  if (request.filter?.role && request.filter.role !== "ALL") {
    filter.role = request.filter.role;
  }
  if (request.filter?.status && request.filter.status !== "ALL") {
    filter.status = request.filter.status;
  }
  if (request.filter?.gender && request.filter.gender !== "ALL") {
    filter.gender = request.filter.gender;
  }

  const payload: Record<string, unknown> = {
    page: request.page ?? 1,
    size: request.size ?? 12,
    sortDirection: request.sortDirection ?? "DESC",
  };
  if (request.search && request.search.trim()) {
    payload.search = request.search.trim();
  }
  if (Object.keys(filter).length > 0) {
    payload.filter = filter;
  }

  const res = await api.post<ApiResponse<AdminUserPageResponse>>("/user/page", payload);
  const pageData = res.data.data;
  return {
    data: pageData?.data ?? [],
    page: pageData?.page ?? request.page ?? 1,
    size: pageData?.size ?? request.size ?? 12,
    totalElements: pageData?.totalElements ?? 0,
    totalPages: pageData?.totalPages ?? 0,
    isLast: pageData?.isLast ?? true,
  };
}

export async function getUserSummary(): Promise<AdminUserSummary> {
  const res = await api.get<ApiResponse<AdminUserSummary>>("/user/summary");
  return {
    total: res.data.data?.total ?? 0,
    active: res.data.data?.active ?? 0,
    inactive: res.data.data?.inactive ?? 0,
    byRole: res.data.data?.byRole ?? {},
  };
}
