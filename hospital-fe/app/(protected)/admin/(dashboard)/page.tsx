"use client";

import React, { useState } from "react";
import { Sidebar } from "@/components/auth/layout/Sidebar";
import { useSidebarStore } from "@/stores/sidebar-store";
import { DashboardHeader } from "@/components/auth/layout/DashboardHeader";
import { RightSidebar } from "@/components/auth/layout/RightSidebar";
import { StatCard } from "@/admin/components/dashboard/StatCard";
import { PatientAgeChart } from "@/admin/components/dashboard/PatientAgeChart";
import { DepartmentChart } from "@/admin/components/dashboard/DepartmentChart";
import { RevenueChart } from "@/admin/components/dashboard/RevenueChart";
import { ReportsPanel } from "@/admin/components/dashboard/ReportsPanel";
import { AppointmentTable } from "@/admin/components/dashboard/AppointmentTable";
import {
  dashboardStats,
  ageChartData,
  departments,
  revenueChartData,
} from "@/features/admin/data/dashboard";
import { appointments } from "@/features/admin/data/appointments";
import { reports } from "@/features/admin/data/reports";
import { cn } from "@/lib/utils";
import { useLogout } from "@/features/auth/hooks/useAuth";
import { LogoutConfirmDialog } from "@/components/auth/LogoutConfirmDialog";

export default function DashboardPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const collapsed = useSidebarStore((state) => state.collapsed);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const { mutate: logout, isPending } = useLogout();

  const handleConfirmLogout = () => {
    logout();
  };

  return (
    <div className="min-h-screen bg-background font-sans antialiased text-foreground">
      {/* Fixed Left Sidebar */}
      <Sidebar
        onLogout={() => setShowLogoutConfirm(true)}
        className={cn(
          "transition-transform duration-300 ease-in-out z-40",
          sidebarOpen ? "translate-x-0" : "-translate-x-full",
          collapsed ? "lg:-translate-x-full" : "lg:translate-x-0"
        )}
      />

      {/* Main Content Area */}
      <div className={`flex flex-col min-h-screen transition-[padding-left] duration-300 ${collapsed ? "lg:pl-0" : "lg:pl-64"}`}>
        <DashboardHeader
          onMenuClick={() => setSidebarOpen(true)}
          onLogout={() => setShowLogoutConfirm(true)}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-7 max-w-[1600px] w-full mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
            {/* Left/Center Main Dashboard Widgets */}
            <div className="lg:col-span-8 space-y-5 lg:space-y-6">
              {/* Statistics Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                {dashboardStats.map((stat) => (
                  <StatCard key={stat.title} {...stat} />
                ))}
              </div>

              {/* Analytics Section 1: Age Stages & Departments */}
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
                <PatientAgeChart data={ageChartData} />
                <DepartmentChart data={departments} />
              </div>

              {/* Analytics Section 2: Revenue & Reports */}
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
                <RevenueChart data={revenueChartData} />
                <ReportsPanel reports={reports} />
              </div>

              {/* Appointment Table */}
              <div className="w-full">
                <AppointmentTable appointments={appointments} />
              </div>
            </div>

            {/* Right Sidebar Section */}
            <div className="lg:col-span-4 w-full">
              <RightSidebar />
            </div>
          </div>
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

      {/* Logout Confirmation Dialog */}
      <LogoutConfirmDialog
        open={showLogoutConfirm}
        onClose={() => setShowLogoutConfirm(false)}
        onConfirm={handleConfirmLogout}
        isLoading={isPending}
      />
    </div>
  );
}