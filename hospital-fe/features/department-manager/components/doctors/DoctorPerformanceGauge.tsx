"use client";

import React from "react";
import { TrendingUp } from "lucide-react";

interface DoctorPerformanceGaugeProps {
  satisfactionRate: number;
  changeRate: string;
  satisfiedPatientsCount: number;
}

export function DoctorPerformanceGauge({
  satisfactionRate = 88,
  changeRate = "+6.2%",
  satisfiedPatientsCount = 1731,
}: DoctorPerformanceGaugeProps) {
  // SVG semi-circle gauge calculation
  const strokeWidth = 14;
  const radius = 70;
  const circumference = Math.PI * radius; // Half circle
  const strokeDashoffset = circumference - (satisfactionRate / 100) * circumference;

  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-xs space-y-4 flex flex-col items-center text-center">
      {/* Title */}
      <div className="w-full flex items-center justify-between">
        <h3 className="font-bold text-base text-foreground tracking-tight">Satisfied Range</h3>
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
          <TrendingUp className="h-3.5 w-3.5" />
          <span>{changeRate}</span>
        </span>
      </div>

      {/* Semi-circular Radial SVG Gauge */}
      <div className="relative flex items-end justify-center h-36 w-full max-w-[200px] mt-2">
        <svg className="w-full h-full overflow-visible" viewBox="0 0 160 100">
          {/* Background Track Arc */}
          <path
            d="M 10 90 A 70 70 0 0 1 150 90"
            fill="none"
            stroke="#E2E8F0"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
          {/* Progress Filled Arc */}
          <path
            d="M 10 90 A 70 70 0 0 1 150 90"
            fill="none"
            stroke="#00BBA7"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-all duration-700 ease-out"
          />
        </svg>

        {/* Center Percentage Display */}
        <div className="absolute bottom-2 flex flex-col items-center">
          <span className="text-3xl font-extrabold text-foreground tracking-tight">
            {satisfactionRate}%
          </span>
          <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mt-0.5">
            Satisfaction Rate
          </span>
        </div>
      </div>

      {/* Description */}
      <p className="text-xs text-muted-foreground leading-relaxed px-2">
        <strong className="text-foreground">{satisfiedPatientsCount.toLocaleString()}</strong> patients are satisfied with their care. It has increased compared to last month.
      </p>
    </div>
  );
}
