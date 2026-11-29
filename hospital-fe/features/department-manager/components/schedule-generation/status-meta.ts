import {
  AlertCircle,
  Ban,
  CheckCircle2,
  Clock,
  Loader2,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import {
  GenerationStatus,
  ViolationType,
} from "@/features/department-manager/types/schedule-generation";

export const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

export function formatPeriodLabel(year: number, month: number): string {
  const name = MONTH_NAMES[month - 1] ?? `Month ${month}`;
  return `${name} ${year}`;
}

export function formatMinutesAsHours(minutes: number): string {
  if (!Number.isFinite(minutes) || minutes <= 0) return "0h";
  const hours = minutes / 60;
  return Number.isInteger(hours) ? `${hours}h` : `${hours.toFixed(1)}h`;
}

export function computeCoveragePercent(
  assignedMinutes: number,
  targetMinutes: number
): number {
  if (!Number.isFinite(targetMinutes) || targetMinutes <= 0) return 0;
  const pct = Math.round((assignedMinutes / targetMinutes) * 100);
  return Math.max(0, Math.min(100, pct));
}

export function formatTimestamp(value: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export interface GenerationStatusMeta {
  label: string;
  description: string;
  badgeClassName: string;
  icon: LucideIcon;
  spin?: boolean;
}

export function getGenerationStatusMeta(
  status: GenerationStatus
): GenerationStatusMeta {
  switch (status) {
    case "PUBLISHED":
      return {
        label: "Published",
        description: "Live on department and doctor schedules",
        badgeClassName:
          "bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800",
        icon: CheckCircle2,
      };
    case "GENERATED":
      return {
        label: "Draft Ready",
        description: "Awaiting manager review and publish",
        badgeClassName:
          "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800",
        icon: Sparkles,
      };
    case "RUNNING":
    case "CREATED":
      return {
        label: "Generating",
        description: "Solver is computing shift assignments",
        badgeClassName:
          "bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800",
        icon: Loader2,
        spin: true,
      };
    case "VALIDATED":
      return {
        label: "Validated",
        description: "Validated and ready to publish",
        badgeClassName:
          "bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800",
        icon: Clock,
      };
    case "FAILED":
      return {
        label: "Failed",
        description: "Generation could not complete",
        badgeClassName:
          "bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800",
        icon: AlertCircle,
      };
    case "CANCELLED":
    default:
      return {
        label: "Cancelled",
        description: "Discarded and shifts removed",
        badgeClassName:
          "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
        icon: Ban,
      };
  }
}

export function formatViolationType(type: ViolationType): string {
  switch (type) {
    case "TARGET_SHORTAGE":
      return "Monthly Target Shortage";
    case "ROOM_CAPACITY_EXCEEDED":
      return "Room Capacity Exceeded";
    case "SHIFT_OVERLAP":
      return "Shift Overlap";
    case "INVALID_DOCTOR_DEPARTMENT":
      return "Department Mismatch";
    default:
      return type;
  }
}
