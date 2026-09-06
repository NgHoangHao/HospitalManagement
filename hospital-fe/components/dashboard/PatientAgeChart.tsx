"use client";

import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AgeChartData } from "@/types";
import { cn } from "@/lib/utils";

const COLORS = {
  children: "#297dce",
  teens: "#509ae0",
  adults: "#8dbcec",
};

export function PatientAgeChart({ data }: { data: AgeChartData[] }) {
  const [period, setPeriod] = React.useState("This Week");

  const handlePeriodChange = (value: string | null) => {
    if (value) setPeriod(value);
  };

  return (
    <Card className="border border-denim-200 bg-white shadow-xs rounded-2xl">
      <CardHeader className="flex flex-row items-center justify-between pb-2 pt-5 px-5">
        <CardTitle className="text-base font-bold text-denim-950">Patient by Age Stages</CardTitle>
        <Select value={period} onValueChange={handlePeriodChange}>
          <SelectTrigger className="w-[120px] h-8 text-xs font-medium border-denim-200 bg-denim-50/50 text-denim-950 rounded-lg">
            <SelectValue placeholder="This Week" />
          </SelectTrigger>
          <SelectContent className="rounded-xl border-denim-200">
            <SelectItem value="This Week">This Week</SelectItem>
            <SelectItem value="Last Week">Last Week</SelectItem>
            <SelectItem value="This Month">This Month</SelectItem>
          </SelectContent>
        </Select>
      </CardHeader>
      <CardContent className="px-5 pb-5">
        <div className="flex items-baseline justify-between mb-3">
          <div>
            <p className="text-xs text-muted-foreground font-medium">Total Patients</p>
            <p className="text-xl font-bold text-denim-950">
              {data.reduce((acc, d) => acc + d.children + d.teens + d.adults, 0)}
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs font-medium text-denim-800/80">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: COLORS.children }} />
              Children
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: COLORS.teens }} />
              Teens
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: COLORS.adults }} />
              Adults
            </span>
          </div>
        </div>

        <div className="h-[250px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#e4edfa" vertical={false} />
              <XAxis type="number" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "#64748B" }} />
              <YAxis
                dataKey="day"
                type="category"
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 11, fill: "#174375", fontWeight: 500 }}
                width={36}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "white",
                  border: "1px solid #c2daf5",
                  borderRadius: "12px",
                  boxShadow: "0 4px 12px rgba(41, 125, 206, 0.08)",
                }}
                labelStyle={{ color: "#102541", fontWeight: 700 }}
              />
              <Bar
                dataKey="children"
                name="Children"
                fill={COLORS.children}
                radius={[0, 4, 4, 0]}
                maxBarSize={16}
              />
              <Bar
                dataKey="teens"
                name="Teens"
                fill={COLORS.teens}
                radius={[0, 4, 4, 0]}
                maxBarSize={16}
              />
              <Bar
                dataKey="adults"
                name="Adults"
                fill={COLORS.adults}
                radius={[0, 4, 4, 0]}
                maxBarSize={16}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}