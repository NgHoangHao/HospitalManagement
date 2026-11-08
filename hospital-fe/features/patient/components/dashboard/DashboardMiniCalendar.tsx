"use client";

import React from "react";

export function DashboardMiniCalendar() {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-xs space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-border">
        <h3 className="font-bold text-foreground text-sm">September 2026</h3>
        <span className="text-xs text-primary font-bold">Today</span>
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
        {[30, 31].map((d) => (
          <span key={d} className="py-2 text-muted-foreground/40">
            {d}
          </span>
        ))}
        {Array.from({ length: 30 }).map((_, i) => {
          const day = i + 1;
          const isToday = day === 13;
          const hasApt = day === 13 || day === 20;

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
              {hasApt && !isToday && (
                <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-primary" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

