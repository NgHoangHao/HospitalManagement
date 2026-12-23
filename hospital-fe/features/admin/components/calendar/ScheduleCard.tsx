"use client";

import React from "react";
import { Building2, Clock, Users } from "lucide-react";
import { ScheduleItem } from "@/features/admin/types/calendar";
import { SCHEDULE_STATUS_CONFIG } from "@/features/admin/data/calendar";
import { cn } from "@/lib/utils";

interface ScheduleCardProps {
  schedule: ScheduleItem;
  hourHeight?: number;
  dayStartHour?: number;
  /** Number of hours rendered by the grid. */
  visibleHours?: number;
  /** Horizontal column index when multiple schedules overlap in the same slot. */
  columnIndex?: number;
  /** Total concurrent overlapping schedules in the same slot. */
  totalColumns?: number;
  onClick?: () => void;
}

export function timeToMinutes(timeStr: string): number {
  const [hours, minutes] = timeStr.split(":").map(Number);
  return (hours || 0) * 60 + (minutes || 0);
}

export function ScheduleCard({
  schedule,
  hourHeight = 64,
  dayStartHour = 7,
  visibleHours = 12,
  columnIndex = 0,
  totalColumns = 1,
  onClick,
}: ScheduleCardProps) {
  const config = SCHEDULE_STATUS_CONFIG[schedule.status];
  const isHospitalDuty = schedule.type === "HOSPITAL_DUTY";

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

  const colWidthPct = 100 / Math.max(1, totalColumns);
  const leftPct = columnIndex * colWidthPct;

  return (
    <div
      onClick={onClick}
      style={{
        top: `${top + 4}px`,
        height: `${Math.max(44, height - 8)}px`,
        left: `calc(${leftPct}% + 6px)`,
        width: `calc(${colWidthPct}% - 12px)`,
      }}
      className={cn(
        "absolute z-10 flex flex-col justify-between overflow-hidden rounded-xl border-l-4 p-2.5 sm:p-3 shadow-xs transition-all duration-150 hover:shadow-md cursor-pointer group border",
        isHospitalDuty
          ? "bg-indigo-50/90 border-indigo-200/80 border-l-indigo-500"
          : cn(config.accent, config.card)
      )}
    >
      <div>
        <div className="flex items-center justify-between gap-1">
          <p
            className={cn(
              "text-[10px] font-bold uppercase tracking-wide truncate",
              isHospitalDuty ? "text-indigo-700/75" : "text-teal-700/60"
            )}
          >
            {schedule.department}
          </p>
          {isHospitalDuty && (
            <span className="inline-flex items-center gap-0.5 shrink-0 rounded-full bg-indigo-100 px-1.5 py-0.5 text-[9px] font-bold text-indigo-800">
              <Building2 className="h-2.5 w-2.5" aria-hidden="true" />
              Duty
            </span>
          )}
        </div>
        <h4
          className={cn(
            "text-xs font-bold truncate tracking-tight mt-0.5",
            isHospitalDuty
              ? "text-indigo-950 group-hover:text-indigo-700"
              : "text-teal-950 group-hover:text-teal-700"
          )}
        >
          {primaryDoctor ?? "No doctors assigned"}
        </h4>
        {extraDoctors > 0 && (
          <p
            className={cn(
              "text-[10px] font-semibold truncate mt-0.5",
              isHospitalDuty ? "text-indigo-700/80" : "text-teal-700/80"
            )}
          >
            +{extraDoctors} more {extraDoctors === 1 ? "doctor" : "doctors"}
          </p>
        )}
      </div>

      <div className="space-y-1 mt-1">
        <div
          className={cn(
            "flex items-center gap-1.5 text-[11px] font-semibold",
            isHospitalDuty ? "text-indigo-900" : "text-teal-800"
          )}
        >
          <Clock
            className={cn(
              "h-3 w-3 shrink-0",
              isHospitalDuty ? "text-indigo-600" : "text-teal-600"
            )}
            aria-hidden="true"
          />
          <span className="truncate">
            {schedule.startTime} – {schedule.endTime}
          </span>
        </div>
        <div
          className={cn(
            "flex items-center gap-1.5 text-[10px] font-semibold",
            isHospitalDuty ? "text-indigo-700/75" : "text-teal-700/70"
          )}
        >
          <Users
            className={cn(
              "h-3 w-3 shrink-0",
              isHospitalDuty ? "text-indigo-600" : "text-teal-600"
            )}
            aria-hidden="true"
          />
          <span className="truncate">
            {doctorCount} {doctorCount === 1 ? "doctor" : "doctors"} ·{" "}
            {schedule.shiftName}
          </span>
        </div>
      </div>
    </div>
  );
}
