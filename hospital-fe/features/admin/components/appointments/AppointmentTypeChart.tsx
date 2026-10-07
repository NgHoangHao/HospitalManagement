"use client";

import React from "react";
import { MoreVertical } from "lucide-react";
import { AppointmentTypeCategory } from "@/features/admin/types/appointment";
import { Button } from "@/components/ui/button";

interface AppointmentTypeChartProps {
  categories: AppointmentTypeCategory[];
}

export function AppointmentTypeChart({ categories }: AppointmentTypeChartProps) {
  return (
    <div className="flex flex-col justify-between rounded-2xl border border-gray-200/80 bg-white p-5 lg:p-6 shadow-xs h-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-base font-bold text-gray-900 tracking-tight">
            Appointment Type
          </h2>
          <p className="text-xs text-gray-500 font-medium mt-0.5">
            Distribution by specialty & care type
          </p>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg"
          aria-label="Options"
        >
          <MoreVertical className="h-4 w-4" />
        </Button>
      </div>

      {/* Segmented Pill Visual Bar Group */}
      <div className="my-3 py-3 px-4 bg-teal-50/40 rounded-xl border border-teal-100/60">
        <div className="flex items-center justify-between gap-2.5 overflow-x-auto py-1">
          {categories.map((cat) => (
            <div key={cat.type} className="flex flex-col items-center gap-1.5 flex-1 min-w-[50px]">
              {/* Segmented vertical rounded pill bars */}
              <div className="flex items-center gap-0.5 h-12">
                {Array.from({ length: Math.max(3, Math.min(16, cat.bars)) }).map(
                  (_, i) => (
                    <span
                      key={i}
                      className="w-1 h-full rounded-full transition-all duration-300 hover:opacity-80"
                      style={{ backgroundColor: cat.color }}
                      title={`${cat.type}: ${cat.percentage}%`}
                    />
                  )
                )}
              </div>
              <span className="text-[11px] font-semibold text-gray-700">
                {cat.percentage}%
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Categories Breakdown List */}
      <div className="grid grid-cols-2 gap-3.5 pt-2 border-t border-gray-100">
        {categories.map((cat) => (
          <div key={cat.type} className="flex items-start gap-2.5">
            <div
              className="w-1 h-9 rounded-full shrink-0 mt-0.5"
              style={{ backgroundColor: cat.color }}
              aria-hidden="true"
            />
            <div>
              <p className="text-xs font-bold text-gray-800 leading-tight">
                {cat.type}
              </p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="text-xs font-semibold text-teal-700">
                  {cat.percentage}%
                </span>
                <span className="text-[11px] text-gray-400 font-medium">
                  • {cat.count} Patients
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
