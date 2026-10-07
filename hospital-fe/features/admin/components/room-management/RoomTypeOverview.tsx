import React from "react";
import {
  BedDouble,
  Activity,
  Stethoscope,
  HeartPulse,
  ClipboardList,
  Zap,
} from "lucide-react";
import { Room, RoomType, TypeFilterOption } from "@/features/admin/types/room";

interface RoomTypeOverviewProps {
  rooms: Room[];
  typeFilter: TypeFilterOption;
  onSelectType: (type: TypeFilterOption) => void;
}

export const TYPE_CONFIG: Record<
  RoomType,
  { icon: React.ReactNode; color: string }
> = {
  "General Ward": {
    icon: <BedDouble size={14} />,
    color: "text-slate-600",
  },
  ICU: {
    icon: <Activity size={14} />,
    color: "text-red-500",
  },
  "Operating Theatre": {
    icon: <Stethoscope size={14} />,
    color: "text-purple-500",
  },
  Recovery: {
    icon: <HeartPulse size={14} />,
    color: "text-teal-500",
  },
  Consultation: {
    icon: <ClipboardList size={14} />,
    color: "text-blue-500",
  },
  Emergency: {
    icon: <Zap size={14} />,
    color: "text-orange-500",
  },
};

const ALL_ROOM_TYPES: RoomType[] = [
  "General Ward",
  "ICU",
  "Operating Theatre",
  "Recovery",
  "Consultation",
  "Emergency",
];

export function RoomTypeOverview({
  rooms,
  typeFilter,
  onSelectType,
}: RoomTypeOverviewProps) {
  const typeBreakdown = ALL_ROOM_TYPES.map((t) => ({
    type: t,
    total: rooms.filter((r) => r.type === t).length,
    avail: rooms.filter((r) => r.type === t && r.status === "Available").length,
  }));

  return (
    <div className="bg-card rounded-2xl border border-border shadow-sm p-5">
      <h3 className="text-sm font-bold text-foreground mb-4">
        Room Types Overview
      </h3>
      <div className="grid grid-cols-6 gap-3">
        {typeBreakdown.map(({ type, total, avail }) => {
          const cfg = TYPE_CONFIG[type];
          const occRate = Math.round(
            ((total - avail) / Math.max(total, 1)) * 100
          );
          const isSelected = typeFilter === type;

          return (
            <button
              key={type}
              onClick={() => onSelectType(isSelected ? "All" : type)}
              className={`rounded-xl border p-3 text-left transition-all hover:shadow-md ${
                isSelected
                  ? "border-primary bg-teal-50/50 shadow-sm"
                  : "border-border hover:border-primary/30"
              }`}
            >
              <div className={`mb-2 ${cfg.color}`}>{cfg.icon}</div>
              <p className="text-xs font-bold text-foreground leading-tight">
                {type}
              </p>
              <p className="text-[11px] text-muted-foreground mt-1">
                {avail}/{total} free
              </p>
              <div className="w-full h-1 bg-slate-100 rounded-full overflow-hidden mt-2">
                <div
                  className="h-full bg-primary rounded-full transition-all"
                  style={{ width: `${occRate}%` }}
                />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
