import React from "react";
import { Eye, Edit2, Trash2, Users } from "lucide-react";
import { Room } from "@/features/admin/types/room";
import { STATUS_CONFIG, ROOM_TYPE_CONFIG } from "@/features/admin/data/rooms";

interface RoomTableProps {
  rooms: Room[];
  onSelectRoom: (room: Room) => void;
  onEditRoom?: (room: Room) => void;
  onDeleteRoom?: (room: Room) => void;
}

export function RoomTable({
  rooms,
  onSelectRoom,
  onEditRoom,
  onDeleteRoom,
}: RoomTableProps) {
  return (
    <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-slate-50/60">
              {[
                "Room",
                "Type",
                "Floor",
                "Department",
                "Status",
                "Patient Slots",
                "",
              ].map((h) => (
                <th
                  key={h}
                  className="text-left px-5 py-3 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide whitespace-nowrap"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rooms.map((room) => {
              const statusConfig = STATUS_CONFIG[room.status];
              const typeConfig = ROOM_TYPE_CONFIG[room.roomType];

              return (
                <tr
                  key={room.roomId}
                  className="hover:bg-slate-50/60 transition-colors group"
                >
                  <td className="px-5 py-3.5">
                    <p className="text-sm font-bold text-foreground whitespace-nowrap">
                      {room.roomName}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      #{room.roomNumber}
                    </p>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className={`flex items-center gap-1.5 ${typeConfig.color}`}>
                      <span className="text-xs font-semibold">
                        {typeConfig.label}
                      </span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="text-xs text-foreground whitespace-nowrap">
                      {/^floor\b/i.test(room.floor) ? room.floor : `Floor ${room.floor}`}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="text-xs text-foreground">
                      {room.departmentName || "—"}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <div
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold ${statusConfig.badge}`}
                    >
                      <div className={`w-1.5 h-1.5 rounded-full ${statusConfig.dot}`} />
                      {statusConfig.label}
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-1.5">
                      <Users size={12} className="text-muted-foreground" />
                      <span className="text-xs font-bold text-foreground">
                        {room.capacity ?? 0}
                      </span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => onSelectRoom(room)}
                        className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center hover:bg-primary/20 transition-colors"
                        title="View details"
                        aria-label={`View ${room.roomName}`}
                      >
                        <Eye size={11} className="text-primary" />
                      </button>
                      {onEditRoom && (
                        <button
                          onClick={() => onEditRoom(room)}
                          className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center hover:bg-slate-200 transition-colors"
                          title="Edit room"
                          aria-label={`Edit ${room.roomName}`}
                        >
                          <Edit2 size={11} className="text-muted-foreground" />
                        </button>
                      )}
                      {onDeleteRoom && (
                        <button
                          onClick={() => onDeleteRoom(room)}
                          className="w-7 h-7 rounded-lg bg-red-50 flex items-center justify-center hover:bg-red-100 transition-colors"
                          title="Delete room"
                          aria-label={`Delete ${room.roomName}`}
                        >
                          <Trash2 size={11} className="text-red-600" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
            {rooms.length === 0 && (
              <tr>
                <td
                  colSpan={7}
                  className="px-5 py-12 text-center text-sm text-muted-foreground"
                >
                  No rooms match your filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
