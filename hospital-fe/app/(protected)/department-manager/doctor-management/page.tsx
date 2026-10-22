"use client";

import React, { useState } from "react";
import { AxiosError } from "axios";
import { Sidebar } from "@/components/department-manager/layout/Sidebar";
import { DashboardHeader } from "@/components/department-manager/layout/Header";
import { Footer } from "@/components/department-manager/layout/Footer";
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
import { useCurrentUser } from "@/features/auth/hooks/use-current-user";
import { DoctorCreateInput, DoctorListItem } from "@/features/department-manager/types/doctor";
import { Stethoscope, RefreshCw, Building2, ShieldAlert } from "lucide-react";

const DOCTOR_DETAILS_BASE_PATH = "/department-manager/doctor-management";

export default function DoctorsDirectoryPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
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
    <div className="min-h-screen bg-background font-sans antialiased text-foreground">
      {/* Sidebar */}
      <Sidebar
        className={`transition-transform duration-300 ease-in-out z-40 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      />

      {/* Main Container */}
      <div className="lg:pl-64 flex flex-col min-h-screen">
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
                <h3 className="font-bold text-lg text-foreground">KhÃƒÂ´ng thÃ¡Â»Æ’ truy cÃ¡ÂºÂ­p danh sÃƒÂ¡ch bÃƒÂ¡c sÃ„Â©</h3>
                <p className="text-xs text-muted-foreground mt-1 max-w-md mx-auto">
                  {queryError?.response?.data?.message ||
                    "TÃƒÂ i khoÃ¡ÂºÂ£n cÃ¡Â»Â§a bÃ¡ÂºÂ¡n chÃ†Â°a Ã„â€˜Ã†Â°Ã¡Â»Â£c gÃƒÂ¡n vÃƒÂ o khoa nÃƒÂ o. Vui lÃƒÂ²ng liÃƒÂªn hÃ¡Â»â€¡ quÃ¡ÂºÂ£n trÃ¡Â»â€¹ viÃƒÂªn."}
                </p>
              </div>
              <button
                onClick={handleRetry}
                className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-primary/90 transition-colors cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>ThÃ¡Â»Â­ lÃ¡ÂºÂ¡i</span>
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
                    <h3 className="font-bold text-lg text-foreground">KhÃƒÂ´ng thÃ¡Â»Æ’ tÃ¡ÂºÂ£i danh sÃƒÂ¡ch bÃƒÂ¡c sÃ„Â©</h3>
                    <p className="text-xs text-muted-foreground mt-1 max-w-md mx-auto">
                      {queryError?.response?.data?.message ||
                        "Vui lÃƒÂ²ng kiÃ¡Â»Æ’m tra kÃ¡ÂºÂ¿t nÃ¡Â»â€˜i tÃ¡Â»â€ºi mÃƒÂ¡y chÃ¡Â»Â§ vÃƒÂ  thÃ¡Â»Â­ lÃ¡ÂºÂ¡i."}
                    </p>
                  </div>
                  <button
                    onClick={handleRetry}
                    className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-primary/90 transition-colors cursor-pointer"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span>ThÃ¡Â»Â­ lÃ¡ÂºÂ¡i</span>
                  </button>
                </div>
              ) : filteredDoctors.length === 0 ? (
                <div className="rounded-2xl border border-border bg-card p-12 text-center space-y-4 shadow-xs">
                  <div className="mx-auto h-16 w-16 rounded-full bg-secondary text-primary flex items-center justify-center">
                    <Stethoscope className="h-8 w-8" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-foreground">
                      {doctors.length === 0 ? "Khoa cÃ¡Â»Â§a bÃ¡ÂºÂ¡n chÃ†Â°a cÃƒÂ³ bÃƒÂ¡c sÃ„Â©" : "No Doctors Found"}
                    </h3>
                    <p className="text-xs text-muted-foreground mt-1 max-w-md mx-auto">
                      {doctors.length === 0
                        ? "ThÃƒÂªm bÃƒÂ¡c sÃ„Â© Ã„â€˜Ã¡ÂºÂ§u tiÃƒÂªn cho khoa Ã„â€˜Ã¡Â»Æ’ bÃ¡ÂºÂ¯t Ã„â€˜Ã¡ÂºÂ§u quÃ¡ÂºÂ£n lÃƒÂ½ lÃ¡Â»â€¹ch trÃ¡Â»Â±c vÃƒÂ  bÃ¡Â»â€¡nh nhÃƒÂ¢n."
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
                      <span>ThÃƒÂªm bÃƒÂ¡c sÃ„Â©</span>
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

          <Footer />
        </main>
      </div>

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
    </div>
  );
}
