"use client";

import React from "react";
import { AlertCircle, RefreshCw } from "lucide-react";
import { RightSidebar } from "@/components/auth/layout/RightSidebar";
import { StatCard } from "@/features/admin/components/dashboard/StatCard";
import { PatientAgeChart } from "@/features/admin/components/dashboard/PatientAgeChart";
import { DepartmentChart } from "@/features/admin/components/dashboard/DepartmentChart";
import { RevenueChart } from "@/features/admin/components/dashboard/RevenueChart";
import { ReportsPanel } from "@/features/admin/components/dashboard/ReportsPanel";
import { AppointmentTable } from "@/features/admin/components/dashboard/AppointmentTable";
import { AdminPageShell } from "@/features/admin/components/layout/AdminPageShell";
import { useDashboard } from "@/features/admin/hooks/useDashboard";
import { Button } from "@/components/ui/button";

export default function DashboardPage() {
  const { data, loading, error, refresh } = useDashboard();

  return (
    <AdminPageShell footer={false} bare>
      <main className="flex-1 p-4 sm:p-6 lg:p-7 max-w-[1600px] w-full mx-auto space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
              Hospital Overview
            </h1>
            <p className="text-xs text-muted-foreground">
              Real-time metrics across patients, appointments, billing, and operations
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => void refresh()}
            disabled={loading}
            className="h-9 px-3.5 rounded-xl text-xs font-semibold self-start sm:self-auto"
          >
            <RefreshCw className={`h-3.5 w-3.5 mr-1.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        </div>

        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
          {/* Left/Center Main Dashboard Widgets */}
          <div className="lg:col-span-8 space-y-5 lg:space-y-6">
            {/* Statistics Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              {loading && data.stats.length === 0
                ? [1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="h-36 rounded-2xl border border-border bg-card p-5 animate-pulse"
                    >
                      <div className="h-10 w-10 rounded-xl bg-muted mb-4" />
                      <div className="h-3 w-24 rounded bg-muted mb-2" />
                      <div className="h-7 w-28 rounded bg-muted" />
                    </div>
                  ))
                : data.stats.map((stat) => <StatCard key={stat.title} {...stat} />)}
            </div>

            {/* Analytics Section 1: Age Stages & Departments */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
              <PatientAgeChart data={data.ageChartData} />
              <DepartmentChart data={data.departmentChartData} />
            </div>

            {/* Analytics Section 2: Revenue & Operational Alerts */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
              <RevenueChart data={data.revenueChartData} />
              <ReportsPanel reports={data.reports} />
            </div>

            {/* Appointment Table */}
            <div className="w-full">
              <AppointmentTable appointments={data.upcomingAppointments} />
            </div>
          </div>

          {/* Right Sidebar Section */}
          <div className="lg:col-span-4 w-full">
            <RightSidebar
              doctors={data.doctors}
              doctorSummary={data.doctorSummary}
              agendaEvents={data.agendaEvents}
              recentActivities={data.recentActivities}
            />
          </div>
        </div>
      </main>
    </AdminPageShell>
  );
}
