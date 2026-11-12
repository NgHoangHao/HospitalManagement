"use client";

import React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Cpu,
  Thermometer,
  Accessibility,
  ChevronRight,
} from "lucide-react";
import { Report } from "@/features/admin/types";
import { cn } from "@/lib/utils";

const reportIconMap: Record<string, React.ElementType> = {
  "alert-triangle": AlertTriangle,
  cpu: Cpu,
  thermometer: Thermometer,
  wheelchair: Accessibility,
};

export interface ReportItem extends Report {
  href?: string;
}

interface ReportsPanelProps {
  reports: ReportItem[];
}

export function ReportsPanel({ reports }: ReportsPanelProps) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base font-semibold text-foreground">
            Operational Alerts
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Live hospital tasks & status
          </p>
        </div>
        <Link
          href="/admin/service-requests"
          className="text-xs text-primary font-medium hover:underline"
        >
          View queue
        </Link>
      </div>

      <div className="space-y-3">
        {reports.map((report) => {
          const Icon = reportIconMap[report.icon] || AlertTriangle;
          const content = (
            <div className="flex items-start gap-3 p-3 rounded-xl hover:bg-muted/50 transition-colors group cursor-pointer">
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

              <div className="flex items-center gap-1.5 flex-shrink-0">
                <span className="text-[11px] text-muted-foreground whitespace-nowrap">
                  {report.time}
                </span>
                <ChevronRight className="h-3.5 w-3.5 text-muted-foreground opacity-60 group-hover:opacity-100" />
              </div>
            </div>
          );

          return report.href ? (
            <Link key={report.id} href={report.href} className="block">
              {content}
            </Link>
          ) : (
            <div key={report.id}>{content}</div>
          );
        })}
      </div>
    </div>
  );
}
