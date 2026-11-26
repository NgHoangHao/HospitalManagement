"use client";

import React from "react";
import { Doctor } from "../../types";

interface OnDutyStaffWidgetProps {
  doctors: Doctor[];
}

export function OnDutyStaffWidget({ doctors }: OnDutyStaffWidgetProps) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-xs space-y-3">
      <div className="flex items-center justify-between pb-2 border-b border-border">
        <h3 className="font-bold text-foreground text-sm">
          On-Duty Medical Staff
        </h3>
        <span className="text-xs text-emerald-600 font-bold flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          4 Doctors
        </span>
      </div>

      <div className="space-y-2.5">
        {doctors.map((d) => (
          <div
            key={d.id}
            className="flex items-center justify-between text-xs py-1"
          >
            <div className="flex items-center gap-2.5">
              <img
                src={d.avatar}
                alt={d.name}
                className="w-8 h-8 rounded-full object-cover border border-border"
              />
              <div>
                <p className="font-bold text-foreground leading-tight">
                  {d.title} {d.name}
                </p>
                <p className="text-[10px] text-muted-foreground">
                  {d.departmentName}
                </p>
              </div>
            </div>
            <div className="text-right">
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                {d.roomNumber}
              </span>
              <p className="text-[10px] text-muted-foreground">08:00 - 16:30</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

