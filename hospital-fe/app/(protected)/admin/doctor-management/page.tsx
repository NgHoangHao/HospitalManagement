"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Sidebar } from "@/components/auth/layout/Sidebar";
import { useSidebarStore } from "@/stores/sidebar-store";
import { DashboardHeader } from "@/components/auth/layout/DashboardHeader";
import { Footer } from "@/components/auth/layout/Footer";
import { DoctorToolbar } from "@/doctor/components/DoctorToolbar";
import { DepartmentFilterTabs } from "@/doctor/components/DepartmentFilterTabs";
import { DoctorCard } from "@/doctor/components/DoctorCard";
import { AddDoctorModal } from "@/doctor/components/AddDoctorModal";
import { EditDoctorModal } from "@/doctor/components/EditDoctorModal";
import { DeactivateDoctorModal } from "@/doctor/components/DeactivateDoctorModal";
import { ActivateDoctorModal } from "@/doctor/components/ActivateDoctorModal";
import { AssignPatientModal } from "@/doctor/components/AssignPatientModal";
import { useDoctors } from "@/features/admin/hooks/useDoctors";
import { getDoctors, createDoctor } from "@/features/admin/services/doctor.service";
import { DoctorListItem, DoctorCreateInput } from "@/features/admin/types/doctor";
import { ExcelImportDialog } from "@/features/admin/components/imports/ExcelImportDialog";
import { Stethoscope, RefreshCw } from "lucide-react";

export default function DoctorsDirectoryPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const collapsed = useSidebarStore((state) => state.collapsed);
  const [initialData, setInitialData] = useState<DoctorListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [editingDoctorId, setEditingDoctorId] = useState<string | null>(null);
  const [deactivatingDoctor, setDeactivatingDoctor] = useState<DoctorListItem | null>(null);
  const [activatingDoctor, setActivatingDoctor] = useState<DoctorListItem | null>(null);
  const [assignDoctor, setAssignDoctor] = useState<DoctorListItem | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    getDoctors()
      .then((data) => {
        if (!cancelled) {
          setInitialData(data);
          setLoading(false);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          const httpStatus =
            (err as { response?: { status?: number } })?.response?.status;
          setError(
            httpStatus === 403
              ? "Bạn không có quyền truy cập danh sách bác sĩ."
              : "Không thể tải danh sách bác sĩ. Vui lòng thử lại."
          );
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [retryKey]);

  const {
    selectedDepartment,
    setSelectedDepartment,
    statusFilter,
    setStatusFilter,
    availableCount,
    unavailableCount,
    departments,
    filteredDoctors,
    resetFilters,
    addDoctorToState,
  } = useDoctors({ initialDoctors: initialData });

  const handleCreateDoctor = async (doctorData: DoctorCreateInput) => {
    await createDoctor(doctorData);
    // Reload live list from backend database without creating fake records in doctorsStore
    setRetryKey((k) => k + 1);
  };

  const handleRetry = useCallback(() => {
    setRetryKey((k) => k + 1);
  }, []);

  return (
    <div className="min-h-screen bg-background font-sans antialiased text-foreground">
      {/* Sidebar */}
      <Sidebar
        className={`transition-transform duration-300 ease-in-out z-40 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"} ${collapsed ? "lg:-translate-x-full" : "lg:translate-x-0"}`}
      />

      {/* Main Container */}
      <div className={`flex flex-col min-h-screen transition-[padding-left] duration-300 ${collapsed ? "lg:pl-0" : "lg:pl-64"}`}>
        <DashboardHeader onMenuClick={() => setSidebarOpen(true)} />

        <main className="flex-1 p-4 sm:p-6 lg:p-7 max-w-[1600px] w-full mx-auto space-y-6">
          {/* Breadcrumbs & Page Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
                <span>Dashboard</span>
                <span>/</span>
                <span className="font-semibold text-primary">Doctors</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-foreground tracking-tight flex items-center gap-2.5">
                <Stethoscope className="h-6 w-6 text-primary" />
                <span>Doctors Directory</span>
              </h1>
            </div>
          </div>

          {/* Top Toolbar */}
          <DoctorToolbar
            availableCount={availableCount}
            unavailableCount={unavailableCount}
            statusFilter={statusFilter}
            onStatusFilterChange={setStatusFilter}
            selectedDepartment={selectedDepartment}
            onDepartmentChange={setSelectedDepartment}
            departments={departments}
            onOpenAddModal={() => setIsAddModalOpen(true)}
            onOpenImport={() => setIsImportOpen(true)}
          />

          {/* Department Filter Tabs */}
          <DepartmentFilterTabs
            departments={departments}
            selectedDepartment={selectedDepartment}
            onSelectDepartment={setSelectedDepartment}
          />

          {/* Card Grid / Skeletons / Error / Empty State */}
          {error ? (
            <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-12 text-center space-y-4 shadow-xs">
              <div className="mx-auto h-16 w-16 rounded-full bg-destructive/10 text-destructive flex items-center justify-center">
                <Stethoscope className="h-8 w-8" />
              </div>
              <div>
                <h3 className="font-bold text-lg text-foreground">Không thể tải danh sách</h3>
                <p className="text-xs text-muted-foreground mt-1 max-w-md mx-auto">{error}</p>
              </div>
              <button
                onClick={handleRetry}
                disabled={loading}
                className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-primary/90 transition-colors disabled:opacity-50 cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Thử lại</span>
              </button>
            </div>
          ) : loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 sm:gap-6">
              {[...Array(8)].map((_, i) => (
                <div
                  key={i}
                  className="rounded-2xl border border-border bg-card p-5 space-y-4 animate-pulse"
                >
                  <div className="flex justify-between items-center">
                    <div className="h-5 w-20 rounded-full bg-muted" />
                    <div className="h-4 w-4 rounded-full bg-muted" />
                  </div>
                  <div className="flex flex-col items-center space-y-2 py-2">
                    <div className="h-20 w-20 rounded-full bg-muted" />
                    <div className="h-4 w-32 rounded-md bg-muted" />
                    <div className="h-3 w-24 rounded-md bg-muted" />
                  </div>
                  <div className="h-12 w-full rounded-xl bg-muted" />
                  <div className="h-9 w-full rounded-xl bg-muted" />
                </div>
              ))}
            </div>
          ) : filteredDoctors.length === 0 ? (
            <div className="rounded-2xl border border-border bg-card p-12 text-center space-y-4 shadow-xs">
              <div className="mx-auto h-16 w-16 rounded-full bg-secondary text-primary flex items-center justify-center">
                <Stethoscope className="h-8 w-8" />
              </div>
              <div>
                <h3 className="font-bold text-lg text-foreground">No Doctors Found</h3>
                <p className="text-xs text-muted-foreground mt-1 max-w-md mx-auto">
                  No doctor records matched your active department ("{selectedDepartment}") or status ("{statusFilter}") filters.
                </p>
              </div>
              <button
                onClick={resetFilters}
                className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-primary/90 transition-colors cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Reset All Filters</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 sm:gap-6">
              {filteredDoctors.map((doctor) => (
                <DoctorCard
                  key={doctor.id}
                  doctor={doctor}
                  onAssignPatient={(doc) => setAssignDoctor(doc)}
                  onEdit={(doc) => setEditingDoctorId(doc.id)}
                  onDeactivate={(doc) => setDeactivatingDoctor(doc)}
                  onActivate={(doc) => setActivatingDoctor(doc)}
                />
              ))}
            </div>
          )}

          <Footer />
        </main>
      </div>

      {/* Modals */}
      <AddDoctorModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAddDoctor={handleCreateDoctor}
      />

      <EditDoctorModal
        isOpen={!!editingDoctorId}
        doctorId={editingDoctorId}
        onClose={() => setEditingDoctorId(null)}
        onSuccess={() => {
          setEditingDoctorId(null);
          setRetryKey((k) => k + 1);
        }}
      />

      <DeactivateDoctorModal
        isOpen={!!deactivatingDoctor}
        doctor={deactivatingDoctor}
        onClose={() => setDeactivatingDoctor(null)}
        onSuccess={() => {
          setDeactivatingDoctor(null);
          setRetryKey((k) => k + 1);
        }}
      />

      <ActivateDoctorModal
        isOpen={!!activatingDoctor}
        doctor={activatingDoctor}
        onClose={() => setActivatingDoctor(null)}
        onSuccess={() => {
          setActivatingDoctor(null);
          setRetryKey((k) => k + 1);
        }}
      />

      <AssignPatientModal
        doctor={assignDoctor}
        isOpen={!!assignDoctor}
        onClose={() => setAssignDoctor(null)}
      />

      <ExcelImportDialog
        open={isImportOpen}
        entity="doctors"
        onClose={() => setIsImportOpen(false)}
        onSuccess={handleRetry}
      />
    </div>
  );
}
