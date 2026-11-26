"use client";

import React from "react";
import Link from "next/link";
import { Appointment } from "../../types";

interface ScheduledVisitsCardProps {
  upcomingAppointment: Appointment | null;
}

export function ScheduledVisitsCard({
  upcomingAppointment,
}: ScheduledVisitsCardProps) {
  const parsedDate = (() => {
    if (
      upcomingAppointment?.date &&
      /^\d{4}-\d{2}-\d{2}$/.test(upcomingAppointment.date)
    ) {
      const [y, m, d] = upcomingAppointment.date.split("-").map(Number);
      return new Date(y, m - 1, d);
    }
    return new Date();
  })();

  const monthAbbr = parsedDate
    .toLocaleDateString("en-US", { month: "short" })
    .toUpperCase();
  const dayNum = parsedDate.getDate();

  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-xs space-y-3">
      <div className="flex items-center justify-between pb-2 border-b border-border">
        <h3 className="font-bold text-foreground text-sm">
          Your Scheduled Visits
        </h3>
        <Link
          href="/patient/appointments"
          className="text-xs text-primary font-semibold hover:underline"
        >
          View all
        </Link>
      </div>

      {upcomingAppointment ? (
        <div className="flex items-start gap-3 p-3 rounded-xl bg-muted/40 border border-border">
          <div className="w-12 h-12 rounded-xl bg-secondary text-primary flex flex-col items-center justify-center font-bold flex-shrink-0">
            <span className="text-[10px] uppercase font-bold text-muted-foreground">
              {monthAbbr}
            </span>
            <span className="text-base font-black leading-none">{dayNum}</span>
          </div>
          <div className="space-y-0.5 flex-1 min-w-0">
            <span className="text-[10px] font-bold text-primary bg-secondary px-1.5 py-0.2 rounded">
              {upcomingAppointment.departmentName &&
              upcomingAppointment.departmentName !== "—"
                ? upcomingAppointment.departmentName
                : "Specialist Visit"}
            </span>
            <h4 className="font-bold text-foreground text-xs truncate">
              {[upcomingAppointment.doctorTitle, upcomingAppointment.doctorName]
                .filter(Boolean)
                .join(" ")}
            </h4>
            <p className="text-[11px] text-muted-foreground">
              {upcomingAppointment.timeSlot} • {upcomingAppointment.roomNumber}
            </p>
          </div>
        </div>
      ) : (
        <p className="text-xs text-muted-foreground py-2 text-center">
          No appointments scheduled today
        </p>
      )}
    </div>
  );
}

