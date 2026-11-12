"use client";

import React from "react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { Department } from "@/features/admin/types";

interface DepartmentChartProps {
  data: Department[];
}

export function DepartmentChart({ data }: DepartmentChartProps) {
  const total = data.reduce((sum, d) => sum + d.value, 0);

  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-base font-semibold text-foreground">
            Department Overview
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Appointment distribution by department
          </p>
        </div>
      </div>

      {data.length === 0 || total === 0 ? (
        <div className="flex h-[180px] items-center justify-center rounded-xl border border-dashed border-border text-xs text-muted-foreground">
          No department distribution data yet
        </div>
      ) : (
        <div className="flex items-center gap-5">
          <div className="h-[180px] w-[180px] flex-shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={2}
                  dataKey="value"
                  strokeWidth={0}
                >
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--card)",
                    border: "1px solid var(--border)",
                    borderRadius: "12px",
                    fontSize: "12px",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                  }}
                  formatter={(value) => [`${Number(value ?? 0).toLocaleString()} visits`, ""]}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="flex-1 space-y-2.5 min-w-0">
            {data.map((dept) => (
              <div key={dept.name} className="flex items-center gap-2.5">
                <span
                  className="h-2.5 w-2.5 rounded-full flex-shrink-0"
                  style={{ backgroundColor: dept.color }}
                />
                <span className="text-xs text-muted-foreground truncate flex-1">
                  {dept.name}
                </span>
                <span className="text-xs font-semibold text-foreground tabular-nums">
                  {total > 0 ? Math.round((dept.value / total) * 100) : 0}%
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
