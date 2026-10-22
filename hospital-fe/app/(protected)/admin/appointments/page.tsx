"use client";
import React, { useState } from "react";
import { Sidebar } from "@/components/auth/layout/Sidebar";
import { useSidebarStore } from "@/stores/sidebar-store";
import { DashboardHeader } from "@/components/auth/layout/DashboardHeader";
import { AppointmentStats } from "@/admin/components/appointments/AppointmentStats";
import { AppointmentTrendsChart } from "@/admin/components/appointments/AppointmentTrendsChart";
import { AppointmentTypeChart } from "@/admin/components/appointments/AppointmentTypeChart";
import { AppointmentsTable } from "@/admin/components/appointments/AppointmentsTable";
import { useAppointments } from "@/features/admin/hooks/useAppointments";
import { cn } from "@/lib/utils";
export default function AppointmentsPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const collapsed = useSidebarStore((state) => state.collapsed);
  const {
    appointments,
    allAppointmentsCount,
    stats,
    trends,
    typeDistribution,
    loading,
    searchQuery,
    setSearchQuery,
    selectedPeriod,
    setSelectedPeriod,
    sortField,
    sortOrder,
    handleSort,
    selectedIds,
    toggleSelectAll,
    toggleSelectRow,
    handleUpdateStatus,
    handleDelete,
  } = useAppointments();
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
          {/* Section 1: Page Title & Breadcrumb */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">
                Appointments
              </h1>
              <p className="text-xs text-gray-500 font-medium">
                Monitor and manage patient appointments across hospital departments
              </p>
            </div>
          </div>
          {/* Section 2: Statistics Cards (4 Columns) */}
          <AppointmentStats stats={stats} />
          {/* Section 3: Charts (Appointment Trends 1.4fr | Appointment Type 1fr) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-stretch">
            <div className="lg:col-span-7 xl:col-span-7">
              <AppointmentTrendsChart data={trends} />
            </div>
            <div className="lg:col-span-5 xl:col-span-5">
              <AppointmentTypeChart categories={typeDistribution} />
            </div>
          </div>
          {/* Section 4: Appointments Table (Full Width) */}
          <div className="w-full">
            <AppointmentsTable
              appointments={appointments}
              totalCount={allAppointmentsCount}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              selectedPeriod={selectedPeriod}
              onPeriodChange={setSelectedPeriod}
              sortField={sortField}
              sortOrder={sortOrder}
              onSort={handleSort}
              selectedIds={selectedIds}
              onToggleSelectAll={toggleSelectAll}
              onToggleSelectRow={toggleSelectRow}
              onUpdateStatus={handleUpdateStatus}
              onDelete={handleDelete}
            />
          </div>
        </main>
      </div>
      {/* Mobile Sidebar Overlay Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-gray-900/40 backdrop-blur-xs lg:hidden transition-opacity"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}
    </div>
  );
}