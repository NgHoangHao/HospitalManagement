"use client";

import React from "react";
import {
  Clock,
  MapPin,
  Stethoscope,
  Trash2,
  Edit,
  FileText,
  Calendar as CalendarIcon,
} from "lucide-react";
import { ScheduleItem, Room } from "@/features/admin/types/calendar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface ScheduleDetailDialogProps {
  schedule: ScheduleItem | null;
  room?: Room;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDelete: (id: string) => void;
}

export function ScheduleDetailDialog({
  schedule,
  room,
  open,
  onOpenChange,
  onDelete,
}: ScheduleDetailDialogProps) {
  if (!schedule) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px] rounded-2xl border-gray-200 p-6">
        <DialogHeader className="pb-3 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-teal-500" />
            <DialogTitle className="text-lg font-bold text-gray-900">
              Schedule Details
            </DialogTitle>
          </div>
        </DialogHeader>

        <div className="space-y-4 py-3 text-xs">
          {/* Doctor & Department */}
          <div className="flex items-start gap-3 p-3 rounded-xl bg-teal-50/60 border border-teal-100">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-100 text-teal-800 shrink-0">
              <Stethoscope className="h-5 w-5" />
            </div>
            <div>
              <p className="font-bold text-gray-900 text-sm">
                {schedule.doctorName}
              </p>
              <p className="font-medium text-teal-700 mt-0.5">
                {schedule.department}
              </p>
            </div>
          </div>

          {/* Time & Date */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 rounded-xl bg-gray-50 border border-gray-100">
              <div className="flex items-center gap-1.5 text-gray-400 mb-1">
                <CalendarIcon className="h-3.5 w-3.5 text-teal-600" />
                <span className="font-medium">Date</span>
              </div>
              <p className="font-bold text-gray-900">{schedule.date}</p>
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

          {/* Room Location */}
          <div className="p-3 rounded-xl bg-gray-50 border border-gray-100">
            <div className="flex items-center gap-1.5 text-gray-400 mb-1">
              <MapPin className="h-3.5 w-3.5 text-teal-600" />
              <span className="font-medium">Room Location</span>
            </div>
            <p className="font-bold text-gray-900">
              {room?.name || schedule.roomId} ({room?.location || "Cardiology Wing"})
            </p>
          </div>

          {/* Notes */}
          {schedule.notes && (
            <div className="p-3 rounded-xl bg-gray-50 border border-gray-100">
              <div className="flex items-center gap-1.5 text-gray-400 mb-1">
                <FileText className="h-3.5 w-3.5 text-teal-600" />
                <span className="font-medium">Notes</span>
              </div>
              <p className="text-gray-700 font-medium leading-relaxed">
                {schedule.notes}
              </p>
            </div>
          )}
        </div>

        <DialogFooter className="pt-3 border-t border-gray-100 flex items-center justify-between sm:justify-between">
          <Button
            variant="outline"
            className="text-xs text-rose-600 border-rose-200 hover:bg-rose-50 hover:text-rose-700 rounded-xl"
            onClick={() => onDelete(schedule.id)}
          >
            <Trash2 className="mr-1.5 h-3.5 w-3.5" />
            Delete Schedule
          </Button>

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
