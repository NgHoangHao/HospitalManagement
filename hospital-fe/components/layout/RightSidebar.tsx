"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { MiniCalendar } from "@/components/dashboard/MiniCalendar";
import { Agenda } from "@/components/dashboard/Agenda";
import { DoctorSchedule } from "@/components/dashboard/DoctorSchedule";
import { RecentActivity } from "@/components/dashboard/RecentActivity";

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