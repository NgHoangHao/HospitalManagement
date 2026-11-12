"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { MiniCalendar } from "@/admin/components/dashboard/MiniCalendar";
import { Agenda } from "@/admin/components/dashboard/Agenda";
import { DoctorSchedule } from "@/admin/components/dashboard/DoctorSchedule";
import { RecentActivity } from "@/admin/components/dashboard/RecentActivity";
import {
  Activity,
  AgendaEvent,
  Doctor,
  DoctorScheduleSummary,
} from "@/features/admin/types";

interface RightSidebarProps {
  className?: string;
  doctors?: Doctor[];
  doctorSummary?: DoctorScheduleSummary;
  agendaEvents?: AgendaEvent[];
  recentActivities?: Activity[];
}

export function RightSidebar({
  className,
  doctors,
  doctorSummary,
  agendaEvents,
  recentActivities,
}: RightSidebarProps) {
  return (
    <div className={cn("space-y-5", className)}>
      <MiniCalendar />
      <Agenda events={agendaEvents} />
      <DoctorSchedule doctors={doctors} summary={doctorSummary} />
      <RecentActivity activities={recentActivities} />
    </div>
  );
}