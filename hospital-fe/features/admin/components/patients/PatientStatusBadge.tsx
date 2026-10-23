"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { PatientStatus, MedicationStatus, AppointmentStatus } from "@/features/admin/types/patient";

interface PatientStatusBadgeProps {
  status: PatientStatus | MedicationStatus | AppointmentStatus | string;
  className?: string;
}

export function PatientStatusBadge({ status, className }: PatientStatusBadgeProps) {
  let badgeStyle = "bg-muted text-muted-foreground";

  switch (status) {
    case "Discharged":
    case "Completed":
    case "ACTIVE":
    case "Active":
      badgeStyle = "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400";
      break;
    case "In Treatment":
    case "Scheduled":
      badgeStyle = "bg-teal-50 text-teal-700 dark:bg-teal-950/40 dark:text-teal-400";
      break;
    case "Admitted":
      badgeStyle = "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300 font-semibold";
      break;
    case "Discontinued":
    case "Cancelled":
    case "DELETED":
      badgeStyle = "bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400";
      break;
    case "INACTIVE":
      badgeStyle = "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400";
      break;
    case "FORGOT_PASS":
      badgeStyle = "bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400";
      break;
    default:
      badgeStyle = "bg-secondary text-secondary-foreground";
      break;
  }

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors",
        badgeStyle,
        className
      )}
    >
      {status}
    </span>
  );
}
