"use client";

import React from "react";
import {
  Calendar,
  CheckCircle2,
  Clock,
  XCircle,
  MoreVertical,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import { AppointmentStat } from "@/features/admin/types/appointment";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface AppointmentStatCardProps extends AppointmentStat {
  className?: string;
}

export function AppointmentStatCard({
  title,
  value,
  change,
  description,
  trend,
  iconName,
  className,
}: AppointmentStatCardProps) {
  const getIcon = () => {
    switch (iconName) {
      case "calendar":
        return <Calendar className="h-5 w-5 text-teal-600" aria-hidden="true" />;
      case "check-circle":
        return <CheckCircle2 className="h-5 w-5 text-teal-600" aria-hidden="true" />;
      case "clock":
        return <Clock className="h-5 w-5 text-amber-600" aria-hidden="true" />;
      case "x-circle":
        return <XCircle className="h-5 w-5 text-rose-600" aria-hidden="true" />;
      default:
        return <Calendar className="h-5 w-5 text-teal-600" aria-hidden="true" />;
    }
  };

  const getIconBg = () => {
    switch (iconName) {
      case "calendar":
        return "bg-teal-50 border-teal-100";
      case "check-circle":
        return "bg-teal-50 border-teal-100";
      case "clock":
        return "bg-amber-50 border-amber-100";
      case "x-circle":
        return "bg-rose-50 border-rose-100";
      default:
        return "bg-teal-50 border-teal-100";
    }
  };

  const isPositive = trend === "positive";

  return (
    <div
      className={cn(
        "relative flex flex-col justify-between rounded-2xl border border-gray-200/80 bg-white p-5 shadow-xs transition-all hover:shadow-sm",
        className
      )}
    >
      {/* Card Header: Icon & Action Button */}
      <div className="flex items-center justify-between mb-3">
        <div
          className={cn(
            "flex h-10 w-10 items-center justify-center rounded-xl border",
            getIconBg()
          )}
        >
          {getIcon()}
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-gray-400 hover:text-gray-600 hover:bg-gray-100/70 rounded-lg"
          aria-label={`Options for ${title}`}
        >
          <MoreVertical className="h-4 w-4" />
        </Button>
      </div>

      {/* Title & Main Value */}
      <div>
        <p className="text-xs font-medium text-gray-500 mb-1">{title}</p>
        <div className="flex items-baseline gap-2.5">
          <span className="text-3xl font-bold tracking-tight text-gray-900">
            {value}
          </span>
          <div
            className={cn(
              "flex items-center text-xs font-semibold px-2 py-0.5 rounded-md",
              isPositive
                ? "text-emerald-700 bg-emerald-50 border border-emerald-200/60"
                : "text-rose-700 bg-rose-50 border border-rose-200/60"
            )}
          >
            {isPositive ? (
              <ArrowUpRight className="h-3.5 w-3.5 mr-0.5" aria-hidden="true" />
            ) : (
              <ArrowDownRight className="h-3.5 w-3.5 mr-0.5" aria-hidden="true" />
            )}
            <span>{change}</span>
          </div>
        </div>
      </div>

      {/* Footer Description */}
      <div className="mt-4 pt-3 border-t border-gray-100">
        <p className="text-xs text-gray-500 font-normal truncate">{description}</p>
      </div>
    </div>
  );
}
