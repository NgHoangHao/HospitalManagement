"use client";

import React, { useState } from "react";
import { AxiosError } from "axios";
import { DepartmentManagerPageShell } from "@/features/department-manager/components/layout/DepartmentManagerPageShell";
import { DoctorToolbar } from "@/features/department-manager/components/doctors/DoctorToolbar";
import { DepartmentFilterTabs } from "@/features/department-manager/components/doctors/DepartmentFilterTabs";
import { DoctorCard } from "@/features/department-manager/components/doctors/DoctorCard";
import { AddDoctorModal } from "@/features/doctor/components/AddDoctorModal";
import { AssignPatientModal } from "@/features/department-manager/components/doctors/AssignPatientModal";
import { EditDoctorModal } from "@/features/doctor/components/EditDoctorModal";
import { DeactivateDoctorModal } from "@/features/doctor/components/DeactivateDoctorModal";
import { ActivateDoctorModal } from "@/features/doctor/components/ActivateDoctorModal";
import {
  useCreateDepartmentDoctor,
  useDepartmentDoctors,
} from "@/features/department-manager/hooks/useDepartmentDoctors";
import { useDoctorFilters } from "@/features/department-manager/hooks/useDoctorFilters";
import { ExcelImportDialog } from "@/features/admin/components/imports/ExcelImportDialog";
import { useCurrentUser } from "@/features/auth/hooks/use-current-user";
import { DoctorCreateInput, DoctorListItem } from "@/features/department-manager/types/doctor";
import { Stethoscope, RefreshCw, Building2, ShieldAlert } from "lucide-react";

const DOCTOR_DETAILS_BASE_PATH = "/department-manager/doctor-management";

export function DoctorManagementPage() {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [editingDoctorId, setEditingDoctorId] = useState<string | null>(null);
  const [deactivatingDoctor, setDeactivatingDoctor] = useState<DoctorListItem | null>(null);
  const [activatingDoctor, setActivatingDoctor] = useState<DoctorListItem | null>(null);
  const [assignDoctor, setAssignDoctor] = useState<DoctorListItem | null>(null);

  const { data: currentUser } = useCurrentUser();
  const departmentId = currentUser?.data?.departmentId ?? null;
  const departmentName = currentUser?.data?.departmentName ?? null;
  const lockedDepartment =
    departmentId && departmentName
      ? { departmentId, departmentName }
      : null;

  const doctorsQuery = useDepartmentDoctors();
  const createDoctor = useCreateDepartmentDoctor();

  const doctors = doctorsQuery.data ?? [];
  const loading = doctorsQuery.isLoading;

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
  } = useDoctorFilters({ doctors, departmentName });

  const handleCreateDoctor = async (doctorData: DoctorCreateInput) => {
    await createDoctor.mutateAsync(doctorData);
  };

  const handleRetry = () => {
    doctorsQuery.refetch();
  };

  const queryError = doctorsQuery.error as AxiosError<{ message?: string }> | null;
  const isForbidden = queryError?.response?.status === 403;

  return (
    <DepartmentManagerPageShell>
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
              {departmentName && (
                <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1.5">
                  <Building2 className="h-3.5 w-3.5 text-primary" />
                  <span>{departmentName}</span>
                </p>
              )}
            </div>
          </div>

          {isForbidden ? (
            <div className="rounded-2xl border border-border bg-card p-12 text-center space-y-4 shadow-xs">
              <div className="mx-auto h-16 w-16 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center">
                <ShieldAlert className="h-8 w-8" />
              </div>
              <div>
                <h3 className="font-bold text-lg text-foreground">Unable to access doctor list</h3>
                <p className="text-xs text-muted-foreground mt-1 max-w-md mx-auto">
                  {queryError?.response?.data?.message ||
                    "Your account is not assigned to any department. Please contact an administrator."}
                </p>
              </div>
              <button
                onClick={handleRetry}
                className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-primary/90 transition-colors cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Retry</span>
              </button>
            </div>
          ) : (
            <>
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
                canAddDoctor={Boolean(lockedDepartment)}
              />

              {/* Department Filter Tabs */}
              <DepartmentFilterTabs
                departments={departments}
                selectedDepartment={selectedDepartment}
                onSelectDepartment={setSelectedDepartment}
              />

              {/* Card Grid / Skeletons / Empty State */}
              {loading ? (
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
              ) : doctorsQuery.isError ? (
                <div className="rounded-2xl border border-border bg-card p-12 text-center space-y-4 shadow-xs">
                  <div>
                    <h3 className="font-bold text-lg text-foreground">Unable to load doctor list</h3>
                    <p className="text-xs text-muted-foreground mt-1 max-w-md mx-auto">
                      {queryError?.response?.data?.message ||
                        "Please check your connection and try again."}
                    </p>
                  </div>
                  <button
                    onClick={handleRetry}
                    className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-primary/90 transition-colors cursor-pointer"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span>Retry</span>
                  </button>
                </div>
              ) : filteredDoctors.length === 0 ? (
                <div className="rounded-2xl border border-border bg-card p-12 text-center space-y-4 shadow-xs">
                  <div className="mx-auto h-16 w-16 rounded-full bg-secondary text-primary flex items-center justify-center">
                    <Stethoscope className="h-8 w-8" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-foreground">
                      {doctors.length === 0 ? "Your department has no doctors" : "No Doctors Found"}
                    </h3>
                    <p className="text-xs text-muted-foreground mt-1 max-w-md mx-auto">
                      {doctors.length === 0
                        ? "Add your first doctor to start managing duty schedules and patients."
                        : `No doctor records matched your active department ("${selectedDepartment}") or status ("${statusFilter}") filters.`}
                    </p>
                  </div>
                  {doctors.length === 0 ? (
                    <button
                      onClick={() => setIsAddModalOpen(true)}
                      disabled={!lockedDepartment}
                      className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-primary/90 transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <Stethoscope className="h-3.5 w-3.5" />
                      <span>Add Doctor</span>
                    </button>
                  ) : (
                    <button
                      onClick={resetFilters}
                      className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-primary/90 transition-colors cursor-pointer"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      <span>Reset All Filters</span>
                    </button>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 sm:gap-6">
                  {filteredDoctors.map((doctor) => (
                    <DoctorCard
                      key={doctor.id}
                      doctor={doctor}
                      detailsBasePath={DOCTOR_DETAILS_BASE_PATH}
                      onAssignPatient={(doc) => setAssignDoctor(doc)}
                      onEdit={(doc) => setEditingDoctorId(doc.id)}
                      onDeactivate={(doc) => setDeactivatingDoctor(doc)}
                      onActivate={(doc) => setActivatingDoctor(doc)}
                    />
                  ))}
                </div>
              )}
            </>
          )}

      {/* Modals */}
      <AddDoctorModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAddDoctor={handleCreateDoctor}
        lockedDepartment={lockedDepartment}
      />

      <EditDoctorModal
        isOpen={Boolean(editingDoctorId)}
        doctorId={editingDoctorId}
        onClose={() => setEditingDoctorId(null)}
        onSuccess={handleRetry}
        lockedDepartment={lockedDepartment}
      />

      <DeactivateDoctorModal
        isOpen={Boolean(deactivatingDoctor)}
        doctor={deactivatingDoctor}
        onClose={() => setDeactivatingDoctor(null)}
        onSuccess={handleRetry}
      />

      <ActivateDoctorModal
        isOpen={Boolean(activatingDoctor)}
        doctor={activatingDoctor}
        onClose={() => setActivatingDoctor(null)}
        onSuccess={handleRetry}
      />

      <AssignPatientModal
        doctor={assignDoctor}
        isOpen={!!assignDoctor}
        onClose={() => setAssignDoctor(null)}
      />

      <ExcelImportDialog
        open={isImportOpen}
        entity="department-doctors"
        onClose={() => setIsImportOpen(false)}
        onSuccess={() => {
          doctorsQuery.refetch();
        }}
      />
    </DepartmentManagerPageShell>
  );
}
