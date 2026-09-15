"use client";

import React, { useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { ChevronDown } from "lucide-react";

interface PatientOverviewChartProps {
  data: Array<{
    day: string;
    inpatient: number;
    outpatient: number;
  }>;
}

export function PatientOverviewChart({ data }: PatientOverviewChartProps) {
  const [timeframe, setTimeframe] = useState("Last Week");
  const [timeDropdownOpen, setTimeDropdownOpen] = useState(false);

  const timeOptions = ["Last Week", "This Week", "Last Month"];

  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-xs space-y-4">
      {/* Chart Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="font-bold text-base text-foreground tracking-tight">Patient Overview</h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Weekly inpatient vs outpatient consultations
          </p>
        </div>

        {/* Timeframe Dropdown */}
        <div className="relative self-start sm:self-auto">
          <button
            onClick={() => setTimeDropdownOpen(!timeDropdownOpen)}
            className="inline-flex items-center gap-2 rounded-xl border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-muted transition-colors cursor-pointer"
            aria-expanded={timeDropdownOpen}
          >
            <span>{timeframe}</span>
            <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
          </button>

          {timeDropdownOpen && (
            <div className="absolute right-0 mt-1.5 w-36 rounded-xl border border-border bg-card p-1 shadow-lg z-20 space-y-0.5">
              {timeOptions.map((opt) => (
                <button
                  key={opt}
                  onClick={() => {
                    setTimeframe(opt);
                    setTimeDropdownOpen(false);
                  }}
                  className={`w-full rounded-lg px-3 py-1.5 text-xs text-left cursor-pointer transition-colors ${
                    timeframe === opt
                      ? "bg-secondary text-primary font-bold"
                      : "hover:bg-muted text-foreground"
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recharts Container */}
      <div className="h-64 w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
            <XAxis
              dataKey="day"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#64748B", fontSize: 12 }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#64748B", fontSize: 12 }}
            />
            <Tooltip
              cursor={{ fill: "rgba(0, 187, 167, 0.05)" }}
              contentStyle={{
                backgroundColor: "#FFFFFF",
                borderRadius: "12px",
                borderColor: "rgba(0,0,0,0.08)",
                boxShadow: "0 10px 15px -3px rgba(0,0,0,0.1)",
                fontSize: "12px",
              }}
            />
            <Legend
              verticalAlign="top"
              align="right"
              iconType="circle"
              wrapperStyle={{ fontSize: "12px", paddingBottom: "10px" }}
            />
            <Bar
              dataKey="inpatient"
              name="Inpatient"
              fill="#00BBA7"
              radius={[6, 6, 0, 0]}
              barSize={12}
            />
            <Bar
              dataKey="outpatient"
              name="Outpatient"
              fill="#F59E0B"
              radius={[6, 6, 0, 0]}
              barSize={12}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
