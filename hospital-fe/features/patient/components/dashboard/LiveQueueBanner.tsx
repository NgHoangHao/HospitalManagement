"use client";

import React from "react";
import Link from "next/link";
import { Appointment } from "../../types";

interface LiveQueueBannerProps {
  upcomingAppointment: Appointment | null;
}

export function LiveQueueBanner({ upcomingAppointment }: LiveQueueBannerProps) {
  if (!upcomingAppointment) {
    return (
      <div className="rounded-2xl border border-border bg-gradient-to-br from-secondary/50 to-card p-5 shadow-xs relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="px-2 py-0.5 rounded-md bg-secondary text-primary font-bold text-xs uppercase tracking-wider">
              Today&apos;s Schedule
            </span>
            <h3 className="text-lg font-bold text-foreground mt-1">
              No appointment scheduled today
            </h3>
            <p className="text-xs text-muted-foreground">
              You don&apos;t have any appointments booked for today.
            </p>
          </div>

          <div className="flex sm:flex-col items-center sm:items-end justify-between border-t sm:border-t-0 pt-3 sm:pt-0 border-border">
            <Link
              href="/patient/appointments/booking"
              className="px-4 py-2 rounded-xl bg-primary text-primary-foreground font-bold text-xs hover:bg-primary/90 transition-colors shadow-xs"
            >
              Book Appointment
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const doctorDisplayName = [
    upcomingAppointment.doctorTitle,
    upcomingAppointment.doctorName,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="rounded-2xl border border-primary/40 bg-gradient-to-br from-secondary/80 to-card p-5 shadow-xs relative overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2 py-0.5 rounded-md bg-primary text-primary-foreground font-bold text-xs uppercase tracking-wider">
              {upcomingAppointment.departmentName}
            </span>
            <span className="text-xs text-muted-foreground font-semibold">
              {upcomingAppointment.roomNumber}
              {upcomingAppointment.floor
                ? ` (${upcomingAppointment.floor})`
                : ""}
            </span>
          </div>
          <h3 className="text-lg font-bold text-foreground mt-1">
            Doctor: {doctorDisplayName}
          </h3>
          <p className="text-xs text-muted-foreground">
            Time slot:{" "}
            <strong className="text-foreground">
              {upcomingAppointment.timeSlot}
            </strong>{" "}
            • Code:{" "}
            <strong className="text-primary">{upcomingAppointment.code}</strong>
            {upcomingAppointment.serviceName
              ? ` • ${upcomingAppointment.serviceName}`
              : ""}
          </p>
        </div>

        <div className="flex sm:flex-col items-center sm:items-end justify-between border-t sm:border-t-0 pt-3 sm:pt-0 border-border">
          <div className="text-left sm:text-right">
            <span className="text-[11px] text-muted-foreground block">
              Your Ticket
            </span>
            <span className="text-3xl sm:text-4xl font-black text-primary tracking-tight font-mono">
              {upcomingAppointment.queueTicketNumber || "—"}
            </span>
          </div>
          <Link
            href="/patient/appointments"
            className="mt-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground font-bold text-xs hover:bg-primary/90 transition-colors shadow-xs"
          >
            View Appointment
          </Link>
        </div>
      </div>
    </div>
  );
}

