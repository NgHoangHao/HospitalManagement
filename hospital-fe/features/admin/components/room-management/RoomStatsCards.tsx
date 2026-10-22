import React from "react";
import { DoorOpen, CheckSquare, Users, Layers } from "lucide-react";
import { RoomSummaryStats } from "@/features/admin/types/room";

interface RoomStatsCardsProps {
  summary: RoomSummaryStats;
}

export function RoomStatsCards({ summary }: RoomStatsCardsProps) {
  const {
    total,
    active,
    inactive,
    totalDoctorSlots,
    floorCount,
    activePercentage,
  } = summary;

  const stats = [
    {
      label: "Total Rooms",
      value: total,
      sub: `across ${floorCount} ${floorCount === 1 ? "floor" : "floors"}`,
      icon: <DoorOpen size={20} className="text-primary" />,
      bg: "bg-teal-50",
      extra: null,
    },
    {
      label: "Active",
      value: active,
      sub: `${activePercentage}% of all rooms`,
      icon: <CheckSquare size={20} className="text-emerald-500" />,
      bg: "bg-emerald-50",
      extra: null,
    },
    {
      label: "Inactive",
      value: inactive,
      sub: "rooms offline",
      icon: <Layers size={20} className="text-slate-500" />,
      bg: "bg-slate-100",
      extra: null,
    },
    {
      label: "Doctor Slots",
      value: totalDoctorSlots,
      sub: "doctors schedulable across rooms",
      icon: <Users size={20} className="text-blue-500" />,
      bg: "bg-blue-50",
      extra: null,
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map(({ label, value, sub, icon, bg, extra }) => (
        <div
          key={label}
          className="bg-card rounded-2xl border border-border shadow-sm p-5"
        >
          <div className="flex items-start justify-between mb-3">
            <div
              className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center`}
            >
              {icon}
            </div>
          </div>
          <p className="text-2xl font-black text-foreground">{value}</p>
          <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
          <p className="text-[11px] text-muted-foreground/60 mt-0.5">{sub}</p>
          {extra}
        </div>
      ))}
    </div>
  );
}
