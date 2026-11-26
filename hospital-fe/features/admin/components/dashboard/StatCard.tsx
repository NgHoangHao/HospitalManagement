"use client";

import React from "react";
import {
  Users,
  UserPlus,
  Calendar,
  TrendingUp,
  TrendingDown,
} from "lucide-react";
import { DashboardStat } from "@/features/admin/types";
import { cn } from "@/lib/utils";

const iconMap: Record<string, React.ElementType> = {
  users: Users,
  "user-plus": UserPlus,
  calendar: Calendar,
};

export function StatCard({
  title,
  value,
  change,
  comparison,
  icon,
  iconBgColor,
  trendColor,
}: DashboardStat) {
  const IconComponent = iconMap[icon] || Users;
  const isPositive = change.startsWith("+");

  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex items-start justify-between mb-4">
        <div
          className={cn(
            "flex h-11 w-11 items-center justify-center rounded-xl",
            iconBgColor
          )}
        >
          <IconComponent className="h-5 w-5 text-primary" aria-hidden="true" />
        </div>
      </div>

      <p className="text-sm font-medium text-muted-foreground mb-1">{title}</p>
      <p className="text-2xl font-bold text-foreground tracking-tight mb-2">
        {value}
      </p>

      <div className="flex items-center gap-1.5">
        {change.startsWith("+") ? (
          <TrendingUp className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
        ) : change.startsWith("-") ? (
          <TrendingDown className="h-3.5 w-3.5 text-rose-500" aria-hidden="true" />
        ) : null}
        <span className={cn("text-xs font-semibold", trendColor)}>
          {change}
        </span>
        <span className="text-xs text-muted-foreground">{comparison}</span>
      </div>
    </div>
  );
}
