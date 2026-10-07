import React from "react";
import { DoorOpen, CheckSquare, BedDouble, Wrench } from "lucide-react";
import { Room } from "@/features/admin/types/room";

interface RoomStatsCardsProps {
  rooms: Room[];
}

export function RoomStatsCards({ rooms }: RoomStatsCardsProps) {
  const totalRooms = rooms.length;
  const availableCount = rooms.filter((r) => r.status === "Available").length;
  const occupiedCount = rooms.filter((r) => r.status === "Occupied").length;
  const maintenanceCount = rooms.filter((r) => r.status === "Maintenance").length;
  const totalBeds = rooms.reduce((s, r) => s + r.capacity, 0);
  const occupiedBeds = rooms.reduce((s, r) => s + r.occupied, 0);
  const occupancyRate = totalBeds > 0 ? Math.round((occupiedBeds / totalBeds) * 100) : 0;
  const availPct = totalRooms > 0 ? Math.round((availableCount / totalRooms) * 100) : 0;

  const stats = [
    {
      label: "Total Rooms",
      value: totalRooms,
      sub: "across 4 floors",
      icon: <DoorOpen size={20} className="text-primary" />,
      bg: "bg-teal-50",
      extra: (
        <div className="flex gap-1 mt-2">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="flex-1 h-1.5 rounded-full bg-primary/30" />
          ))}
        </div>
      ),
    },
    {
      label: "Available",
      value: availableCount,
      sub: `${availPct}% of all rooms`,
      icon: <CheckSquare size={20} className="text-emerald-500" />,
      bg: "bg-emerald-50",
      extra: null,
    },
    {
      label: "Occupied",
      value: occupiedCount,
      sub: `${occupancyRate}% bed occupancy`,
      icon: <BedDouble size={20} className="text-blue-500" />,
      bg: "bg-blue-50",
      extra: (
        <div className="mt-2 w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-blue-400 rounded-full"
            style={{ width: `${occupancyRate}%` }}
          />
        </div>
      ),
    },
    {
      label: "Maintenance",
      value: maintenanceCount,
      sub: "rooms offline",
      icon: <Wrench size={20} className="text-red-500" />,
      bg: "bg-red-50",
      extra: null,
    },
  ];

  return (
    <div className="grid grid-cols-4 gap-4">
      {stats.map(({ label, value, sub, icon, bg, extra }) => (
        <div key={label} className="bg-card rounded-2xl border border-border shadow-sm p-5">
          <div className="flex items-start justify-between mb-3">
            <div className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center`}>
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
