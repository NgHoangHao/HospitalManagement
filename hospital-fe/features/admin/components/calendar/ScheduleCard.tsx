"use client";

import React from "react";
import { Clock } from "lucide-react";
import { ScheduleItem } from "@/features/admin/types/calendar";
import { cn } from "@/lib/utils";

interface ScheduleCardProps {
  schedule: ScheduleItem;
  hourHeight?: number;
  dayStartHour?: number;
  onClick?: () => void;
}

export function ScheduleCard({
  schedule,
  hourHeight = 64,
  dayStartHour = 7,
  onClick,
}: ScheduleCardProps) {
  const timeToMinutes = (timeStr: string) => {
    const [h, m] = timeStr.split(":").map(Number);
    return h * 60 + m;
  };

  const dayStartMinutes = dayStartHour * 60;
  const startMinutes = timeToMinutes(schedule.startTime);
  const endMinutes = timeToMinutes(schedule.endTime);

  const top = ((startMinutes - dayStartMinutes) / 60) * hourHeight;
  const height = ((endMinutes - startMinutes) / 60) * hourHeight;

  return (
    <div
      onClick={onClick}
      style={{
        top: `${top + 4}px`,
        height: `${Math.max(40, height - 8)}px`,
      }}
      className={cn(
        "absolute left-2 right-2 z-10 flex flex-col justify-between overflow-hidden rounded-xl border-l-4 border-l-teal-500 border border-teal-200/60 bg-[#EFFAF8] p-3 shadow-xs transition-all duration-150 hover:shadow-md hover:border-teal-400 cursor-pointer group"
      )}
    >
      <div>
        <h4 className="text-xs font-bold text-teal-950 truncate tracking-tight group-hover:text-teal-700">
          {schedule.doctorName}
        </h4>
        <p className="text-[11px] font-medium text-teal-700/80 truncate mt-0.5">
          {schedule.department}
        </p>
      </div>

      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-teal-800 mt-1">
        <Clock className="h-3 w-3 text-teal-600 shrink-0" aria-hidden="true" />
        <span>
          {schedule.startTime} – {schedule.endTime}
        </span>
      </div>
    </div>
  );
}
