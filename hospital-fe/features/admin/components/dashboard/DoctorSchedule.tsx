"use client";

import React from "react";
import Link from "next/link";
import { Doctor, DoctorScheduleSummary } from "@/features/admin/types";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

interface DoctorScheduleProps {
  doctors?: Doctor[];
  summary?: DoctorScheduleSummary;
}

export function DoctorSchedule({
  doctors = [],
  summary = { allDoctors: 0, available: 0, unavailable: 0 },
}: DoctorScheduleProps) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-foreground">
          Doctor Directory
        </h3>
        <Link
          href="/admin/user-management?role=DOCTOR"
          className="text-xs text-primary font-medium hover:underline"
        >
          View all
        </Link>
      </div>

      {/* Summary badges */}
      <div className="flex items-center gap-2 mb-4 flex-wrap">
        <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground bg-muted/60 rounded-full px-2.5 py-1">
          All: <span className="font-semibold text-foreground">{summary.allDoctors}</span>
        </span>
        <span className="inline-flex items-center gap-1.5 text-xs text-emerald-700 bg-emerald-50 rounded-full px-2.5 py-1">
          Active: <span className="font-semibold">{summary.available}</span>
        </span>
        <span className="inline-flex items-center gap-1.5 text-xs text-rose-700 bg-rose-50 rounded-full px-2.5 py-1">
          Off: <span className="font-semibold">{summary.unavailable}</span>
        </span>
      </div>

      {/* Doctor list */}
      <div className="space-y-2.5">
        {doctors.length === 0 ? (
          <p className="text-xs text-muted-foreground py-4 text-center">
            No doctors available.
          </p>
        ) : (
          doctors.slice(0, 5).map((doctor) => (
            <Link
              key={doctor.id}
              href={`/admin/doctor-management/${doctor.id}`}
              className="flex items-center gap-3 p-2 rounded-xl hover:bg-muted/40 transition-colors cursor-pointer"
            >
              {/* Avatar */}
              <Avatar>
                <AvatarFallback className="bg-secondary text-secondary-foreground text-xs font-bold">
                  {(() => {
                    const words = doctor.name.trim().split(" ");
                    const firstLetter = words[0]?.[0] || "";
                    const lastLetter = words.length > 1 ? words[words.length - 1]?.[0] : "";
                    return (firstLetter + lastLetter).toUpperCase();
                  })()}
                </AvatarFallback>
              </Avatar>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">
                  {doctor.name}
                </p>
                <p className="text-xs text-muted-foreground truncate">
                  {doctor.specialty}
                </p>
              </div>

              {/* Status & Info */}
              <div className="text-right flex-shrink-0">
                <span
                  className={cn(
                    "inline-flex items-center gap-1 text-[11px] font-medium",
                    doctor.status === "available"
                      ? "text-emerald-600"
                      : "text-rose-500"
                  )}
                >
                  <span
                    className={cn(
                      "h-1.5 w-1.5 rounded-full",
                      doctor.status === "available"
                        ? "bg-emerald-500"
                        : "bg-rose-400"
                    )}
                  />
                  {doctor.status === "available" ? "Active" : "Inactive"}
                </span>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  {doctor.startTime} · {doctor.endTime}
                </p>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
