"use client";

import React from "react";
import { FileText, Download } from "lucide-react";
import { HealthReport } from "@/features/department-manager/types/patient";

interface HealthReportsListProps {
  reports: HealthReport[];
}

export function HealthReportsList({ reports }: HealthReportsListProps) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-sm space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-foreground">Health Reports</h3>
        <span className="text-xs text-muted-foreground">{reports.length} files</span>
      </div>

      {reports.length === 0 ? (
        <p className="text-xs text-muted-foreground py-4 text-center">
          No health reports attached.
        </p>
      ) : (
        <div className="space-y-2.5">
          {reports.map((report) => (
            <div
              key={report.id}
              className="flex items-center justify-between gap-3 p-3 rounded-xl bg-muted/30 border border-border/60 hover:bg-muted/50 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400 flex-shrink-0">
                  <FileText className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-foreground truncate">
                    {report.title}
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    {report.size}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => alert(`Downloading ${report.title}...`)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors flex-shrink-0"
                aria-label={`Download ${report.title}`}
              >
                <Download className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
