"use client";

import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Building2, DoorOpen, Edit2, Layers, Trash2, Users } from "lucide-react";
import { Room } from "@/features/admin/types/room";
import { ROOM_TYPE_CONFIG, STATUS_CONFIG } from "@/features/admin/data/rooms";

interface RoomDetailModalProps {
  room: Room | null;
  onClose: () => void;
  onEdit: (room: Room) => void;
  onDelete: (room: Room) => void;
}

export function RoomDetailModal({
  room,
  onClose,
  onEdit,
  onDelete,
}: RoomDetailModalProps) {
  if (!room) return null;

  const statusConfig = STATUS_CONFIG[room.status];
  const typeConfig = ROOM_TYPE_CONFIG[room.roomType];

  const details = [
    { label: "Room Type", value: typeConfig.label, icon: Layers },
    { label: "Floor", value: room.floor, icon: DoorOpen },
    {
      label: "Department",
      value: room.departmentName || "Unassigned",
      icon: Building2,
    },
    {
      label: "Doctor Slots",
      value: `${room.capacity ?? 0} ${
        room.capacity === 1 ? "doctor" : "doctors"
      } per schedule`,
      icon: Users,
    },
  ];

  return (
    <Dialog open={!!room} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-lg rounded-3xl p-0 overflow-hidden border-0 shadow-2xl">
        <div className="h-2 w-full bg-gradient-to-r from-primary/60 via-secondary-foreground/80 to-secondary-foreground" />

        <div className="px-6 pt-5 pb-6">
          <DialogHeader className="mb-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${typeConfig.bg}`}>
                  <DoorOpen className={`h-5 w-5 ${typeConfig.color}`} />
                </div>
                <div className="min-w-0">
                  <DialogTitle className="text-base font-extrabold text-gray-900 tracking-tight truncate">
                    {room.roomName}
                  </DialogTitle>
                  <DialogDescription className="text-xs text-gray-500">
                    Room #{room.roomNumber}
                  </DialogDescription>
                </div>
              </div>
              <div
                className={`flex shrink-0 items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold ${statusConfig.badge}`}
              >
                <div className={`w-1.5 h-1.5 rounded-full ${statusConfig.dot}`} />
                {statusConfig.label}
              </div>
            </div>
          </DialogHeader>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {details.map(({ label, value, icon: Icon }) => (
              <div
                key={label}
                className="flex items-start gap-2.5 rounded-2xl border border-gray-100 bg-gray-50/80 p-3"
              >
                <Icon className="h-3.5 w-3.5 text-gray-400 mt-0.5 shrink-0" />
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-wide font-semibold text-gray-400">
                    {label}
                  </p>
                  <p className="text-xs font-bold text-gray-900 truncate">{value}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-col-reverse gap-2 pt-5 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => onDelete(room)}
              className="h-10 rounded-xl text-xs font-semibold text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700"
            >
              <Trash2 className="mr-1.5 h-3.5 w-3.5" />
              Delete Room
            </Button>
            <Button
              type="button"
              onClick={() => onEdit(room)}
              className="h-10 rounded-xl text-xs font-bold"
            >
              <Edit2 className="mr-1.5 h-3.5 w-3.5" />
              Edit Room
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
