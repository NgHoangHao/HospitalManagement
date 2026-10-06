import React from "react";
import { Eye, Edit2 } from "lucide-react";
import { Room } from "@/features/admin/types/room";
import { STATUS_CONFIG } from "@/features/admin/data/rooms";
import { TYPE_CONFIG } from "./RoomTypeOverview";

interface RoomTableProps {
  rooms: Room[];
  onSelectRoom: (room: Room) => void;
}

export function RoomTable({ rooms, onSelectRoom }: RoomTableProps) {
  return (
    <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
      <table className="w-full">
        <thead>
          <tr className="border-b border-border bg-slate-50/60">
            {[
              "Room",
              "Type",
              "Floor / Wing",
              "Status",
              "Beds",
              "Patient / Notes",
              "Equipment",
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
            const sc = STATUS_CONFIG[room.status];
            const tc = TYPE_CONFIG[room.type];
            const occPct = Math.round(
              (room.occupied / Math.max(room.capacity, 1)) * 100
            );

            return (
              <tr
                key={room.id}
                className="hover:bg-slate-50/60 transition-colors group"
              >
                <td className="px-5 py-3.5">
                  <span className="text-sm font-black text-foreground">
                    #{room.number}
                  </span>
                </td>
                <td className="px-5 py-3.5">
                  <div className={`flex items-center gap-1.5 ${tc.color}`}>
                    {tc.icon}
                    <span className="text-xs font-semibold">{room.type}</span>
                  </div>
                </td>
                <td className="px-5 py-3.5">
                  <span className="text-xs text-foreground">
                    Floor {room.floor} · Wing {room.wing}
                  </span>
                </td>
                <td className="px-5 py-3.5">
                  <div
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold ${sc.badge}`}
                  >
                    <div className={`w-1.5 h-1.5 rounded-full ${sc.dot}`} />
                    {sc.label}
                  </div>
                </td>
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-foreground">
                      {room.occupied}/{room.capacity}
                    </span>
                    <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          room.status === "Available"
                            ? "bg-emerald-400"
                            : room.status === "Occupied"
                            ? "bg-blue-400"
                            : room.status === "Reserved"
                            ? "bg-amber-400"
                            : "bg-red-400"
                        }`}
                        style={{ width: `${occPct}%` }}
                      />
                    </div>
                  </div>
                </td>
                <td className="px-5 py-3.5">
                  {room.patient ? (
                    <div>
                      <p className="text-xs font-semibold text-foreground">
                        {room.patient}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {room.doctor}
                      </p>
                    </div>
                  ) : (
                    <p className="text-[11px] text-muted-foreground italic">
                      {room.notes || "—"}
                    </p>
                  )}
                </td>
                <td className="px-5 py-3.5">
                  <div className="flex flex-wrap gap-1">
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
                </td>
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => onSelectRoom(room)}
                      className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center hover:bg-primary/20 transition-colors"
                      title="View Details"
                    >
                      <Eye size={11} className="text-primary" />
                    </button>
                    <button
                      onClick={() => onSelectRoom(room)}
                      className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center hover:bg-slate-200 transition-colors"
                      title="Edit Room"
                    >
                      <Edit2 size={11} className="text-muted-foreground" />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
          {rooms.length === 0 && (
            <tr>
              <td
                colSpan={8}
                className="px-5 py-12 text-center text-sm text-muted-foreground"
              >
                No rooms match your filters.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
