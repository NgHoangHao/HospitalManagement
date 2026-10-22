import {
  RoomStatus,
  RoomType,
  RoomTypeConfigItem,
  StatusConfigItem,
} from "@/features/admin/types/room";

export const ROOM_TYPES: RoomType[] = [
  "CONSULTATION",
  "TREATMENT",
  "LAB",
  "SURGERY",
  "OTHER",
];

export const ROOM_STATUSES: RoomStatus[] = ["ACTIVE", "INACTIVE"];

export const STATUS_CONFIG: Record<RoomStatus, StatusConfigItem> = {
  ACTIVE: {
    dot: "bg-emerald-400",
    badge: "bg-emerald-50 text-emerald-700 border border-emerald-100",
    label: "Active",
  },
  INACTIVE: {
    dot: "bg-slate-400",
    badge: "bg-slate-100 text-slate-600 border border-slate-200",
    label: "Inactive",
  },
};

export const ROOM_TYPE_CONFIG: Record<RoomType, RoomTypeConfigItem> = {
  CONSULTATION: {
    label: "Consultation",
    color: "text-blue-500",
    bg: "bg-blue-50",
  },
  TREATMENT: {
    label: "Treatment",
    color: "text-teal-500",
    bg: "bg-teal-50",
  },
  LAB: {
    label: "Laboratory",
    color: "text-purple-500",
    bg: "bg-purple-50",
  },
  SURGERY: {
    label: "Surgery",
    color: "text-red-500",
    bg: "bg-red-50",
  },
  OTHER: {
    label: "Other",
    color: "text-slate-500",
    bg: "bg-slate-50",
  },
};

export function getRoomTypeLabel(type: RoomType | null | undefined): string {
  if (!type) return "Unknown";
  return ROOM_TYPE_CONFIG[type]?.label ?? type;
}

export function getRoomStatusLabel(status: RoomStatus | null | undefined): string {
  if (!status) return "Unknown";
  return STATUS_CONFIG[status]?.label ?? status;
}
