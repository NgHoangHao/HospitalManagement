"use client";

import React, { useState } from "react";
import { Room, ScheduleItem } from "@/features/admin/types/calendar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface NewScheduleDialogProps {
  rooms: Room[];
  defaultRoomId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (newSchedule: Omit<ScheduleItem, "id">) => void;
}

export function NewScheduleDialog({
  rooms,
  defaultRoomId,
  open,
  onOpenChange,
  onSubmit,
}: NewScheduleDialogProps) {
  const [roomId, setRoomId] = useState(defaultRoomId);
  const [doctorName, setDoctorName] = useState("");
  const [department, setDepartment] = useState("Cardiology");
  const [date, setDate] = useState("2035-03-17");
  const [startTime, setStartTime] = useState("08:00");
  const [endTime, setEndTime] = useState("12:00");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!doctorName.trim()) {
      setError("Doctor name is required.");
      return;
    }

    if (!date) {
      setError("Date is required.");
      return;
    }

    if (startTime >= endTime) {
      setError("End time must be later than start time.");
      return;
    }

    setError("");
    onSubmit({
      roomId,
      doctorName,
      department,
      date,
      startTime,
      endTime,
      notes,
    });

    // Reset form
    setDoctorName("");
    setNotes("");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px] rounded-2xl border-gray-200 p-6">
        <DialogHeader className="pb-3 border-b border-gray-100">
          <DialogTitle className="text-lg font-bold text-gray-900">
            Create New Room Schedule
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-2 text-xs">
          {error && (
            <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 font-semibold">
              {error}
            </div>
          )}

          {/* Room Selection */}
          <div>
            <label className="block font-semibold text-gray-700 mb-1">
              Select Room *
            </label>
            <Select value={roomId} onValueChange={setRoomId as any}>
              <SelectTrigger className="h-10 rounded-xl border-gray-200 text-xs font-medium">
                <SelectValue placeholder="Select Room" />
              </SelectTrigger>
              <SelectContent className="rounded-xl border-gray-200">
                {rooms.map((r) => (
                  <SelectItem key={r.id} value={r.id} className="text-xs">
                    {r.name} — {r.location}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Doctor Name */}
          <div>
            <label className="block font-semibold text-gray-700 mb-1">
              Doctor Name *
            </label>
            <Input
              placeholder="e.g. Dr. Amelia Hart"
              value={doctorName}
              onChange={(e) => setDoctorName(e.target.value)}
              className="h-10 rounded-xl border-gray-200 text-xs focus-visible:ring-teal-500"
            />
          </div>

          {/* Department */}
          <div>
            <label className="block font-semibold text-gray-700 mb-1">
              Department *
            </label>
            <Select value={department} onValueChange={setDepartment as any}>
              <SelectTrigger className="h-10 rounded-xl border-gray-200 text-xs font-medium">
                <SelectValue placeholder="Select Department" />
              </SelectTrigger>
              <SelectContent className="rounded-xl border-gray-200">
                <SelectItem value="Cardiology" className="text-xs">Cardiology</SelectItem>
                <SelectItem value="General Medicine" className="text-xs">General Medicine</SelectItem>
                <SelectItem value="Pediatrics" className="text-xs">Pediatrics</SelectItem>
                <SelectItem value="Orthopedics" className="text-xs">Orthopedics</SelectItem>
                <SelectItem value="Neurology" className="text-xs">Neurology</SelectItem>
                <SelectItem value="Dermatology" className="text-xs">Dermatology</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Date */}
          <div>
            <label className="block font-semibold text-gray-700 mb-1">
              Schedule Date *
            </label>
            <Input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="h-10 rounded-xl border-gray-200 text-xs focus-visible:ring-teal-500"
            />
          </div>

          {/* Start Time & End Time */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-gray-700 mb-1">
                Start Time *
              </label>
              <Select value={startTime} onValueChange={setStartTime as any}>
                <SelectTrigger className="h-10 rounded-xl border-gray-200 text-xs font-medium">
                  <SelectValue placeholder="Start Time" />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-gray-200">
                  {["07:00", "07:30", "08:00", "08:30", "09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "12:00", "13:00", "14:00", "15:00"].map((t) => (
                    <SelectItem key={t} value={t} className="text-xs">{t}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="block font-semibold text-gray-700 mb-1">
                End Time *
              </label>
              <Select value={endTime} onValueChange={setEndTime as any}>
                <SelectTrigger className="h-10 rounded-xl border-gray-200 text-xs font-medium">
                  <SelectValue placeholder="End Time" />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-gray-200">
                  {["09:00", "10:00", "11:00", "11:30", "12:00", "12:30", "13:00", "14:00", "15:00", "16:00", "17:00", "17:30", "18:00"].map((t) => (
                    <SelectItem key={t} value={t} className="text-xs">{t}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block font-semibold text-gray-700 mb-1">
              Notes (Optional)
            </label>
            <Input
              placeholder="e.g. Routine cardiology consultations"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="h-10 rounded-xl border-gray-200 text-xs focus-visible:ring-teal-500"
            />
          </div>

          <DialogFooter className="pt-3 border-t border-gray-100 flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="h-9 px-4 rounded-xl text-xs font-semibold"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="h-9 px-4 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold text-xs shadow-sm"
            >
              Create Schedule
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
