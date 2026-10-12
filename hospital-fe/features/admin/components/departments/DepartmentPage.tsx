"use client";

import React, { useState } from "react";
import { Sidebar } from "@/components/auth/layout/Sidebar";
import { DashboardHeader } from "@/components/auth/layout/DashboardHeader";
import { Footer } from "@/components/auth/layout/Footer";
import { DepartmentSummaryCards } from "@/admin/components/departments/DepartmentSummaryCards";
import { StaffBreakdownChart } from "@/admin/components/departments/StaffBreakdownChart";
import { DepartmentToolbar } from "@/admin/components/departments/DepartmentToolbar";
import { DepartmentGrid } from "@/admin/components/departments/DepartmentGrid";
import { useDepartments } from "@/features/admin/hooks/useDepartments";
import { cn } from "@/lib/utils";

export default function DepartmentsPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const {
    departments,
    allCount,
    staffBreakdown,
    stats,
    loading,
    searchQuery,
    setSearchQuery,
    staffFilter,
    setStaffFilter,
    locationFilter,
    setLocationFilter,
    resetFilters,
  } = useDepartments();

  return (
    <div className="min-h-screen bg-background font-sans antialiased text-foreground">
      {/* Fixed Left Sidebar */}
      <Sidebar
        className={cn(
          "transition-transform duration-300 ease-in-out z-40",
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      />

      {/* Main Content Area */}
      <div className="lg:pl-64 flex flex-col min-h-screen">
        <DashboardHeader onMenuClick={() => setSidebarOpen(true)} />

        <main className="flex-1 p-4 sm:p-6 lg:p-7 max-w-[1600px] w-full mx-auto space-y-5 lg:space-y-6">
          {/* Section 1: Page Header Title */}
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

          {/* Section 2: Top Summary Cards (180px Desktop) + Staff Breakdown Chart */}
          <div className="grid grid-cols-1 lg:grid-cols-[180px_1fr] gap-4 lg:gap-5 items-stretch">
            <DepartmentSummaryCards stats={stats} />
            <StaffBreakdownChart data={staffBreakdown} />
          </div>

          {/* Section 3: Search & Filter Toolbar */}
          <DepartmentToolbar
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            staffFilter={staffFilter}
            onStaffFilterChange={setStaffFilter}
            locationFilter={locationFilter}
            onLocationFilterChange={setLocationFilter}
            onReset={resetFilters}
            totalCount={departments.length}
          />

          {/* Section 4: 4-Column Department Grid */}
          <DepartmentGrid
            departments={departments}
            onCardClick={(id) => {
              console.log("Navigating to department details:", id);
            }}
          />

          {/* Section 5: Footer */}
          <Footer />
        </main>
      </div>

      {/* Mobile Sidebar Overlay Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-foreground/40 backdrop-blur-xs lg:hidden transition-opacity"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}
    </div>
  );
}
