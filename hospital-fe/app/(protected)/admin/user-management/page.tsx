import React, { Suspense } from "react";
import { AdminPageShell } from "@/features/admin/components/layout/AdminPageShell";
import { UserManagementPage } from "@/features/admin/components/users/UserManagementPage";

export default function AdminUsersPage() {
  return (
    <Suspense
      fallback={
        <AdminPageShell>
          <div className="flex h-64 items-center justify-center rounded-2xl border border-border bg-card shadow-sm">
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          </div>
        </AdminPageShell>
      }
    >
      <UserManagementPage />
    </Suspense>
  );
}
