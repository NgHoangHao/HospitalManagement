"use client";

import React, { useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { AppointmentTrendsData } from "@/features/admin/types/appointment";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface AppointmentTrendsChartProps {
  data: AppointmentTrendsData[];
}

export function AppointmentTrendsChart({ data }: AppointmentTrendsChartProps) {
  const [period, setPeriod] = useState<string>("This Week");

  const totalAppointments = data.reduce((acc, curr) => acc + curr.appointments, 0);

  return (
    <div className="flex flex-col justify-between rounded-2xl border border-gray-200/80 bg-white p-5 lg:p-6 shadow-xs h-full">
      {/* Header */}
      <div className="flex items-start justify-between mb-5">
        <div>
          <h2 className="text-base font-bold text-gray-900 tracking-tight">
            Appointment Trends
          </h2>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl font-extrabold text-gray-900">
              {totalAppointments}
            </span>
            <span className="text-xs font-medium text-gray-500">
              Total Appointments
            </span>
          </div>
        </div>

        <Select value={period} onValueChange={(val) => setPeriod(val ?? '')}>
          <SelectTrigger className="w-[120px] h-9 text-xs font-medium rounded-xl border-gray-200 bg-gray-50/70 text-gray-700 focus:ring-teal-500">
            <SelectValue placeholder="Period" />
          </SelectTrigger>
          <SelectContent className="rounded-xl border-gray-200">
            <SelectItem value="This Week" className="text-xs">This Week</SelectItem>
            <SelectItem value="Last Week" className="text-xs">Last Week</SelectItem>
            <SelectItem value="This Month" className="text-xs">This Month</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Recharts Bar Container */}
      <div className="w-full h-[220px] pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
            barSize={28}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#F1F5F9"
            />
            <XAxis
              dataKey="day"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#64748B", fontSize: 12, fontWeight: 500 }}
              dy={8}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#64748B", fontSize: 12 }}
              dx={-5}
            />
            <Tooltip
              cursor={{ fill: "rgba(13, 148, 136, 0.05)" }}
              content={({ active, payload, label }) => {
                if (active && payload && payload.length) {
                  return (
                    <div className="rounded-xl border border-gray-200 bg-white p-2.5 shadow-md text-xs">
                      <p className="font-semibold text-gray-900">{label}</p>
                      <p className="text-teal-600 font-medium mt-0.5">
                        Appointments: {payload[0].value}
                      </p>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Bar
              dataKey="appointments"
              fill="#0D9488"
              radius={[6, 6, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
