"use client";

import React, { useState, useEffect } from "react";
import { Sidebar } from "@/components/department-manager/layout/Sidebar";
import { DashboardHeader } from "@/components/department-manager/layout/Header";
import { Footer } from "@/components/department-manager/layout/Footer";
import { DoctorToolbar } from "@/components/department-manager/doctors/DoctorToolbar";
import { DepartmentFilterTabs } from "@/components/department-manager/doctors/DepartmentFilterTabs";
import { DoctorCard } from "@/components/department-manager/doctors/DoctorCard";
import { AddDoctorModal } from "@/components/department-manager/doctors/AddDoctorModal";
import { AssignPatientModal } from "@/components/department-manager/doctors/AssignPatientModal";
import { useDoctors } from "@/features/admin/hooks/useDoctors";
import { getDoctors, addDoctor } from "@/features/admin/services/doctor.service";
import { DoctorListItem } from "@/features/admin/types/doctor";
import { Stethoscope, RefreshCw } from "lucide-react";

export default function DoctorsDirectoryPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [initialData, setInitialData] = useState<DoctorListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [assignDoctor, setAssignDoctor] = useState<DoctorListItem | null>(null);

  useEffect(() => {
    getDoctors().then((data) => {
      setInitialData(data);
      setLoading(false);
    });
  }, []);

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

  const handleCreateDoctor = async (doctorData: Omit<DoctorListItem, "id">) => {
    const created = await addDoctor(doctorData);
    addDoctorToState(created);
  };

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

      <AssignPatientModal
        doctor={assignDoctor}
        isOpen={!!assignDoctor}
        onClose={() => setAssignDoctor(null)}
      />
    </div>
  );
}
