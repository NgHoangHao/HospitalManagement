"use client";

import React, { useMemo } from "react";
import {
  ScheduleItem,
  CalendarViewMode,
  DaySlotInfo,
} from "@/features/admin/types/calendar";
import { ScheduleCard, timeToMinutes } from "./ScheduleCard";
import { cn } from "@/lib/utils";

interface CalendarGridProps {
  daySlotsInfo: DaySlotInfo[];
  schedules: ScheduleItem[];
  viewMode: CalendarViewMode;
  selectedDayDate: string;
  onSelectDay: (dateStr: string) => void;
  onScheduleClick: (schedule: ScheduleItem) => void;
}

const DEFAULT_START_HOUR = 7;
const DEFAULT_END_HOUR = 18;
const HOUR_HEIGHT = 64;

interface PositionedSchedule {
  schedule: ScheduleItem;
  columnIndex: number;
  totalColumns: number;
}

/**
 * Assigns side-by-side column indices to overlapping schedules on the same day
 * (e.g. when viewing Hospital Duty across multiple departments or overlapping shifts).
 */
function layoutDaySchedules(daySchedules: ScheduleItem[]): PositionedSchedule[] {
  if (daySchedules.length <= 1) {
    return daySchedules.map((schedule) => ({
      schedule,
      columnIndex: 0,
      totalColumns: 1,
    }));
  }

  const withIntervals = daySchedules
    .map((schedule) => {
      const start = timeToMinutes(schedule.startTime);
      let end = timeToMinutes(schedule.endTime);
      if (end <= start) end += 24 * 60;
      return { schedule, start, end };
    })
    .sort(
      (a, b) =>
        a.start - b.start ||
        b.end - a.end ||
        a.schedule.department.localeCompare(b.schedule.department)
    );

  // Partition into connected overlap clusters
  const results: PositionedSchedule[] = [];
  let clusterStart = 0;
  let clusterMaxEnd = withIntervals[0].end;

  const flushCluster = (from: number, toExclusive: number) => {
    const cluster = withIntervals.slice(from, toExclusive);
    const colEnds: number[] = [];
    const assignedCols: number[] = [];

    for (const item of cluster) {
      let col = colEnds.findIndex((end) => end <= item.start);
      if (col === -1) {
        col = colEnds.length;
        colEnds.push(item.end);
      } else {
        colEnds[col] = item.end;
      }
      assignedCols.push(col);
    }

    const totalColumns = Math.max(1, colEnds.length);
    cluster.forEach((item, idx) => {
      results.push({
        schedule: item.schedule,
        columnIndex: assignedCols[idx],
        totalColumns,
      });
    });
  };

  for (let i = 1; i < withIntervals.length; i++) {
    const item = withIntervals[i];
    if (item.start < clusterMaxEnd) {
      clusterMaxEnd = Math.max(clusterMaxEnd, item.end);
    } else {
      flushCluster(clusterStart, i);
      clusterStart = i;
      clusterMaxEnd = item.end;
    }
  }
  flushCluster(clusterStart, withIntervals.length);

  return results;
}

export function CalendarGrid({
  daySlotsInfo,
  schedules,
  viewMode,
  selectedDayDate,
  onSelectDay,
  onScheduleClick,
}: CalendarGridProps) {
  const displayDays =
    viewMode === "day"
      ? daySlotsInfo.filter((d) => d.dateStr === selectedDayDate)
      : daySlotsInfo;

  // Dynamically expand grid hours when early morning or evening/night duty shifts exist.
  const { startHour, hours } = useMemo(() => {
    let minHour = DEFAULT_START_HOUR;
    let maxHour = DEFAULT_END_HOUR;

    for (const sch of schedules) {
      const startMin = timeToMinutes(sch.startTime);
      let endMin = timeToMinutes(sch.endTime);
      if (endMin <= startMin) endMin = 24 * 60;

      minHour = Math.min(minHour, Math.max(0, Math.floor(startMin / 60)));
      maxHour = Math.max(
        maxHour,
        Math.min(23, Math.max(DEFAULT_END_HOUR, Math.ceil(endMin / 60) - 1))
      );
    }

    const list: string[] = [];
    for (let h = minHour; h <= maxHour; h++) {
      list.push(`${String(h).padStart(2, "0")}:00`);
    }
    return { startHour: minHour, hours: list };
  }, [schedules]);

  return (
    <div className="flex flex-col rounded-2xl border border-gray-200/80 bg-white shadow-xs overflow-hidden w-full">
      {/* Sticky Day Header Row */}
      <div className="flex border-b border-gray-200 bg-gray-50/90 shrink-0 select-none">
        {/* Empty Corner for Time Column */}
        <div className="w-14 sm:w-16 shrink-0 border-r border-gray-200 py-3 text-center text-[11px] font-bold text-gray-400">
          TIME
        </div>

        {/* Day Columns Headers */}
        <div
          className={cn(
            "flex-1 grid divide-x divide-gray-200",
            viewMode === "day" ? "grid-cols-1" : "grid-cols-7"
          )}
        >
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
          {hours.map((hour) => (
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
            const positioned = layoutDaySchedules(
              schedules.filter((s) => s.date === day.dateStr)
            );

            return (
              <div
                key={day.dateStr}
                className="relative bg-white/40"
                style={{ height: `${hours.length * HOUR_HEIGHT}px` }}
              >
                {/* Horizontal Hour Lines Background */}
                {hours.map((hour) => (
                  <div
                    key={hour}
                    style={{ height: `${HOUR_HEIGHT}px` }}
                    className="border-b border-gray-100/90 w-full"
                  />
                ))}

                {/* Positioned Schedule Cards */}
                {positioned.map(({ schedule, columnIndex, totalColumns }) => (
                  <ScheduleCard
                    key={schedule.id}
                    schedule={schedule}
                    hourHeight={HOUR_HEIGHT}
                    dayStartHour={startHour}
                    visibleHours={hours.length}
                    columnIndex={columnIndex}
                    totalColumns={totalColumns}
                    onClick={() => onScheduleClick(schedule)}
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
