"use client";

import React from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RevenueChartData } from "@/types";
import { cn } from "@/lib/utils";

export function RevenueChart({ data }: { data: RevenueChartData[] }) {
  const [period, setPeriod] = React.useState("Last Year");

  const handlePeriodChange = (value: string | null) => {
    if (value) setPeriod(value);
  };

  return (
    <Card className="border border-denim-200 bg-white shadow-xs rounded-2xl">
      <CardHeader className="flex flex-row items-center justify-between pb-2 pt-5 px-5">
        <CardTitle className="text-base font-bold text-denim-950">Revenue</CardTitle>
        <Select value={period} onValueChange={handlePeriodChange}>
          <SelectTrigger className="w-[120px] h-8 text-xs font-medium border-denim-200 bg-denim-50/50 text-denim-950 rounded-lg">
            <SelectValue placeholder="Last Year" />
          </SelectTrigger>
          <SelectContent className="rounded-xl border-denim-200">
            <SelectItem value="Last Year">Last Year</SelectItem>
            <SelectItem value="This Year">This Year</SelectItem>
            <SelectItem value="Last 6 Months">Last 6 Months</SelectItem>
          </SelectContent>
        </Select>
      </CardHeader>
      <CardContent className="px-5 pb-5">
        <div className="flex items-center gap-4 mb-4 text-xs font-medium text-denim-800/80">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-denim-500" />
            Income
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
            Expense
          </span>
        </div>
        <div className="h-[240px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 5, right: 10, bottom: 0, left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e4edfa" vertical={false} />
              <XAxis
                dataKey="month"
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 11, fill: "#64748B" }}
                dy={6}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 11, fill: "#64748B" }}
                tickFormatter={(value) => `$${value / 1000}k`}
                domain={[0, "auto"]}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "white",
                  border: "1px solid #c2daf5",
                  borderRadius: "12px",
                  boxShadow: "0 4px 12px rgba(41, 125, 206, 0.08)",
                }}
                labelStyle={{ color: "#102541", fontWeight: 700 }}
                formatter={(value: number | undefined, name: string) => [`$${value ?? 0}`, name]}
              />
              <Line
                type="monotone"
                dataKey="income"
                name="Income"
                stroke="#297dce"
                strokeWidth={2.5}
                dot={false}
                activeDot={{ r: 6, stroke: "#297dce", strokeWidth: 2, fill: "white" }}
              />
              <Line
                type="monotone"
                dataKey="expense"
                name="Expense"
                stroke="#DC2626"
                strokeWidth={2.5}
                dot={false}
                activeDot={{ r: 6, stroke: "#DC2626", strokeWidth: 2, fill: "white" }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}