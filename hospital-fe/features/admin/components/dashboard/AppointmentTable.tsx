"use client";

import React from "react";
import Link from "next/link";
import { Eye } from "lucide-react";
import { Appointment } from "@/features/admin/types";
import { cn } from "@/lib/utils";

interface AppointmentTableProps {
  appointments: Appointment[];
}

const statusStyles: Record<string, { bg: string; text: string; label: string }> = {
  completed: {
    bg: "bg-emerald-50",
    text: "text-emerald-700",
    label: "Completed",
  },
  scheduled: {
    bg: "bg-blue-50",
    text: "text-blue-700",
    label: "Scheduled",
  },
  cancelled: {
    bg: "bg-rose-50",
    text: "text-rose-700",
    label: "Cancelled",
  },
};

export function AppointmentTable({ appointments }: AppointmentTableProps) {
  return (
    <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
      <div className="flex items-center justify-between p-5 border-b border-border">
        <div>
          <h3 className="text-base font-semibold text-foreground">
            Recent Appointments
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Latest scheduled patient visits
          </p>
        </div>
        <Link
          href="/admin/appointments"
          className="text-xs text-primary font-medium hover:underline"
        >
          View all
        </Link>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/30">
              <th className="text-left font-medium text-muted-foreground px-5 py-3">
                Appointment
              </th>
              <th className="text-left font-medium text-muted-foreground px-5 py-3 hidden md:table-cell">
                Doctor
              </th>
              <th className="text-left font-medium text-muted-foreground px-5 py-3 hidden lg:table-cell">
                Type
              </th>
              <th className="text-left font-medium text-muted-foreground px-5 py-3 hidden sm:table-cell">
                Date & Time
              </th>
              <th className="text-left font-medium text-muted-foreground px-5 py-3">
                Status
              </th>
              <th className="text-center font-medium text-muted-foreground px-5 py-3 w-16">
                {/* Actions */}
              </th>
            </tr>
          </thead>
          <tbody>
            {appointments.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-5 py-8 text-center text-xs text-muted-foreground">
                  No recent appointments found.
                </td>
              </tr>
            ) : (
              appointments.map((apt) => {
                const status = statusStyles[apt.status] || statusStyles.scheduled;
                return (
                  <tr
                    key={apt.id}
                    className="border-b border-border last:border-0 hover:bg-muted/20 transition-colors"
                  >
                    <td className="px-5 py-3.5">
                      <div>
                        <p className="font-medium text-foreground">
                          {apt.patientName}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {apt.patientId}
                        </p>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 hidden md:table-cell">
                      <div>
                        <p className="text-foreground">{apt.doctorName}</p>
                        <p className="text-xs text-muted-foreground">
                          {apt.specialty}
                        </p>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-foreground hidden lg:table-cell">
                      {apt.appointmentType}
                    </td>
                    <td className="px-5 py-3.5 hidden sm:table-cell">
                      <div>
                        <p className="text-foreground">{apt.date}</p>
                        <p className="text-xs text-muted-foreground">
                          {apt.time}
                        </p>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={cn(
                          "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
                          status.bg,
                          status.text
                        )}
                      >
                        {status.label}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      <Link
                        href="/admin/appointments"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                        aria-label="View appointment"
                      >
                        <Eye className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
