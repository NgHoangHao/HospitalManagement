"use client";

import React from "react";
import { DashboardStatCards } from "@/features/patient/components/dashboard/DashboardStatCards";
import { LiveQueueBanner } from "@/features/patient/components/dashboard/LiveQueueBanner";
import { PendingInvoiceCallout } from "@/features/patient/components/dashboard/PendingInvoiceCallout";
import { QuickActionsGrid } from "@/features/patient/components/dashboard/QuickActionsGrid";
import { RecommendedDoctorsGrid } from "@/features/patient/components/dashboard/RecommendedDoctorsGrid";
import { DashboardMiniCalendar } from "@/features/patient/components/dashboard/DashboardMiniCalendar";
import { ScheduledVisitsCard } from "@/features/patient/components/dashboard/ScheduledVisitsCard";
import { OnDutyStaffWidget } from "@/features/patient/components/dashboard/OnDutyStaffWidget";
import { usePatientDashboard } from "@/features/patient/hooks/usePatientDashboard";

export default function PatientDashboardPage() {
  const {
    queueTicket,
    upcomingAppointment,
    pendingInvoice,
    doctors,
  } = usePatientDashboard();

  return (
    <div className="space-y-6">
      {/* 1. TOP STAT CARDS */}
      <DashboardStatCards
        queueTicket={queueTicket}
        upcomingAppointment={upcomingAppointment}
        pendingInvoice={pendingInvoice}
      />

      {/* 2. MAIN 2-COLUMN SECTION */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* LEFT 2 COLUMNS: Queue Banner, Quick Actions & Doctors */}
        <div className="lg:col-span-2 space-y-6">
          <LiveQueueBanner queueTicket={queueTicket} />
          <PendingInvoiceCallout pendingInvoice={pendingInvoice} />
          <QuickActionsGrid />
          <RecommendedDoctorsGrid doctors={doctors} />
        </div>

        {/* RIGHT 1 COLUMN: Mini Calendar, Agenda & On-Duty Doctors */}
        <div className="space-y-6">
          <DashboardMiniCalendar />
          <ScheduledVisitsCard upcomingAppointment={upcomingAppointment} />
          <OnDutyStaffWidget doctors={doctors} />
        </div>
      </div>
    </div>
  );
}
