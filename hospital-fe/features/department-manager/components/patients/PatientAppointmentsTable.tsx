"use client";

import React, { useState, useMemo } from "react";
import { Calendar } from "lucide-react";
import { PatientAppointment } from "@/features/department-manager/types/patient";
import { PatientStatusBadge } from "./PatientStatusBadge";
import { cn } from "@/lib/utils";

interface PatientAppointmentsTableProps {
  appointments: PatientAppointment[];
}

export function PatientAppointmentsTable({ appointments }: PatientAppointmentsTableProps) {
  const [activeTab, setActiveTab] = useState<"All" | "Upcoming" | "History">("All");

  const filteredAppointments = useMemo(() => {
    if (activeTab === "Upcoming") {
      return appointments.filter((apt) => apt.status === "Scheduled");
    }
    if (activeTab === "History") {
      return appointments.filter((apt) => apt.status === "Completed" || apt.status === "Cancelled");
    }
    return appointments;
  }, [appointments, activeTab]);

  return (
    <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden space-y-0">
      {/* Header & Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 sm:p-5 border-b border-border gap-3">
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-semibold text-foreground">Appointments</h3>
        </div>

        {/* Tab Buttons */}
        <div className="flex items-center gap-1 rounded-xl bg-muted/60 p-1 text-xs">
          {(["All", "Upcoming", "History"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                "rounded-lg px-3 py-1 font-medium transition-colors",
                activeTab === tab
                  ? "bg-card text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      {filteredAppointments.length === 0 ? (
        <div className="p-6 text-center text-xs text-muted-foreground">
          No appointments found in this category.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-border bg-muted/30 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                <th className="px-4 py-3">Date & Time</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Doctor / Dept</th>
                <th className="px-4 py-3 hidden md:table-cell">Note</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredAppointments.map((apt) => (
                <tr key={apt.id} className="hover:bg-muted/20 transition-colors">
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-foreground">{apt.date}</p>
                    <p className="text-xs text-muted-foreground">{apt.time}</p>
                  </td>
                  <td className="px-4 py-3.5 font-medium text-foreground">
                    {apt.type}
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-medium text-foreground">{apt.doctor}</p>
                    <p className="text-xs text-muted-foreground">{apt.department}</p>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-muted-foreground hidden md:table-cell">
                    {apt.note || "â€”"}
                  </td>
                  <td className="px-4 py-3.5">
                    <PatientStatusBadge status={apt.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
