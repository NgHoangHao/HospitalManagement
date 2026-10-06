"use client";

import React from "react";
import { AppointmentStat } from "@/features/admin/types/appointment";
import { AppointmentStatCard } from "./AppointmentStatCard";

interface AppointmentStatsProps {
  stats: AppointmentStat[];
}

export function AppointmentStats({ stats }: AppointmentStatsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-5">
      {stats.map((stat) => (
        <AppointmentStatCard key={stat.title} {...stat} />
      ))}
    </div>
  );
}
