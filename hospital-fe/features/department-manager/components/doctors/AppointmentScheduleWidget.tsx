"use client";

import React, { useState } from "react";
import { DoctorScheduleItem } from "@/features/department-manager/types/doctor";
import { MoreHorizontal, ChevronLeft, ChevronRight, Clock } from "lucide-react";

interface AppointmentScheduleWidgetProps {
  scheduleItems: DoctorScheduleItem[];
}

export function AppointmentScheduleWidget({ scheduleItems }: AppointmentScheduleWidgetProps) {
  const [selectedDayIndex, setSelectedDayIndex] = useState(1); // Default Tuesday 13th

  const days = [
    { day: "M", date: 12 },
    { day: "T", date: 13 },
    { day: "W", date: 14 },
    { day: "T", date: 15 },
    { day: "F", date: 16 },
  ];

  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-xs flex flex-col space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-base text-foreground tracking-tight">
          Appointment Schedule
        </h3>
        <button
          className="p-1 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
          aria-label="Schedule options"
        >
          <MoreHorizontal className="h-4 w-4" />
        </button>
      </div>

      {/* Weekday Strip Selector */}
      <div className="flex items-center justify-between bg-muted/40 rounded-2xl p-2">
        <button
          onClick={() => setSelectedDayIndex((prev) => Math.max(0, prev - 1))}
          className="p-1 rounded-lg text-muted-foreground hover:bg-card hover:text-foreground cursor-pointer disabled:opacity-30"
          disabled={selectedDayIndex === 0}
          aria-label="Previous day"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-1 sm:gap-2">
          {days.map((item, idx) => {
            const isSelected = selectedDayIndex === idx;
            return (
              <button
                key={idx}
                onClick={() => setSelectedDayIndex(idx)}
                className={`flex flex-col items-center justify-center h-11 w-10 rounded-xl text-xs transition-all duration-150 cursor-pointer ${
                  isSelected
                    ? "bg-primary text-white font-bold shadow-xs scale-105"
                    : "text-muted-foreground hover:bg-card hover:text-foreground font-medium"
                }`}
                aria-selected={isSelected}
                role="tab"
              >
                <span className="text-[10px] opacity-80">{item.day}</span>
                <span className="text-xs">{item.date}</span>
              </button>
            );
          })}
        </div>

        <button
          onClick={() => setSelectedDayIndex((prev) => Math.min(days.length - 1, prev + 1))}
          className="p-1 rounded-lg text-muted-foreground hover:bg-card hover:text-foreground cursor-pointer disabled:opacity-30"
          disabled={selectedDayIndex === days.length - 1}
          aria-label="Next day"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {/* Schedule Items List */}
      <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
        {scheduleItems.length === 0 ? (
          <div className="py-6 text-center text-xs text-muted-foreground">
            No appointments scheduled for this date.
          </div>
        ) : (
          scheduleItems.map((item) => (
            <div
              key={item.id}
              className="group flex items-center justify-between p-3 rounded-xl border border-border/60 bg-background hover:bg-muted/40 hover:border-primary/40 transition-all cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-full bg-secondary text-primary font-bold text-xs flex items-center justify-center shrink-0 border border-primary/20">
                  {item.avatarInitial}
                </div>
                <div>
                  <h4 className="font-bold text-xs text-foreground group-hover:text-primary transition-colors">
                    {item.patientName}
                  </h4>
                  <p className="text-[11px] text-muted-foreground">{item.type}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 text-right">
                <div className="flex items-center gap-1 text-[11px] font-medium text-muted-foreground bg-muted/60 rounded-lg px-2 py-1">
                  <Clock className="h-3 w-3 text-primary" />
                  <span>{item.time}</span>
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:translate-x-0.5 transition-transform" />
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
