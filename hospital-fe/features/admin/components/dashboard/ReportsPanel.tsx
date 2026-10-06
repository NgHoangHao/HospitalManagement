"use client";

import React from "react";
import {
  AlertTriangle,
  Cpu,
  Thermometer,
  Accessibility,
  MoreHorizontal,
} from "lucide-react";
import { Report } from "@/features/admin/types";
import { cn } from "@/lib/utils";

const reportIconMap: Record<string, React.ElementType> = {
  "alert-triangle": AlertTriangle,
  cpu: Cpu,
  thermometer: Thermometer,
  wheelchair: Accessibility,
};

interface ReportsPanelProps {
  reports: Report[];
}

export function ReportsPanel({ reports }: ReportsPanelProps) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base font-semibold text-foreground">
            Reports
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Recent issues & alerts
          </p>
        </div>
        <button className="text-xs text-primary font-medium hover:underline">
          View all
        </button>
      </div>

      <div className="space-y-3">
        {reports.map((report) => {
          const Icon = reportIconMap[report.icon] || AlertTriangle;
          return (
            <div
              key={report.id}
              className="flex items-start gap-3 p-3 rounded-xl hover:bg-muted/50 transition-colors group cursor-pointer"
            >
              <div
                className={cn(
                  "flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-muted/80",
                  report.iconColor
                )}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
              </div>

              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground leading-snug truncate">
                  {report.title}
                </p>
                {report.description && (
                  <p className="text-xs text-muted-foreground mt-0.5 truncate">
                    {report.description}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2 flex-shrink-0">
                <span className="text-[11px] text-muted-foreground whitespace-nowrap">
                  {report.time}
                </span>
                <button className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-foreground">
                  <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
