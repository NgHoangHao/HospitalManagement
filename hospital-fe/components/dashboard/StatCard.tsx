"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { Users, UserPlus, Calendar } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { DashboardStat } from "@/types";

const iconMap = {
  users: Users,
  "user-plus": UserPlus,
  calendar: Calendar,
} as const;

export function StatCard({ title, value, change, comparison, icon, iconBgColor, trendColor }: DashboardStat) {
  const Icon = iconMap[icon as keyof typeof iconMap] || Users;

  return (
    <Card className="border border-denim-200 bg-white shadow-xs hover:shadow-md transition-shadow rounded-2xl">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-denim-800/70 uppercase tracking-wider">{title}</p>
            <p className="mt-1.5 text-2xl font-bold text-denim-950 tracking-tight">{value}</p>
            <div className="flex items-center gap-1.5 mt-2 text-xs">
              <span className={cn("font-semibold", trendColor || "text-emerald-600")}>{change}</span>
              <span className="text-muted-foreground font-medium">{comparison}</span>
            </div>
          </div>
          <div className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-xl", iconBgColor || "bg-denim-50 border border-denim-100")}>
            <Icon className="h-5 w-5 text-denim-500" aria-hidden="true" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}