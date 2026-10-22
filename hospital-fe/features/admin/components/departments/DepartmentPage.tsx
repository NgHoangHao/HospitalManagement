"use client";

import React, { useState } from "react";
import { Sidebar } from "@/components/auth/layout/Sidebar";
import { useSidebarStore } from "@/stores/sidebar-store";
import { DashboardHeader } from "@/components/auth/layout/DashboardHeader";
import { Footer } from "@/components/auth/layout/Footer";
import { DepartmentSummaryCards } from "@/admin/components/departments/DepartmentSummaryCards";
import { StaffBreakdownChart } from "@/admin/components/departments/StaffBreakdownChart";
import { DepartmentToolbar } from "@/admin/components/departments/DepartmentToolbar";
import { DepartmentGrid } from "@/admin/components/departments/DepartmentGrid";
import { DepartmentFormModal } from "@/admin/components/departments/DepartmentFormModal";
import { DeleteDepartmentDialog } from "@/admin/components/departments/DeleteDepartmentDialog";
import { useDepartments } from "@/features/admin/hooks/useDepartments";
import { Department, DepartmentRequest } from "@/features/admin/types/department";
import { cn } from "@/lib/utils";

export default function DepartmentsPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const collapsed = useSidebarStore((state) => state.collapsed);

  // Form modal state
  const [formOpen, setFormOpen] = useState(false);
  const [editingDepartment, setEditingDepartment] = useState<Department | null>(null);

  // Delete dialog state
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletingDepartment, setDeletingDepartment] = useState<Department | null>(null);

  const {
    departments,
    staffBreakdown,
    stats,
    loading,
    error,
    searchQuery,
    setSearchQuery,
    staffFilter,
    setStaffFilter,
    locationFilter,
    setLocationFilter,
    resetFilters,
    addDepartment,
    editDepartment,
    removeDepartment,
  } = useDepartments();

  // ── Handlers ─────────────────────────────────────────────────────────────────

  const handleOpenAdd = () => {
    setEditingDepartment(null);
    setFormOpen(true);
  };

  const handleOpenEdit = (dept: Department) => {
    setEditingDepartment(dept);
    setFormOpen(true);
  };

  const handleOpenDelete = (dept: Department) => {
    setDeletingDepartment(dept);
    setDeleteOpen(true);
  };

  const handleFormSubmit = async (data: DepartmentRequest) => {
    if (editingDepartment) {
      await editDepartment(editingDepartment.departmentId, data);
    } else {
      await addDepartment(data);
    }
  };

  const handleDeleteConfirm = async (departmentId: string) => {
    await removeDepartment(departmentId);
  };

  // ── Render ───────────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-background font-sans antialiased text-foreground">
      {/* Fixed Left Sidebar */}
      <Sidebar
        className={cn(
          "transition-transform duration-300 ease-in-out z-40",
          sidebarOpen ? "translate-x-0" : "-translate-x-full",
          collapsed ? "lg:-translate-x-full" : "lg:translate-x-0"
        )}
      />

      {/* Main Content Area */}
      <div className={`flex flex-col min-h-screen transition-[padding-left] duration-300 ${collapsed ? "lg:pl-0" : "lg:pl-64"}`}>
        <DashboardHeader onMenuClick={() => setSidebarOpen(true)} />

        <main className="flex-1 p-4 sm:p-6 lg:p-7 max-w-[1600px] w-full mx-auto space-y-5 lg:space-y-6">
          {/* Section 1: Page Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">
                Departments
              </h1>
              <p className="text-xs text-gray-500 font-medium">
                Manage hospital clinical divisions, specialty teams, and staffing distribution
              </p>
            </div>
          </div>

          {/* Error Banner */}
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 font-medium">
              {error}
            </div>
          )}

          {/* Section 2: Summary Cards + Chart */}
          <div className="grid grid-cols-1 lg:grid-cols-[180px_1fr] gap-4 lg:gap-5 items-stretch">
            <DepartmentSummaryCards stats={stats} />
            <StaffBreakdownChart data={staffBreakdown} />
          </div>

          {/* Section 3: Toolbar */}
          <DepartmentToolbar
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            staffFilter={staffFilter}
            onStaffFilterChange={setStaffFilter}
            locationFilter={locationFilter}
            onLocationFilterChange={setLocationFilter}
            onReset={resetFilters}
            totalCount={departments.length}
            onAddDepartment={handleOpenAdd}
          />

          {/* Section 4: Grid */}
          {loading ? (
            <div className="flex items-center justify-center py-20 text-sm text-gray-400 font-medium">
              <svg
                className="mr-2 h-5 w-5 animate-spin text-teal-500"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8v8z"
                />
              </svg>
              Loading departments…
            </div>
          ) : (
            <DepartmentGrid
              departments={departments}
              onCardClick={(id) => console.log("View department:", id)}
              onEdit={handleOpenEdit}
              onDelete={handleOpenDelete}
            />
          )}

          {/* Section 5: Footer */}
          <Footer />
        </main>
      </div>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-foreground/40 backdrop-blur-xs lg:hidden transition-opacity"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Add / Edit Department Sheet */}
      <DepartmentFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        department={editingDepartment}
        onSubmit={handleFormSubmit}
      />

      {/* Delete Confirmation Dialog */}
      <DeleteDepartmentDialog
        open={deleteOpen}
        department={deletingDepartment}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}
