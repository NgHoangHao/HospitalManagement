import React from "react";
import {
  Stethoscope,
  HeartPulse,
  FlaskConical,
  Scissors,
  Box,
} from "lucide-react";
import {
  RoomType,
  RoomTypeBreakdownItem,
  RoomTypeFilter,
} from "@/features/admin/types/room";
import { ROOM_TYPE_CONFIG } from "@/features/admin/data/rooms";

interface RoomTypeOverviewProps {
  breakdown: RoomTypeBreakdownItem[];
  typeFilter: RoomTypeFilter;
  onSelectType: (type: RoomTypeFilter) => void;
}

const TYPE_ICONS: Record<RoomType, React.ReactNode> = {
  CONSULTATION: <Stethoscope size={14} />,
  TREATMENT: <HeartPulse size={14} />,
  LAB: <FlaskConical size={14} />,
  SURGERY: <Scissors size={14} />,
  OTHER: <Box size={14} />,
};

export function RoomTypeOverview({
  breakdown,
  typeFilter,
  onSelectType,
}: RoomTypeOverviewProps) {
  return (
    <div className="bg-card rounded-2xl border border-border shadow-sm p-5">
      <h3 className="text-sm font-bold text-foreground mb-4">
        Room Types Overview
      </h3>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {breakdown.map(({ type, total, active }) => {
          const cfg = ROOM_TYPE_CONFIG[type];
          const activeRate = Math.round((active / Math.max(total, 1)) * 100);
          const isSelected = typeFilter === type;

          return (
            <button
              key={type}
              onClick={() => onSelectType(isSelected ? "ALL" : type)}
              className={`rounded-xl border p-3 text-left transition-all hover:shadow-md ${
                isSelected
                  ? "border-primary bg-teal-50/50 shadow-sm"
                  : "border-border hover:border-primary/30"
              }`}
            >
              <div className={`mb-2 ${cfg.color}`}>{TYPE_ICONS[type]}</div>
              <p className="text-xs font-bold text-foreground leading-tight">
                {cfg.label}
              </p>
              <p className="text-[11px] text-muted-foreground mt-1">
                {active}/{total} active
              </p>
              <div className="w-full h-1 bg-slate-100 rounded-full overflow-hidden mt-2">
                <div
                  className="h-full bg-primary rounded-full transition-all"
                  style={{ width: `${activeRate}%` }}
                />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
