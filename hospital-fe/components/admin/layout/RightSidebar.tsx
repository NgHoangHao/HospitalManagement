"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { MiniCalendar } from "@/components/admin/dashboard/MiniCalendar";
import { Agenda } from "@/components/admin/dashboard/Agenda";
import { DoctorSchedule } from "@/components/admin/dashboard/DoctorSchedule";
import { RecentActivity } from "@/components/admin/dashboard/RecentActivity";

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