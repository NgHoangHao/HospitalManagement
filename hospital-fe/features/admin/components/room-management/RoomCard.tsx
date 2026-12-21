import React from "react";
import { Users, Building2 } from "lucide-react";
import { Room } from "@/features/admin/types/room";
import { STATUS_CONFIG, ROOM_TYPE_CONFIG } from "@/features/admin/data/rooms";

interface RoomCardProps {
  room: Room;
  onClick: (room: Room) => void;
}

export function RoomCard({ room, onClick }: RoomCardProps) {
  const statusConfig = STATUS_CONFIG[room.status];
  const typeConfig = ROOM_TYPE_CONFIG[room.roomType];

  return (
    <button
      onClick={() => onClick(room)}
      className="bg-card rounded-2xl border border-border shadow-sm p-4 text-left hover:shadow-md hover:border-primary/30 transition-all group flex flex-col justify-between"
    >
      <div>
        {/* Room header */}
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 mb-0.5">
              <span className="text-lg font-black text-foreground truncate">
                {room.roomName}
              </span>
            </div>
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[10px] text-muted-foreground bg-muted px-1.5 py-0.5 rounded-md">
                #{room.roomNumber}
              </span>
              <span className="text-[10px] text-muted-foreground bg-muted px-1.5 py-0.5 rounded-md">
                {/^floor\b/i.test(room.floor) ? room.floor : `Floor ${room.floor}`}
              </span>
            </div>
          </div>
          <div
            className={`flex shrink-0 items-center gap-1.5 px-2 py-1 rounded-full text-[11px] font-bold ${statusConfig.badge}`}
          >
            <div className={`w-1.5 h-1.5 rounded-full ${statusConfig.dot}`} />
            {statusConfig.label}
          </div>
        </div>

        {/* Department + type */}
        <div className="space-y-1.5 mb-3">
          <div className={`flex items-center gap-1.5 ${typeConfig.color}`}>
            <span className="text-[11px] font-semibold">
              {typeConfig.label}
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <Building2 size={12} className="shrink-0" />
            <span className="text-[11px] truncate">
              {room.departmentName || "Unassigned department"}
            </span>
          </div>
        </div>
      </div>

      {/* Patient slots */}
      <div className="flex items-center gap-1.5 mt-auto pt-3 border-t border-border/60">
        <Users size={13} className="text-muted-foreground" />
        <span className="text-[11px] font-semibold text-foreground">
          {room.capacity ?? 0}
        </span>
        <span className="text-[11px] text-muted-foreground">
          {room.capacity === 1 ? "patient slot" : "patient slots"}
        </span>
      </div>
    </button>
  );
}
