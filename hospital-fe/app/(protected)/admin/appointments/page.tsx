"use client";
import React from "react";
import { AlertCircle, RefreshCw } from "lucide-react";
import { AppointmentStats } from "@/features/admin/components/appointments/AppointmentStats";
import { AppointmentTrendsChart } from "@/features/admin/components/appointments/AppointmentTrendsChart";
import { AppointmentTypeChart } from "@/features/admin/components/appointments/AppointmentTypeChart";
import { AppointmentsTable } from "@/features/admin/components/appointments/AppointmentsTable";
import { AdminPageShell } from "@/features/admin/components/layout/AdminPageShell";
import { useAppointments } from "@/features/admin/hooks/useAppointments";

export default function AppointmentsPage() {
  const {
    departments,
    departmentId,
    setDepartmentId,
    appointments,
    allAppointmentsCount,
    stats,
    trends,
    typeDistribution,
    loading,
    error,
    refresh,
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
  } = useAppointments();

  return (
    <AdminPageShell>
      {/* Section 1: Page Title & Department filter */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">
            Appointments
          </h1>
          <p className="text-xs text-gray-500 font-medium">
            Appointments of one department, in queue order for the selected day
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="department-filter" className="text-xs font-semibold text-gray-600">
            Department
          </label>
          <select
            id="department-filter"
            value={departmentId}
            onChange={(event) => setDepartmentId(event.target.value)}
            disabled={departments.length === 0}
            className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-gray-700 outline-none focus:ring-2 focus:ring-teal-500/20 disabled:opacity-60"
          >
            {departments.length === 0 && <option value="">No departments</option>}
            {departments.map((department) => (
              <option key={department.departmentId} value={department.departmentId}>
                {department.departmentName}
              </option>
            ))}
          </select>
          <button
            onClick={() => void refresh()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {departments.length === 0 && !error && !loading && (
        <div className="rounded-xl border border-dashed border-gray-300 px-5 py-10 text-center">
          <p className="text-sm font-semibold text-gray-800">No departments yet</p>
          <p className="text-xs text-gray-500">
            Appointments are grouped by department. Create a department first.
          </p>
        </div>
      )}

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
        />
      </div>
    </AdminPageShell>
  );
}
