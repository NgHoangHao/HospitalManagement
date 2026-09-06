"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Doctor, DoctorScheduleSummary } from "@/types";
import { doctors, doctorScheduleSummary } from "@/src/data/doctors";
import { cn } from "@/lib/utils";

export function DoctorSchedule() {
  return (
    <Card className="border border-denim-200 bg-white shadow-xs rounded-2xl">
      <CardHeader className="pb-2 pt-5 px-5">
        <CardTitle className="text-base font-bold text-denim-950">Doctors' Schedule</CardTitle>
      </CardHeader>
      <CardContent className="p-5 pt-2 space-y-4">
        <div className="grid grid-cols-3 gap-2.5">
          <div className="p-3 bg-denim-50 rounded-xl border border-denim-200/80 text-center">
            <p className="text-xl font-extrabold text-denim-700">{doctorScheduleSummary.allDoctors}</p>
            <p className="text-[11px] font-semibold text-denim-800/80 mt-0.5">All Doctors</p>
          </div>
          <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200/80 text-center">
            <p className="text-xl font-extrabold text-emerald-700">{doctorScheduleSummary.available}</p>
            <p className="text-[11px] font-semibold text-emerald-700 mt-0.5">Available</p>
          </div>
          <div className="p-3 bg-rose-50 rounded-xl border border-rose-200/80 text-center">
            <p className="text-xl font-extrabold text-rose-700">{doctorScheduleSummary.unavailable}</p>
            <p className="text-[11px] font-semibold text-rose-700 mt-0.5">Unavailable</p>
          </div>
        </div>

        <div className="space-y-2.5">
          {doctors.map((doctor) => (
            <div
              key={doctor.id}
              className="flex items-center gap-3 p-3 bg-denim-50/40 border border-denim-100/60 rounded-xl hover:bg-denim-50 transition-colors"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-denim-100 text-denim-700 font-bold text-xs shrink-0 ring-1 ring-denim-200/50">
                {doctor.avatar}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-denim-950 truncate leading-snug">{doctor.name}</p>
                <p className="text-[11px] text-denim-800/70 font-medium">{doctor.specialty}</p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-[11px] text-muted-foreground font-medium">
                  {doctor.startTime} - {doctor.endTime}
                </p>
                <Badge
                  variant="outline"
                  className={cn(
                    "mt-1 capitalize text-[10px] px-2 py-0 rounded-full border font-bold shadow-none",
                    doctor.status === "available"
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : "bg-rose-50 text-rose-700 border-rose-200"
                  )}
                >
                  {doctor.status}
                </Badge>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}