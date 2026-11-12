"use client";

import React from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { StaffBreakdown } from "@/features/admin/types/department";

interface StaffBreakdownChartProps {
  data: StaffBreakdown[];
}

export function StaffBreakdownChart({ data }: StaffBreakdownChartProps) {
  const totalDoctors = data.reduce(
    (sum, item) => sum + item.doctors + item.supportStaff,
    0
  );

  return (
    <div className="flex flex-col justify-between rounded-2xl border border-gray-200/80 bg-white p-5 lg:p-6 shadow-xs h-full w-full">
      {/* Header with Title, Real Total Metric & Legend */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-4">
        <div>
          <h2 className="text-base font-bold text-gray-900 tracking-tight">
            Doctors by Department
          </h2>
          <div className="flex items-baseline gap-2.5 mt-1">
            <span className="text-3xl font-extrabold text-teal-600 tracking-tight">
              {totalDoctors}
            </span>
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Total Assigned Doctors
            </span>
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-gray-600 bg-gray-50/70 px-3 py-1.5 rounded-xl border border-gray-100">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-teal-600" />
            <span>Active Doctors</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-slate-400" />
            <span>Inactive Doctors</span>
          </div>
        </div>
      </div>

      {/* Recharts Grouped Bar Container */}
      <div className="w-full h-[260px] pt-1">
        {data.length === 0 ? (
          <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-gray-200 text-xs text-gray-400">
            No department staffing data yet
          </div>
        ) : (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
            barGap={4}
            barCategoryGap="22%"
          >
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#F1F5F9"
            />
            <XAxis
              dataKey="department"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#64748B", fontSize: 11, fontWeight: 500 }}
              dy={8}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#64748B", fontSize: 11 }}
              allowDecimals={false}
              dx={-5}
            />
            <Tooltip
              cursor={{ fill: "rgba(13, 148, 136, 0.04)" }}
              content={({ active, payload, label }) => {
                if (active && payload && payload.length) {
                  return (
                    <div className="rounded-xl border border-gray-200 bg-white p-3 shadow-md text-xs space-y-1">
                      <p className="font-bold text-gray-900 border-b border-gray-100 pb-1 mb-1">
                        {label}
                      </p>
                      {payload.map((entry, i) => (
                        <div key={i} className="flex items-center justify-between gap-3 text-gray-700">
                          <span className="flex items-center gap-1.5">
                            <span
                              className="h-2 w-2 rounded-full"
                              style={{ backgroundColor: entry.color }}
                            />
                            {entry.name}:
                          </span>
                          <span className="font-bold text-gray-900">{entry.value}</span>
                        </div>
                      ))}
                    </div>
                  );
                }
                return null;
              }}
            />
            <Bar
              dataKey="doctors"
              name="Active Doctors"
              fill="#0D9488"
              radius={[4, 4, 0, 0]}
              barSize={14}
            />
            <Bar
              dataKey="supportStaff"
              name="Inactive Doctors"
              fill="#94A3B8"
              radius={[4, 4, 0, 0]}
              barSize={14}
            />
          </BarChart>
        </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
