import { ScheduleStatus } from "@/features/admin/types/calendar";

export interface ScheduleStatusConfigItem {
  label: string;
  /** Small status pill used in the detail dialog. */
  badge: string;
  /** Card styling in the timetable grid. */
  card: string;
  accent: string;
}

export const SCHEDULE_STATUS_CONFIG: Record<
  ScheduleStatus,
  ScheduleStatusConfigItem
> = {
  PUBLISHED: {
    label: "Published",
    badge: "bg-emerald-50 text-emerald-700 border-emerald-100",
    card: "bg-[#EFFAF8] border-teal-200/60",
    accent: "border-l-teal-500",
  },
  GENERATED: {
    label: "Generated",
    badge: "bg-blue-50 text-blue-700 border-blue-100",
    card: "bg-[#EFF6FF] border-blue-200/60",
    accent: "border-l-blue-500",
  },
  MANUAL: {
    label: "Manual",
    badge: "bg-amber-50 text-amber-700 border-amber-100",
    card: "bg-[#FFFBEB] border-amber-200/60",
    accent: "border-l-amber-500",
  },
  CANCELLED: {
    label: "Cancelled",
    badge: "bg-rose-50 text-rose-700 border-rose-100",
    card: "bg-[#FFF1F2] border-rose-200/60",
    accent: "border-l-rose-500",
  },
};
