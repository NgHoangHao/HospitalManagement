"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { MiniCalendar } from "@/admin/components/dashboard/MiniCalendar";
import { Agenda } from "@/admin/components/dashboard/Agenda";
import { DoctorSchedule } from "@/admin/components/dashboard/DoctorSchedule";
import { RecentActivity } from "@/admin/components/dashboard/RecentActivity";

export function RightSidebar({ className }: { className?: string }) {
  return (
    <div className={cn("space-y-5", className)}>
      <MiniCalendar />
      <Agenda />
      <DoctorSchedule />
      <RecentActivity />
    </div>
  );
}