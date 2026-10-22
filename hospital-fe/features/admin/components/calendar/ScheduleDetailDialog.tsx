"use client";

import React from "react";
import {
  Clock,
  MapPin,
  Users,
  Trash2,
  Calendar as CalendarIcon,
  Loader2,
} from "lucide-react";
import { format, parseISO } from "date-fns";
import { ScheduleItem } from "@/features/admin/types/calendar";
import { Room } from "@/features/admin/types/room";
import { SCHEDULE_STATUS_CONFIG } from "@/features/admin/data/calendar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ScheduleDetailDialogProps {
  schedule: ScheduleItem | null;
  room?: Room;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Cancels one doctor's assignment inside the room schedule. */
  onDelete: (scheduleAssignmentId: string) => void;
  cancellingId?: string | null;
}

export function ScheduleDetailDialog({
  schedule,
  room,
  open,
  onOpenChange,
  onDelete,
  cancellingId = null,
}: ScheduleDetailDialogProps) {
  if (!schedule) return null;

  const statusConfig = SCHEDULE_STATUS_CONFIG[schedule.status];
  const dateLabel = (() => {
    try {
      return format(parseISO(schedule.date), "EEE, MMM d, yyyy");
    } catch {
      return schedule.date;
    }
  })();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px] rounded-2xl border-gray-200 p-6">
        <DialogHeader className="pb-3 border-b border-gray-100">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-teal-500" />
              <DialogTitle className="text-lg font-bold text-gray-900">
                Room Schedule Details
              </DialogTitle>
            </div>
            <span
              className={cn(
                "text-[10px] font-bold uppercase tracking-wide px-2 py-1 rounded-full border",
                statusConfig.badge
              )}
            >
              {statusConfig.label}
            </span>
          </div>
        </DialogHeader>

        <div className="space-y-4 py-3 text-xs">
          {/* Date & Time */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 rounded-xl bg-gray-50 border border-gray-100">
              <div className="flex items-center gap-1.5 text-gray-400 mb-1">
                <CalendarIcon className="h-3.5 w-3.5 text-teal-600" />
                <span className="font-medium">Date</span>
              </div>
              <p className="font-bold text-gray-900">{dateLabel}</p>
            </div>

            <div className="p-3 rounded-xl bg-gray-50 border border-gray-100">
              <div className="flex items-center gap-1.5 text-gray-400 mb-1">
                <Clock className="h-3.5 w-3.5 text-teal-600" />
                <span className="font-medium">Time</span>
              </div>
              <p className="font-bold text-gray-900">
                {schedule.startTime} – {schedule.endTime}
              </p>
            </div>
          </div>

          {/* Shift & Room */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 rounded-xl bg-gray-50 border border-gray-100">
              <div className="flex items-center gap-1.5 text-gray-400 mb-1">
                <Clock className="h-3.5 w-3.5 text-teal-600" />
                <span className="font-medium">Shift</span>
              </div>
              <p className="font-bold text-gray-900">{schedule.shiftName}</p>
            </div>

            <div className="p-3 rounded-xl bg-gray-50 border border-gray-100">
              <div className="flex items-center gap-1.5 text-gray-400 mb-1">
                <MapPin className="h-3.5 w-3.5 text-teal-600" />
                <span className="font-medium">Room</span>
              </div>
              <p className="font-bold text-gray-900">
                {room?.roomName ?? schedule.roomName ?? "Unassigned"}
              </p>
              {room && (
                <p className="text-[10px] text-gray-500 mt-0.5">
                  Floor {room.floor} · Room {room.roomNumber}
                </p>
              )}
            </div>
          </div>

          {/* Doctors working together in this room */}
          <div className="rounded-xl border border-gray-100 bg-gray-50 overflow-hidden">
            <div className="flex items-center justify-between gap-2 px-3 py-2 border-b border-gray-100 bg-white/60">
              <div className="flex items-center gap-1.5 text-gray-500">
                <Users className="h-3.5 w-3.5 text-teal-600" />
                <span className="font-semibold">Doctors in this room</span>
              </div>
              <span className="text-[10px] font-bold text-teal-700 bg-teal-50 border border-teal-100 px-2 py-0.5 rounded-full">
                {schedule.doctors.length}{" "}
                {schedule.doctors.length === 1 ? "doctor" : "doctors"}
              </span>
            </div>

            {schedule.doctors.length === 0 ? (
              <p className="px-3 py-4 text-[11px] text-gray-500 font-medium">
                No doctors are assigned to this room schedule.
              </p>
            ) : (
              <ul className="divide-y divide-gray-100">
                {schedule.doctors.map((doctor) => (
                  <li
                    key={doctor.scheduleAssignmentId}
                    className="flex items-center justify-between gap-2 px-3 py-2.5"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-teal-100 text-[10px] font-bold text-teal-800">
                        {doctor.doctorName
                          .split(" ")
                          .filter(Boolean)
                          .slice(0, 2)
                          .map((part) => part[0])
                          .join("")
                          .toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-gray-900 truncate">
                          {doctor.doctorName}
                        </p>
                        <p className="text-[10px] text-gray-500">
                          {Math.round(doctor.workingMinutes / 60)}h working time
                          {doctor.overtime ? " · Overtime" : ""}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        onDelete(doctor.scheduleAssignmentId)
                      }
                      disabled={cancellingId !== null}
                      className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 disabled:opacity-50 transition-colors"
                      aria-label={`Remove ${doctor.doctorName} from schedule`}
                      title="Remove doctor from schedule"
                    >
                      {cancellingId === doctor.scheduleAssignmentId ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <DialogFooter className="pt-3 border-t border-gray-100 flex items-center justify-end">
          <Button
            variant="outline"
            className="text-xs font-semibold text-gray-700 rounded-xl"
            onClick={() => onOpenChange(false)}
          >
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
