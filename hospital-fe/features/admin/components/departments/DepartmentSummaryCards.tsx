"use client";

import React from "react";
import { Building2, Stethoscope, Users, MoreVertical } from "lucide-react";
import { DepartmentStat } from "@/features/admin/types/department";
import { Button } from "@/components/ui/button";

interface DepartmentSummaryCardsProps {
  stats: DepartmentStat[];
}

export function DepartmentSummaryCards({ stats }: DepartmentSummaryCardsProps) {
  const getIcon = (iconName: DepartmentStat["iconName"]) => {
    switch (iconName) {
      case "building":
        return <Building2 className="h-4 w-4 text-teal-600" aria-hidden="true" />;
      case "specialty":
        return <Stethoscope className="h-4 w-4 text-teal-600" aria-hidden="true" />;
      case "users":
        return <Users className="h-4 w-4 text-teal-600" aria-hidden="true" />;
      default:
        return <Building2 className="h-4 w-4 text-teal-600" aria-hidden="true" />;
    }
  };

  return (
    <div className="flex flex-col gap-3.5 w-full">
      {stats.map((stat) => (
        <div
          key={stat.title}
          className="flex flex-col justify-between rounded-2xl border border-gray-200/80 bg-white p-4 shadow-xs hover:shadow-sm transition-all"
        >
          {/* Card Top: Icon & 3-dot Menu */}
          <div className="flex items-center justify-between mb-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-teal-50 border border-teal-100/80">
              {getIcon(stat.iconName)}
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-gray-400 hover:text-gray-600 hover:bg-gray-100/70 rounded-lg"
              aria-label={`Options for ${stat.title}`}
            >
              <MoreVertical className="h-3.5 w-3.5" />
            </Button>
          </div>

          {/* Title & Metric */}
          <div>
            <p className="text-[11px] font-medium text-gray-500 leading-snug">
              {stat.title}
            </p>
            <p className="text-2xl font-extrabold text-gray-900 mt-0.5 tracking-tight">
              {stat.value}
            </p>
          </div>

          {/* Supporting Text */}
          <div className="mt-2 pt-2 border-t border-gray-100 text-[11px] text-gray-500 leading-snug">
            {stat.trend ? (
              <span>
                increase{" "}
                <strong className="text-teal-600 font-bold">{stat.trend}</strong>{" "}
                than last year
              </span>
            ) : (
              stat.subtext
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
