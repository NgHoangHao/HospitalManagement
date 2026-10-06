import React from "react";
import { X, CheckSquare, Edit2 } from "lucide-react";
import { Room, RoomStatus } from "@/features/admin/types/room";
import { STATUS_CONFIG } from "@/features/admin/data/rooms";
import { TYPE_CONFIG } from "./RoomTypeOverview";

interface RoomDetailModalProps {
  room: Room | null;
  editStatus: RoomStatus | null;
  onStatusChange: (status: RoomStatus) => void;
  onClose: () => void;
  onSave?: () => void;
}

const ALL_STATUSES: RoomStatus[] = [
  "Available",
  "Occupied",
  "Reserved",
  "Maintenance",
];

export function RoomDetailModal({
  room,
  editStatus,
  onStatusChange,
  onClose,
  onSave,
}: RoomDetailModalProps) {
  if (!room) return null;

  const currentStatus = editStatus ?? room.status;
  const tc = TYPE_CONFIG[room.type];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: "rgba(0,0,0,0.45)" }}
      onClick={onClose}
    >
      <div
        className="bg-card rounded-2xl border border-border shadow-2xl w-full max-w-lg mx-4 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between px-6 py-5 border-b border-border">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-teal-50 flex items-center justify-center">
              <span className={tc.color}>{tc.icon}</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <p className="text-lg font-black text-foreground">
                  Room #{room.number}
                </p>
                <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-lg">
                  Floor {room.floor} · Wing {room.wing}
                </span>
              </div>
              <p className={`text-xs font-semibold ${tc.color}`}>{room.type}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-muted flex items-center justify-center hover:bg-slate-200 transition-colors"
          >
            <X size={14} className="text-muted-foreground" />
          </button>
        </div>

        <div className="px-6 py-5 space-y-5">
          {/* Status selector */}
          <div>
            <p className="text-xs font-semibold text-muted-foreground mb-2">
              Status
            </p>
            <div className="flex gap-2">
              {ALL_STATUSES.map((s) => {
                const cfg = STATUS_CONFIG[s];
                const active = currentStatus === s;
                return (
                  <button
                    key={s}
                    onClick={() => onStatusChange(s)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                      active
                        ? cfg.badge + " shadow-sm"
                        : "border-border text-muted-foreground hover:bg-muted"
                    }`}
                  >
                    <div className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
                    {s}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Bed occupancy */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-semibold text-muted-foreground">
                Bed Occupancy
              </p>
              <span className="text-xs font-black text-foreground">
                {room.occupied} / {room.capacity} beds
              </span>
            </div>
            <div className="flex gap-1.5">
              {[...Array(room.capacity)].map((_, i) => (
                <div
                  key={i}
                  className={`flex-1 h-3 rounded-md ${
                    i < room.occupied ? "bg-blue-400" : "bg-slate-100"
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Patient / doctor */}
          {room.patient && (
            <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
              <p className="text-xs font-semibold text-blue-800 mb-2">
                Current Patient
              </p>
              <p className="text-sm font-bold text-foreground">
                {room.patient}
              </p>
              <p className="text-xs text-muted-foreground">
                {room.doctor} · {room.dept}
              </p>
              {room.admittedDate && (
                <p className="text-[11px] text-muted-foreground mt-1">
                  Admitted: {room.admittedDate}
                </p>
              )}
              {room.notes && (
                <p className="text-xs text-blue-700 mt-2 italic">
                  "{room.notes}"
                </p>
              )}
            </div>
          )}
          {!room.patient && room.doctor && (
            <div className="bg-amber-50 rounded-xl p-4 border border-amber-100">
              <p className="text-xs font-semibold text-amber-700 mb-1">
                Reserved For
              </p>
              <p className="text-sm font-bold text-foreground">
                {room.doctor} · {room.dept}
              </p>
              {room.nextAvailable && (
                <p className="text-[11px] text-amber-600 mt-1">
                  Next slot: {room.nextAvailable}
                </p>
              )}
              {room.notes && (
                <p className="text-xs text-amber-700 italic mt-1">
                  "{room.notes}"
                </p>
              )}
            </div>
          )}
          {room.status === "Maintenance" && (
            <div className="bg-red-50 rounded-xl p-4 border border-red-100">
              <p className="text-xs font-semibold text-red-600 mb-1">
                Maintenance Note
              </p>
              <p className="text-xs text-red-700">
                {room.notes || "Under maintenance"}
              </p>
            </div>
          )}

          {/* Equipment */}
          <div>
            <p className="text-xs font-semibold text-muted-foreground mb-2">
              Equipment
            </p>
            <div className="flex flex-wrap gap-1.5">
              {room.equipment.map((e) => (
                <span
                  key={e}
                  className="text-xs bg-muted text-foreground px-3 py-1 rounded-xl border border-border font-medium"
                >
                  {e}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 pb-5 flex gap-2">
          <button
            onClick={onSave}
            className="flex-1 py-2.5 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary/90 transition-all flex items-center justify-center gap-1.5"
          >
            <CheckSquare size={13} /> Save Changes
          </button>
          <button className="px-4 py-2.5 rounded-xl border border-border text-xs font-semibold text-foreground hover:bg-muted transition-all flex items-center gap-1.5">
            <Edit2 size={12} /> Edit
          </button>
          <button className="px-4 py-2.5 rounded-xl border border-border text-xs font-semibold text-muted-foreground hover:bg-muted transition-all">
            History
          </button>
        </div>
      </div>
    </div>
  );
}
