import React from "react";
import { Room } from "@/features/admin/types/room";
import { STATUS_CONFIG } from "@/features/admin/data/rooms";
import { TYPE_CONFIG } from "./RoomTypeOverview";

interface RoomCardProps {
  room: Room;
  onClick: (room: Room) => void;
}

export function RoomCard({ room, onClick }: RoomCardProps) {
  const sc = STATUS_CONFIG[room.status];
  const tc = TYPE_CONFIG[room.type];
  const occPct = Math.round(
    (room.occupied / Math.max(room.capacity, 1)) * 100
  );

  return (
    <button
      onClick={() => onClick(room)}
      className="bg-card rounded-2xl border border-border shadow-sm p-4 text-left hover:shadow-md hover:border-primary/30 transition-all group flex flex-col justify-between"
    >
      <div>
        {/* Room header */}
        <div className="flex items-start justify-between mb-3">
          <div>
            <div className="flex items-center gap-1.5 mb-0.5">
              <span className="text-lg font-black text-foreground">
                #{room.number}
              </span>
              <span className="text-[10px] text-muted-foreground bg-muted px-1.5 py-0.5 rounded-md">
                F{room.floor}-{room.wing}
              </span>
            </div>
            <div className={`flex items-center gap-1 ${tc.color}`}>
              {tc.icon}
              <span className="text-[11px] font-semibold">{room.type}</span>
            </div>
          </div>
          <div
            className={`flex items-center gap-1.5 px-2 py-1 rounded-full text-[11px] font-bold ${sc.badge}`}
          >
            <div className={`w-1.5 h-1.5 rounded-full ${sc.dot}`} />
            {sc.label}
          </div>
        </div>

        {/* Occupancy bar */}
        <div className="mb-3">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] text-muted-foreground">Beds</span>
            <span className="text-[11px] font-bold text-foreground">
              {room.occupied}/{room.capacity}
            </span>
          </div>
          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                room.status === "Occupied"
                  ? "bg-blue-400"
                  : room.status === "Available"
                  ? "bg-emerald-400"
                  : room.status === "Reserved"
                  ? "bg-amber-400"
                  : "bg-red-400"
              }`}
              style={{ width: `${occPct}%` }}
            />
          </div>
        </div>

        {/* Patient / doctor info */}
        {room.patient && (
          <div className="bg-slate-50 rounded-xl p-2.5 mb-2">
            <p className="text-xs font-bold text-foreground truncate">
              {room.patient}
            </p>
            <p className="text-[11px] text-muted-foreground truncate">
              {room.doctor}
            </p>
            {room.admittedDate && (
              <p className="text-[10px] text-muted-foreground/70 mt-0.5">
                Admitted: {room.admittedDate}
              </p>
            )}
          </div>
        )}
        {!room.patient && room.doctor && (
          <div className="bg-amber-50 rounded-xl p-2.5 mb-2">
            <p className="text-[11px] text-amber-700 font-semibold truncate">
              {room.doctor}
            </p>
            {room.nextAvailable && (
              <p className="text-[10px] text-amber-600/80">{room.notes}</p>
            )}
          </div>
        )}
        {room.notes && !room.patient && !room.doctor && (
          <p className="text-[11px] text-muted-foreground italic mb-2 truncate">
            {room.notes}
          </p>
        )}
      </div>

      {/* Equipment chips */}
      <div className="flex flex-wrap gap-1 mt-auto">
        {room.equipment.slice(0, 2).map((e) => (
          <span
            key={e}
            className="text-[10px] bg-muted text-muted-foreground px-1.5 py-0.5 rounded-md"
          >
            {e}
          </span>
        ))}
        {room.equipment.length > 2 && (
          <span className="text-[10px] bg-muted text-muted-foreground px-1.5 py-0.5 rounded-md">
            +{room.equipment.length - 2}
          </span>
        )}
      </div>
    </button>
  );
}
