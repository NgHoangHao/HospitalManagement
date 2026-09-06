"use client";

import React from "react";
import { MoreHorizontal, AlertTriangle, Cpu, Thermometer, Accessibility } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Report } from "@/types";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

const iconMap = {
  "alert-triangle": AlertTriangle,
  cpu: Cpu,
  thermometer: Thermometer,
  wheelchair: Accessibility,
} as const;

export function ReportsPanel({ reports }: { reports: Report[] }) {
  return (
    <Card className="border border-denim-200 bg-white shadow-xs rounded-2xl">
      <CardHeader className="flex flex-row items-center justify-between pb-2 pt-5 px-5">
        <CardTitle className="text-base font-bold text-denim-950">Reports</CardTitle>
        <DropdownMenu>
          {/* Base UI Trigger renders its own element; no asChild support */}
          <DropdownMenuTrigger
            className="p-1 hover:bg-denim-50 rounded-lg transition-colors inline-flex items-center justify-center outline-none"
            aria-label="More options"
          >
            <MoreHorizontal className="h-4 w-4 text-denim-800/70" aria-hidden="true" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="rounded-xl border-denim-200">
            <DropdownMenuItem className="focus:bg-denim-50 focus:text-denim-950">View All Reports</DropdownMenuItem>
            <DropdownMenuItem className="focus:bg-denim-50 focus:text-denim-950">Export Reports</DropdownMenuItem>
            <DropdownMenuItem className="focus:bg-denim-50 focus:text-denim-950">Settings</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </CardHeader>
      <CardContent className="p-0">
        <div className="divide-y divide-denim-100/70">
          {reports.map((report) => {
            const Icon = iconMap[report.icon as keyof typeof iconMap] || AlertTriangle;
            return (
              <div
                key={report.id}
                className="flex items-start gap-3 p-4 hover:bg-denim-50/40 transition-colors"
              >
                <div
                  className="flex h-9 w-9 items-center justify-center rounded-xl shrink-0 bg-amber-50 text-amber-600 border border-amber-200/60"
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-denim-950 leading-snug">{report.title}</p>
                  {report.description && (
                    <p className="text-[11px] text-muted-foreground mt-0.5 font-medium">{report.description}</p>
                  )}
                  <div className="flex items-center gap-2.5 mt-1.5">
                    <span className="text-[11px] text-denim-800/60 font-medium">{report.time}</span>
                    <button className="text-[11px] text-denim-600 hover:text-denim-700 font-bold transition-colors">
                      Details
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}