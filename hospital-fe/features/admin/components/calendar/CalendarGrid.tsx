"use client";

import React from "react";
import {
  ScheduleItem,
  CalendarViewMode,
  DaySlotInfo,
} from "@/features/admin/types/calendar";
import { ScheduleCard } from "./ScheduleCard";
import { cn } from "@/lib/utils";

interface CalendarGridProps {
  daySlotsInfo: DaySlotInfo[];
  schedules: ScheduleItem[];
  viewMode: CalendarViewMode;
  selectedDayDate: string;
  onSelectDay: (dateStr: string) => void;
  onScheduleClick: (schedule: ScheduleItem) => void;
}

const HOURS = [
  "07:00",
  "08:00",
  "09:00",
  "10:00",
  "11:00",
  "12:00",
  "13:00",
  "14:00",
  "15:00",
  "16:00",
  "17:00",
  "18:00",
];

const HOUR_HEIGHT = 64;

export function CalendarGrid({
  daySlotsInfo,
  schedules,
  viewMode,
  selectedDayDate,
  onSelectDay,
  onScheduleClick,
}: CalendarGridProps) {
  // If in day view, filter for selected day only
  const displayDays =
    viewMode === "day"
      ? daySlotsInfo.filter((d) => d.dateStr === selectedDayDate)
      : daySlotsInfo;

  return (
    <div className="flex flex-col rounded-2xl border border-gray-200/80 bg-white shadow-xs overflow-hidden w-full">
      {/* Sticky Day Header Row */}
      <div className="flex border-b border-gray-200 bg-gray-50/90 shrink-0 select-none">
        {/* Empty Corner for Time Column */}
        <div className="w-14 sm:w-16 shrink-0 border-r border-gray-200 py-3 text-center text-[11px] font-bold text-gray-400">
          TIME
        </div>

        {/* Day Columns Headers */}
        <div className="flex-1 grid grid-cols-1 sm:grid-cols-7 divide-x divide-gray-200">
          {displayDays.map((day) => {
            const isSelected = day.dateStr === selectedDayDate;
            return (
              <div
                key={day.dateStr}
                onClick={() => onSelectDay(day.dateStr)}
                className={cn(
                  "flex flex-col items-center justify-center py-2.5 px-2 cursor-pointer transition-colors hover:bg-teal-50/40",
                  isSelected && "bg-teal-50/70"
                )}
              >
                <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
                  {day.dayName}
                </span>
                <span
                  className={cn(
                    "text-base font-extrabold my-0.5 tracking-tight",
                    isSelected ? "text-teal-700" : "text-gray-900"
                  )}
                >
                  {day.dateNum}
                </span>
                <span className="text-[10px] font-medium text-gray-500">
                  {day.slotCount} {day.slotCount === 1 ? "slot" : "slots"}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Scrollable Timetable Body */}
      <div className="relative flex max-h-[640px] overflow-y-auto overflow-x-auto bg-[#F8FAFC]">
        {/* Left Time Label Column */}
        <div className="w-14 sm:w-16 shrink-0 border-r border-gray-200 bg-white">
          {HOURS.map((hour) => (
            <div
              key={hour}
              style={{ height: `${HOUR_HEIGHT}px` }}
              className="flex items-start justify-center pt-2 text-[11px] font-medium text-gray-400 border-b border-gray-100"
            >
              {hour}
            </div>
          ))}
        </div>

        {/* Grid Day Columns Container */}
        <div
          className={cn(
            "flex-1 grid divide-x divide-gray-200 relative min-w-[700px] sm:min-w-0",
            viewMode === "day" ? "grid-cols-1" : "grid-cols-7"
          )}
        >
          {displayDays.map((day) => {
            const daySchedules = schedules.filter((s) => s.date === day.dateStr);

            return (
              <div
                key={day.dateStr}
                className="relative bg-white/40"
                style={{ height: `${HOURS.length * HOUR_HEIGHT}px` }}
              >
                {/* Horizontal Hour Lines Background */}
                {HOURS.map((hour) => (
                  <div
                    key={hour}
                    style={{ height: `${HOUR_HEIGHT}px` }}
                    className="border-b border-gray-100/90 w-full"
                  />
                ))}

                {/* Absolutely Positioned Schedule Cards */}
                {daySchedules.map((sch) => (
                  <ScheduleCard
                    key={sch.id}
                    schedule={sch}
                    hourHeight={HOUR_HEIGHT}
                    dayStartHour={7}
                    onClick={() => onScheduleClick(sch)}
                  />
                ))}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
