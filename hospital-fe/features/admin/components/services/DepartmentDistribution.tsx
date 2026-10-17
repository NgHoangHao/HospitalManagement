"use client";

import React from "react";
import { Building2, Filter, Layers, Check } from "lucide-react";
import { DepartmentDistributionItem } from "@/features/admin/types/service";
import { cn } from "@/lib/utils";

interface DepartmentDistributionProps {
  distribution: DepartmentDistributionItem[];
  selectedDepartmentId: string;
  onSelectDepartment: (departmentId: string) => void;
  loading?: boolean;
}

export function DepartmentDistribution({
  distribution,
  selectedDepartmentId,
  onSelectDepartment,
  loading,
}: DepartmentDistributionProps) {
  if (loading) {
    return (
      <div className="rounded-2xl border border-gray-200/80 bg-white p-4 shadow-xs">
        <div className="h-5 w-48 bg-gray-100 rounded-md animate-pulse mb-3" />
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-14 bg-gray-50 rounded-xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (distribution.length === 0) {
    return null;
  }

  return (
    <div className="rounded-2xl border border-gray-200/80 bg-white p-4.5 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3.5">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-teal-50 border border-teal-100">
            <Building2 className="h-3.5 w-3.5 text-teal-600" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider">
              Services by Department
            </h3>
            <p className="text-[11px] text-gray-500">
              Click a department to filter service records (click again to clear)
            </p>
          </div>
        </div>

        {selectedDepartmentId !== "ALL" && (
          <button
            onClick={() => onSelectDepartment("ALL")}
            className="self-start sm:self-auto text-xs font-medium text-teal-600 hover:text-teal-700 bg-teal-50 hover:bg-teal-100/70 border border-teal-200/60 px-2.5 py-1 rounded-lg transition-colors flex items-center gap-1.5"
          >
            <Filter className="h-3 w-3" />
            <span>Reset department filter</span>
          </button>
        )}
      </div>

      {/* Department Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
        {distribution.map((item) => {
          const isSelected = selectedDepartmentId === item.departmentId;
          const hasServices = item.count > 0;

          return (
            <button
              key={item.departmentId}
              type="button"
              onClick={() => onSelectDepartment(item.departmentId)}
              className={cn(
                "group relative flex flex-col justify-between p-3 rounded-xl border text-left transition-all",
                isSelected
                  ? "bg-teal-50/80 border-teal-500 ring-2 ring-teal-500/20 shadow-xs"
                  : hasServices
                  ? "bg-gray-50/60 hover:bg-white border-gray-200/80 hover:border-teal-300 hover:shadow-xs"
                  : "bg-gray-50/30 border-dashed border-gray-200 opacity-60 hover:opacity-100"
              )}
              aria-pressed={isSelected}
            >
              <div className="flex items-center justify-between gap-1 mb-1.5">
                <span
                  className={cn(
                    "text-xs font-bold truncate",
                    isSelected ? "text-teal-900" : "text-gray-800"
                  )}
                  title={item.departmentName}
                >
                  {item.departmentName}
                </span>
                {isSelected && (
                  <Check className="h-3.5 w-3.5 text-teal-600 shrink-0" />
                )}
              </div>

              <div className="flex items-baseline justify-between">
                <span
                  className={cn(
                    "text-lg font-black tracking-tight",
                    isSelected
                      ? "text-teal-700"
                      : hasServices
                      ? "text-gray-900"
                      : "text-gray-400"
                  )}
                >
                  {item.count}
                </span>
                <span className="text-[10px] text-gray-400 font-medium">
                  {item.percentage}%
                </span>
              </div>

              {/* Progress bar visual indicator */}
              <div className="mt-2 w-full h-1 bg-gray-200/70 rounded-full overflow-hidden">
                <div
                  className={cn(
                    "h-full rounded-full transition-all duration-300",
                    isSelected ? "bg-teal-600" : "bg-teal-400/70"
                  )}
                  style={{ width: `${Math.max(item.percentage, hasServices ? 5 : 0)}%` }}
                />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
