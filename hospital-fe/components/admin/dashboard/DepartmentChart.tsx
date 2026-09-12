"use client";

import React from "react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Department } from "@/types";
import { cn } from "@/lib/utils";

export function DepartmentChart({ data }: { data: Department[] }) {
  const total = data.reduce((acc, d) => acc + d.value, 0);

  return (
    <Card className="border border-denim-200 bg-white shadow-xs rounded-2xl">
      <CardHeader className="pb-1 pt-5 px-5">
        <CardTitle className="text-base font-bold text-denim-950">Patient by Departments</CardTitle>
      </CardHeader>
      <CardContent className="px-5 pb-5">
        <div className="relative h-[220px] flex items-center justify-center">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={65}
                outerRadius={90}
                dataKey="value"
                nameKey="name"
                label={false}
                paddingAngle={3}
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} stroke="#FFFFFF" strokeWidth={2} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: "white",
                  border: "1px solid #c2daf5",
                  borderRadius: "12px",
                  boxShadow: "0 4px 12px rgba(41, 125, 206, 0.08)",
                }}
                formatter={(value: number | undefined, name: string) => [value ?? 0, name]}
                labelStyle={{ color: "#102541", fontWeight: 700 }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="text-center">
              <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">All Patients</p>
              <p className="text-2xl font-extrabold text-denim-950">{total.toLocaleString()}</p>
            </div>
          </div>
        </div>
        <div className="mt-2 grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
          {data.map((dept) => (
            <div key={dept.name} className="flex items-center gap-2 p-1.5 rounded-lg bg-denim-50/50 border border-denim-100/60">
              <span
                className="h-2.5 w-2.5 rounded-full shrink-0"
                style={{ backgroundColor: dept.color }}
              />
              <div className="min-w-0 flex-1">
                <p className="text-denim-800/80 truncate font-medium text-[11px]">{dept.name}</p>
                <p className="text-denim-950 font-bold text-xs">{dept.value.toLocaleString()}</p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}