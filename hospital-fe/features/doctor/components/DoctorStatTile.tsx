"use client";

import React from "react";
import { LucideIcon, TrendingUp } from "lucide-react";

interface DoctorStatTileProps {
  title: string;
  value: number | string;
  change: string;
  period: string;
  icon: LucideIcon;
}

export function DoctorStatTile({
  title,
  value,
  change,
  period,
  icon: Icon,
}: DoctorStatTileProps) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-xs space-y-3 flex-1">
      <div className="flex items-center justify-between">
        <div className="p-2.5 rounded-xl bg-secondary text-primary border border-primary/20">
          <Icon className="h-5 w-5" />
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
          <TrendingUp className="h-3 w-3" />
          <span>{change}</span>
        </span>
      </div>

      <div>
        <p className="text-xs font-semibold text-muted-foreground">{title}</p>
        <div className="flex items-baseline justify-between mt-1">
          <span className="text-2xl font-extrabold text-foreground tracking-tight">
            {typeof value === "number" ? value.toLocaleString() : value}
          </span>
          <span className="text-[11px] text-muted-foreground font-medium">{period}</span>
        </div>
      </div>
    </div>
  );
}
