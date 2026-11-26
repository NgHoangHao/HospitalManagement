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
import { DepartmentRevenue } from "@/features/admin/types/payment";
import { formatVND } from "@/features/admin/services/payment.service";

interface RevenueByDepartmentChartProps {
  data: DepartmentRevenue[];
}

export function RevenueByDepartmentChart({ data }: RevenueByDepartmentChartProps) {
  return (
    <div className="flex flex-col justify-between rounded-2xl border border-gray-200/80 bg-white p-5 lg:p-6 shadow-xs h-full">
      {/* Header */}
      <div className="mb-4">
        <h2 className="text-base font-bold text-gray-900 tracking-tight">
          Revenue by Payment Method
        </h2>
        <p className="text-xs text-gray-500 font-medium mt-0.5">
          Collected revenue distribution across payment channels
        </p>
      </div>

      {/* Recharts Bar Container */}
      <div className="w-full h-[240px] pt-1">
        {data.length === 0 ? (
          <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-gray-200 text-xs text-gray-400">
            No payment channel data recorded yet
          </div>
        ) : (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 10, right: 10, left: 10, bottom: 0 }}
            barSize={40}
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
              tickFormatter={(value) =>
                value >= 1_000_000
                  ? `${(value / 1_000_000).toFixed(1)}M₫`
                  : `${(value / 1000).toLocaleString()}k₫`
              }
              dx={-5}
            />
            <Tooltip
              cursor={{ fill: "rgba(0, 187, 167, 0.05)" }}
              content={({ active, payload, label }) => {
                if (active && payload && payload.length) {
                  return (
                    <div className="rounded-xl border border-gray-200 bg-white p-2.5 shadow-md text-xs">
                      <p className="font-bold text-gray-900">{label}</p>
                      <p className="text-teal-600 font-semibold mt-0.5">
                        Revenue: {formatVND(Number(payload[0].value))}
                      </p>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Bar
              dataKey="revenue"
              fill="#00BBA7"
              radius={[6, 6, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
