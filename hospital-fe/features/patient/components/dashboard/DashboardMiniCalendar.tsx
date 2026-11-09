"use client";

import React from "react";

interface DashboardMiniCalendarProps {
  hasAppointmentToday?: boolean;
}

export function DashboardMiniCalendar({
  hasAppointmentToday = false,
}: DashboardMiniCalendarProps) {
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();
  const todayDate = today.getDate();

  const monthYearLabel = today.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const daysInCurrentMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();

  const leadingPrevDays = Array.from(
    { length: firstDayOfWeek },
    (_, i) => daysInPrevMonth - firstDayOfWeek + 1 + i
  );

  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-xs space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-border">
        <h3 className="font-bold text-foreground text-sm">{monthYearLabel}</h3>
        <span className="text-xs text-primary font-bold">
          Today, {today.toLocaleDateString("en-US", { month: "short", day: "numeric" })}
        </span>
      </div>

      {/* Weekday headers */}
      <div className="grid grid-cols-7 gap-1 text-center text-[11px] text-muted-foreground font-semibold">
        <span>Sun</span>
        <span>Mon</span>
        <span>Tue</span>
        <span>Wed</span>
        <span>Thu</span>
        <span>Fri</span>
        <span>Sat</span>
      </div>

      {/* Date Grid */}
      <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium">
        {leadingPrevDays.map((d) => (
          <span key={`prev-${d}`} className="py-2 text-muted-foreground/40">
            {d}
          </span>
        ))}
        {Array.from({ length: daysInCurrentMonth }).map((_, i) => {
          const day = i + 1;
          const isToday = day === todayDate;
          const hasApt = isToday && hasAppointmentToday;

          return (
            <button
              key={day}
              type="button"
              className={`py-1.5 rounded-xl transition-colors relative font-semibold ${
                isToday
                  ? "bg-primary text-primary-foreground font-bold shadow-xs"
                  : hasApt
                  ? "text-primary hover:bg-secondary"
                  : "text-foreground hover:bg-muted"
              }`}
            >
              <span>{day}</span>
              {hasApt && (
                <span
                  className={`absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full ${
                    isToday ? "bg-primary-foreground" : "bg-primary"
                  }`}
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

