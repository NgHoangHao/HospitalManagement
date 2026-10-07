import React from "react";
import { AppointmentStatus } from "@/features/admin/types/appointment";
import { cn } from "@/lib/utils";

interface AppointmentStatusBadgeProps {
  status: AppointmentStatus;
  className?: string;
}

export function AppointmentStatusBadge({
  status,
  className,
}: AppointmentStatusBadgeProps) {
  let badgeStyles = "";

  switch (status) {
    case "Completed":
      badgeStyles =
        "bg-teal-50/80 border border-teal-600/80 text-teal-700 font-medium";
      break;
    case "Ongoing":
      badgeStyles = "bg-teal-600 border border-teal-600 text-white font-medium shadow-xs";
      break;
    case "Scheduled":
      badgeStyles =
        "bg-teal-50/80 border border-teal-600/80 text-teal-700 font-medium";
      break;
    case "Canceled":
      badgeStyles =
        "bg-rose-50 border border-rose-300 text-rose-700 font-medium";
      break;
    default:
      badgeStyles = "bg-gray-100 text-gray-700 border border-gray-200 font-medium";
  }

  return (
    <span
      className={cn(
        "inline-flex items-center justify-center px-3 py-1 text-xs rounded-lg transition-colors whitespace-nowrap",
        badgeStyles,
        className
      )}
    >
      {status}
    </span>
  );
}
