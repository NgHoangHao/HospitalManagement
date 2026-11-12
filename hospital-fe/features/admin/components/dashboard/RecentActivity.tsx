"use client";

import React from "react";
import Link from "next/link";
import {
  UserPlus,
  CalendarClock,
  FileText,
  UserCheck,
  Receipt,
} from "lucide-react";
import { Activity } from "@/features/admin/types";
import { cn } from "@/lib/utils";

const activityIconMap: Record<string, React.ElementType> = {
  "user-plus": UserPlus,
  "calendar-clock": CalendarClock,
  "file-text": FileText,
  "user-check": UserCheck,
  receipt: Receipt,
};

interface RecentActivityProps {
  activities?: Activity[];
}

export function RecentActivity({ activities = [] }: RecentActivityProps) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-foreground">
          Recent Activity
        </h3>
        <Link
          href="/admin/payment-management"
          className="text-xs text-primary font-medium hover:underline"
        >
          View all
        </Link>
      </div>

      <div className="space-y-1">
        {activities.length === 0 ? (
          <p className="text-xs text-muted-foreground py-4 text-center">
            No recent activity recorded.
          </p>
        ) : (
          activities.slice(0, 5).map((activity, index) => {
            const Icon = activityIconMap[activity.icon] || FileText;
            return (
              <Link
                key={activity.id}
                href="/admin/payment-management"
                className="flex items-start gap-3 py-2.5 px-1 rounded-lg hover:bg-muted/30 transition-colors cursor-pointer"
              >
                {/* Icon with timeline line */}
                <div className="relative flex flex-col items-center">
                  <div
                    className={cn(
                      "flex h-8 w-8 items-center justify-center rounded-lg bg-muted/60 flex-shrink-0",
                      activity.iconColor
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  </div>
                  {index < Math.min(activities.length, 5) - 1 && (
                    <div className="w-px h-4 bg-border mt-1" />
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0 pt-0.5">
                  <p className="text-sm text-foreground leading-snug truncate">
                    {activity.title}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5 truncate">
                    {activity.subtitle}
                  </p>
                </div>

                {/* Time */}
                <span className="text-[11px] text-muted-foreground flex-shrink-0 pt-1">
                  {activity.time}
                </span>
              </Link>
            );
          })
        )}
      </div>
    </div>
  );
}
