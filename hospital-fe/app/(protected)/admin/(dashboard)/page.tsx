"use client";

import React from "react";
import { RightSidebar } from "@/components/auth/layout/RightSidebar";
import { StatCard } from "@/features/admin/components/dashboard/StatCard";
import { PatientAgeChart } from "@/features/admin/components/dashboard/PatientAgeChart";
import { DepartmentChart } from "@/features/admin/components/dashboard/DepartmentChart";
import { RevenueChart } from "@/features/admin/components/dashboard/RevenueChart";
import { ReportsPanel } from "@/features/admin/components/dashboard/ReportsPanel";
import { AppointmentTable } from "@/features/admin/components/dashboard/AppointmentTable";
import { AdminPageShell } from "@/features/admin/components/layout/AdminPageShell";
import {
  dashboardStats,
  ageChartData,
  departments,
  revenueChartData,
} from "@/features/admin/data/dashboard";
import { appointments } from "@/features/admin/data/appointments";
import { reports } from "@/features/admin/data/reports";

export default function DashboardPage() {
  return (
    <AdminPageShell footer={false} bare>
      <main className="flex-1 p-4 sm:p-6 lg:p-7 max-w-[1600px] w-full mx-auto space-y-5">
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-medium text-amber-800">
          Sample data: the dashboard widgets are not yet backed by dedicated statistics endpoints.
        </div>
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
    </AdminPageShell>
  );
}
