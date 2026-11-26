"use client";

import React from "react";
import { DashboardStatCards } from "@/features/patient/components/dashboard/DashboardStatCards";
import { LiveQueueBanner } from "@/features/patient/components/dashboard/LiveQueueBanner";
import { PendingInvoiceCallout } from "@/features/patient/components/dashboard/PendingInvoiceCallout";
import { QuickActionsGrid } from "@/features/patient/components/dashboard/QuickActionsGrid";
import { DashboardMiniCalendar } from "@/features/patient/components/dashboard/DashboardMiniCalendar";
import { ScheduledVisitsCard } from "@/features/patient/components/dashboard/ScheduledVisitsCard";
import { usePatientDashboard } from "@/features/patient/hooks/usePatientDashboard";

export default function PatientDashboardPage() {
  const {
    upcomingAppointment,
    totalTodayAppointments,
    pendingTotal,
  } = usePatientDashboard();

  return (
    <div className="space-y-6">
      {/* 1. TOP STAT CARDS */}
      <DashboardStatCards
        upcomingAppointment={upcomingAppointment}
        totalTodayAppointments={totalTodayAppointments}
        pendingTotal={pendingTotal}
      />

      {/* 2. MAIN 2-COLUMN SECTION */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* LEFT 2 COLUMNS: Queue Banner & Quick Actions */}
        <div className="lg:col-span-2 space-y-6">
          <LiveQueueBanner upcomingAppointment={upcomingAppointment} />
          <PendingInvoiceCallout pendingTotal={pendingTotal} />
          <QuickActionsGrid />
        </div>

        {/* RIGHT 1 COLUMN: Mini Calendar & Agenda */}
        <div className="space-y-6">
          <DashboardMiniCalendar
            hasAppointmentToday={totalTodayAppointments > 0}
          />
          <ScheduledVisitsCard upcomingAppointment={upcomingAppointment} />
        </div>
      </div>
    </div>
  );
}
