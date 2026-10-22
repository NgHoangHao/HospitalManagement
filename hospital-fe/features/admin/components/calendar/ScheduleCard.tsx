"use client";

import React from "react";
import { Clock, Users } from "lucide-react";
import { ScheduleItem } from "@/features/admin/types/calendar";
import { SCHEDULE_STATUS_CONFIG } from "@/features/admin/data/calendar";
import { cn } from "@/lib/utils";

interface ScheduleCardProps {
  schedule: ScheduleItem;
  hourHeight?: number;
  dayStartHour?: number;
  /** Number of hours rendered by the grid (defaults to 12: 07:00 → 19:00). */
  visibleHours?: number;
  onClick?: () => void;
}

function timeToMinutes(timeStr: string): number {
  const [hours, minutes] = timeStr.split(":").map(Number);
  return (hours || 0) * 60 + (minutes || 0);
}

export function ScheduleCard({
  schedule,
  hourHeight = 64,
  dayStartHour = 7,
  visibleHours = 12,
  onClick,
}: ScheduleCardProps) {
  const config = SCHEDULE_STATUS_CONFIG[schedule.status];

  const dayStartMinutes = dayStartHour * 60;
  const dayEndMinutes = dayStartMinutes + visibleHours * 60;

  const startMinutes = timeToMinutes(schedule.startTime);
  let endMinutes = timeToMinutes(schedule.endTime);
  // Overnight shifts end on the next day (e.g. 20:00 → 08:00).
  if (endMinutes <= startMinutes) endMinutes += 24 * 60;

  const visibleStart = Math.max(startMinutes, dayStartMinutes);
  const visibleEnd = Math.min(endMinutes, dayEndMinutes);

  const top = ((visibleStart - dayStartMinutes) / 60) * hourHeight;
  const height = ((visibleEnd - visibleStart) / 60) * hourHeight;

  const doctorCount = schedule.doctors.length;
  const primaryDoctor = schedule.doctors[0]?.doctorName;
  const extraDoctors = doctorCount - 1;

  return (
    <div
      onClick={onClick}
      style={{
        top: `${top + 4}px`,
        height: `${Math.max(40, height - 8)}px`,
      }}
      className={cn(
        "absolute left-2 right-2 z-10 flex flex-col justify-between overflow-hidden rounded-xl border-l-4 p-3 shadow-xs transition-all duration-150 hover:shadow-md cursor-pointer group border",
        config.accent,
        config.card
      )}
    >
      <div>
        <p className="text-[10px] font-bold uppercase tracking-wide text-teal-700/60 truncate">
          {schedule.department}
        </p>
        <h4 className="text-xs font-bold text-teal-950 truncate tracking-tight group-hover:text-teal-700 mt-0.5">
          {primaryDoctor ?? "No doctors assigned"}
        </h4>
        {extraDoctors > 0 && (
          <p className="text-[10px] font-semibold text-teal-700/80 truncate mt-0.5">
            +{extraDoctors} more {extraDoctors === 1 ? "doctor" : "doctors"}
          </p>
        )}
      </div>

      <div className="space-y-1 mt-1">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-teal-800">
          <Clock
            className="h-3 w-3 text-teal-600 shrink-0"
            aria-hidden="true"
          />
          <span>
            {schedule.startTime} – {schedule.endTime}
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-[10px] font-semibold text-teal-700/70">
          <Users className="h-3 w-3 text-teal-600 shrink-0" aria-hidden="true" />
          <span className="truncate">
            {doctorCount} {doctorCount === 1 ? "doctor" : "doctors"} ·{" "}
            {schedule.shiftName}
          </span>
        </div>
      </div>
    </div>
  );
}
