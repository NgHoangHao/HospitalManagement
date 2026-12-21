"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  RefreshCw,
  Users,
} from "lucide-react";
import { AdminPageShell } from "@/features/admin/components/layout/AdminPageShell";
import { UserToolbar } from "@/features/admin/components/users/UserToolbar";
import { RoleFilterTabs } from "@/features/admin/components/users/RoleFilterTabs";
import { UsersTable } from "@/features/admin/components/users/UsersTable";
import { UserDetailModal } from "@/features/admin/components/users/UserDetailModal";
import { ImportTypeDialog } from "@/features/admin/components/users/ImportTypeDialog";
import { ExcelImportDialog } from "@/features/admin/components/imports/ExcelImportDialog";
import { EditDoctorModal } from "@/doctor/components/EditDoctorModal";
import { DeactivateDoctorModal } from "@/doctor/components/DeactivateDoctorModal";
import { ActivateDoctorModal } from "@/doctor/components/ActivateDoctorModal";
import {
  ALL_USER_ROLES,
  getUserSummary,
  getUsersPage,
} from "@/features/admin/services/user.service";
import {
  AdminUserListItem,
  AdminUserSummary,
} from "@/features/admin/types/user";
import { DoctorListItem } from "@/features/admin/types/doctor";
import { ImportEntity } from "@/features/admin/types/import";
import { resolveAvatar } from "@/lib/avatar";

function normalizeRoleParam(raw: string | null): string {
  const upper = (raw ?? "").trim().toUpperCase();
  return ALL_USER_ROLES.includes(upper as (typeof ALL_USER_ROLES)[number])
    ? upper
    : "ALL";
}

function toDoctorListItem(user: AdminUserListItem): DoctorListItem {
  const exp = user.experienceYears ?? 0;
  const quota = user.monthlyTargetHours ?? 0;
  return {
    id: user.userId,
    name: user.fullName?.trim() || "(Unnamed)",
    avatar: resolveAvatar(user.avatar),
    department: user.departmentName || "Unassigned",
    specialty: user.specialty || "(No specialty)",
    status: user.status === "ACTIVE" ? "Available" : "Unavailable",
    userStatus: user.status,
    workingDays: `Experience: ${exp} ${exp === 1 ? "year" : "years"}`,
    workingHours: `Quota: ${quota} hrs/month`,
    experienceYears: exp,
    monthlyTargetHours: quota,
  };
}

export function UserManagementPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlRole = normalizeRoleParam(searchParams.get("role"));

  const [selectedRole, setSelectedRole] = useState<string>(urlRole);
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [genderFilter, setGenderFilter] = useState("ALL");
  const [sortDirection, setSortDirection] = useState<"ASC" | "DESC">("DESC");

  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  const [users, setUsers] = useState<AdminUserListItem[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);
  const [summary, setSummary] = useState<AdminUserSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  // Modals
  const [selectedUser, setSelectedUser] = useState<AdminUserListItem | null>(null);
  const [isImportPickerOpen, setIsImportPickerOpen] = useState(false);
  const [importEntity, setImportEntity] = useState<ImportEntity | null>(null);
  const [editingDoctorId, setEditingDoctorId] = useState<string | null>(null);
  const [deactivatingDoctor, setDeactivatingDoctor] = useState<DoctorListItem | null>(null);
  const [activatingDoctor, setActivatingDoctor] = useState<DoctorListItem | null>(null);

  // Sync URL query param -> selectedRole when navigating via redirect/links
  useEffect(() => {
    setSelectedRole(urlRole);
    setPage(1);
  }, [urlRole]);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Fetch summary counts
  useEffect(() => {
    let cancelled = false;
    getUserSummary()
      .then((data) => {
        if (!cancelled) setSummary(data);
      })
      .catch(() => {
        // Non-fatal: pills will fall back cleanly
      });
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  // Fetch paged users
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    getUsersPage({
      page,
      size,
      search: debouncedSearch || undefined,
      sortDirection,
      filter: {
        role: selectedRole !== "ALL" ? selectedRole : undefined,
        status: statusFilter !== "ALL" ? statusFilter : undefined,
        gender: genderFilter !== "ALL" ? genderFilter : undefined,
      },
    })
      .then((res) => {
        if (cancelled) return;
        setUsers(res.data);
        setTotalPages(Math.max(1, res.totalPages));
        setTotalElements(res.totalElements);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const httpStatus = (err as { response?: { status?: number } })?.response?.status;
        setError(
          httpStatus === 403
            ? "You do not have permission to access user management."
            : "Unable to load users. Please try again."
        );
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [page, size, debouncedSearch, selectedRole, statusFilter, genderFilter, sortDirection, reloadKey]);

  const handleSelectRole = (role: string) => {
    setSelectedRole(role);
    setPage(1);
    const nextUrl =
      role === "ALL"
        ? "/admin/user-management"
        : `/admin/user-management?role=${role}`;
    router.replace(nextUrl, { scroll: false });
  };

  const handleResetFilters = () => {
    setSearchInput("");
    setDebouncedSearch("");
    setStatusFilter("ALL");
    setGenderFilter("ALL");
    setSortDirection("DESC");
    setPage(1);
    handleSelectRole("ALL");
  };

  const refreshAll = useCallback(() => {
    setReloadKey((k) => k + 1);
  }, []);

  const startItem = totalElements === 0 ? 0 : (page - 1) * size + 1;
  const endItem = Math.min(page * size, totalElements);

  return (
    <AdminPageShell>
      {/* Breadcrumbs & Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
            <span>Dashboard</span>
            <span>/</span>
            <span className="font-semibold text-primary">Users</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-foreground tracking-tight flex items-center gap-2.5">
            <Users className="h-6 w-6 text-primary" />
            <span>User Management</span>
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            Manage all hospital accounts across Patients, Doctors, Cashiers, Department Managers, and Administrators.
          </p>
        </div>
      </div>

      {/* Top Toolbar (matching department-manager/doctor-management layout) */}
      <UserToolbar
        activeCount={summary?.active ?? 0}
        inactiveCount={summary?.inactive ?? 0}
        searchQuery={searchInput}
        onSearchChange={setSearchInput}
        statusFilter={statusFilter}
        onStatusFilterChange={(val) => {
          setStatusFilter(val);
          setPage(1);
        }}
        genderFilter={genderFilter}
        onGenderFilterChange={(val) => {
          setGenderFilter(val);
          setPage(1);
        }}
        sortDirection={sortDirection}
        onSortDirectionChange={(val) => {
          setSortDirection(val);
          setPage(1);
        }}
        onOpenImport={() => setIsImportPickerOpen(true)}
      />

      {/* Role Filter Tabs */}
      <RoleFilterTabs
        selectedRole={selectedRole}
        onSelectRole={handleSelectRole}
        summary={summary}
      />

      {/* Table / Loading Skeletons / Error / Empty State */}
      {error ? (
        <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-12 text-center space-y-4 shadow-xs">
          <div className="mx-auto h-16 w-16 rounded-full bg-destructive/10 text-destructive flex items-center justify-center">
            <Users className="h-8 w-8" />
          </div>
          <div>
            <h3 className="font-bold text-lg text-foreground">Unable to load users</h3>
            <p className="text-xs text-muted-foreground mt-1 max-w-md mx-auto">{error}</p>
          </div>
          <button
            type="button"
            onClick={refreshAll}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-primary/90 transition-colors disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Retry</span>
          </button>
        </div>
      ) : loading ? (
        <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden animate-pulse">
          <div className="h-11 border-b border-border bg-muted/30" />
          <div className="divide-y divide-border">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="flex items-center gap-4 px-4 py-3.5">
                <div className="h-9 w-9 rounded-full bg-muted shrink-0" />
                <div className="space-y-1.5 flex-1">
                  <div className="h-3.5 w-40 rounded bg-muted" />
                  <div className="h-3 w-56 rounded bg-muted" />
                </div>
                <div className="h-5 w-20 rounded-full bg-muted hidden sm:block" />
                <div className="h-5 w-16 rounded-full bg-muted" />
              </div>
            ))}
          </div>
        </div>
      ) : users.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card p-12 text-center space-y-4 shadow-xs">
          <div className="mx-auto h-16 w-16 rounded-full bg-secondary text-primary flex items-center justify-center">
            <Users className="h-8 w-8" />
          </div>
          <div>
            <h3 className="font-bold text-lg text-foreground">No Users Found</h3>
            <p className="text-xs text-muted-foreground mt-1 max-w-md mx-auto">
              No user accounts matched your current search or filter criteria.
            </p>
          </div>
          <button
            type="button"
            onClick={handleResetFilters}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-primary/90 transition-colors cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Reset All Filters</span>
          </button>
        </div>
      ) : (
        <>
          <UsersTable
            users={users}
            onViewModal={(u) => setSelectedUser(u)}
            onEditDoctor={(u) => setEditingDoctorId(u.userId)}
            onDeactivateDoctor={(u) => setDeactivatingDoctor(toDoctorListItem(u))}
            onActivateDoctor={(u) => setActivatingDoctor(toDoctorListItem(u))}
          />

          {/* Pagination Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-border bg-card px-4 py-3 text-xs text-muted-foreground shadow-xs">
            <div className="flex items-center gap-3">
              <span>
                Showing <strong className="text-foreground">{startItem}–{endItem}</strong> of{" "}
                <strong className="text-foreground">{totalElements}</strong> users
              </span>
              <select
                value={size}
                onChange={(e) => {
                  setSize(Number(e.target.value));
                  setPage(1);
                }}
                className="rounded-lg border border-border bg-background px-2 py-1 text-xs text-foreground cursor-pointer"
                aria-label="Users per page"
              >
                <option value={10}>10 / page</option>
                <option value={20}>20 / page</option>
                <option value={50}>50 / page</option>
              </select>
            </div>

            <div className="flex items-center gap-1.5 self-end sm:self-auto">
              <button
                type="button"
                onClick={() => setPage(1)}
                disabled={page <= 1}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-card hover:bg-muted disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                aria-label="First page"
              >
                <ChevronsLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-card hover:bg-muted disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                aria-label="Previous page"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="px-2.5 text-xs font-semibold text-foreground">
                Page {page} / {totalPages}
              </span>
              <button
                type="button"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-card hover:bg-muted disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                aria-label="Next page"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setPage(totalPages)}
                disabled={page >= totalPages}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-card hover:bg-muted disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                aria-label="Last page"
              >
                <ChevronsRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </>
      )}

      {/* Import Role Picker -> Excel Import Dialog */}
      <ImportTypeDialog
        open={isImportPickerOpen}
        onClose={() => setIsImportPickerOpen(false)}
        onSelect={(entity) => {
          setIsImportPickerOpen(false);
          setImportEntity(entity);
        }}
      />

      {importEntity && (
        <ExcelImportDialog
          open={!!importEntity}
          entity={importEntity}
          onClose={() => setImportEntity(null)}
          onSuccess={refreshAll}
        />
      )}

      {/* Staff / Admin Detail Modal */}
      <UserDetailModal
        user={selectedUser}
        onClose={() => setSelectedUser(null)}
      />

      {/* Doctor Lifecycle Modals */}
      <EditDoctorModal
        isOpen={!!editingDoctorId}
        doctorId={editingDoctorId}
        onClose={() => setEditingDoctorId(null)}
        onSuccess={() => {
          setEditingDoctorId(null);
          refreshAll();
        }}
      />

      <DeactivateDoctorModal
        isOpen={!!deactivatingDoctor}
        doctor={deactivatingDoctor}
        onClose={() => setDeactivatingDoctor(null)}
        onSuccess={() => {
          setDeactivatingDoctor(null);
          refreshAll();
        }}
      />

      <ActivateDoctorModal
        isOpen={!!activatingDoctor}
        doctor={activatingDoctor}
        onClose={() => setActivatingDoctor(null)}
        onSuccess={() => {
          setActivatingDoctor(null);
          refreshAll();
        }}
      />
    </AdminPageShell>
  );
}
