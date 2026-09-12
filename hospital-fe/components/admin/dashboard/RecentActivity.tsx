"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Activity } from "@/types";
import { recentActivities } from "@/src/data/activities";
import {
  UserPlus,
  CalendarClock,
  FileText,
  UserCheck,
  Receipt,
} from "lucide-react";
import { cn } from "@/lib/utils";

const iconMap = {
  "user-plus": UserPlus,
  "calendar-clock": CalendarClock,
  "file-text": FileText,
  "user-check": UserCheck,
  receipt: Receipt,
} as const;

export function RecentActivity() {
  return (
    <Card className="border border-denim-200 bg-white shadow-xs rounded-2xl">
      <CardHeader className="pb-2 pt-5 px-5">
        <CardTitle className="text-base font-bold text-denim-950">Recent Activity</CardTitle>
      </CardHeader>
      <CardContent className="p-5 pt-2 space-y-3">
        {recentActivities.map((activity) => {
          const Icon = iconMap[activity.icon as keyof typeof iconMap] || UserPlus;
          return (
            <div
              key={activity.id}
              className="flex items-start gap-3 p-3 bg-denim-50/40 border border-denim-100/60 rounded-xl hover:bg-denim-50 transition-colors"
            >
              <div
                className="flex h-9 w-9 items-center justify-center rounded-xl shrink-0 bg-denim-50 text-denim-500 border border-denim-200/60"
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-denim-950 leading-snug">{activity.title}</p>
                <p className="text-[11px] text-denim-800/70 font-medium truncate mt-0.5">{activity.subtitle}</p>
              </div>
              <span className="text-[10px] font-semibold text-denim-800/60 shrink-0 mt-0.5">{activity.time}</span>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}