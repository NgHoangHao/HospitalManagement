"use client";

import React, { useMemo, useState } from "react";
import {
  DoctorOption,
  HOSPITAL_DUTY_VIEW_ID,
  NewScheduleInput,
  ShiftOption,
} from "@/features/admin/types/calendar";
import { Room } from "@/features/admin/types/room";
import { format, parseISO } from "date-fns";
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
import { Loader2 } from "lucide-react";

interface NewScheduleDialogProps {
  rooms: Room[];
  doctors: DoctorOption[];
  shifts: ShiftOption[];
  defaultRoomId: string;
  /** Pre-selects the day the user is currently looking at. */
  defaultDate?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (input: NewScheduleInput) => Promise<boolean>;
}

function toTime(value: string): string {
  return value ? value.slice(0, 5) : "";
}

export function NewScheduleDialog({
  rooms,
  doctors,
  shifts,
  defaultRoomId,
  defaultDate,
  open,
  onOpenChange,
  onSubmit,
}: NewScheduleDialogProps) {
  const [roomId, setRoomId] = useState(
    defaultRoomId || HOSPITAL_DUTY_VIEW_ID
  );
  const [doctorId, setDoctorId] = useState("");
  const [shiftId, setShiftId] = useState("");
  const [workDate, setWorkDate] = useState(
    defaultDate ?? format(new Date(), "yyyy-MM-dd")
  );
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const isHospitalDuty = roomId === HOSPITAL_DUTY_VIEW_ID;
  const selectedRoom = rooms.find((room) => room.roomId === roomId);

  // When a room is chosen, restrict doctors to that room's department;
  // for Hospital Duty, allow any doctor in current scope.
  const eligibleDoctors = useMemo(() => {
    if (isHospitalDuty || !selectedRoom?.departmentId) return doctors;
    return doctors.filter(
      (doctor) => doctor.departmentId === selectedRoom.departmentId
    );
  }, [doctors, isHospitalDuty, selectedRoom]);

  const selectedDoctor = eligibleDoctors.find(
    (doctor) => doctor.doctorId === doctorId
  );
  const selectedShift = shifts.find((shift) => shift.shiftId === shiftId);

  const handleRoomChange = (value: string) => {
    setRoomId(value);

    if (value !== HOSPITAL_DUTY_VIEW_ID) {
      const room = rooms.find((r) => r.roomId === value);
      const doctor = doctors.find((d) => d.doctorId === doctorId);
      if (
        doctor &&
        room?.departmentId &&
        doctor.departmentId !== room.departmentId
      ) {
        setDoctorId("");
      }
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!roomId) {
      setError("Please select a room or Hospital Duty.");
      return;
    }
    if (!doctorId) {
      setError("Please select a doctor.");
      return;
    }
    if (!shiftId) {
      setError("Please select a shift.");
      return;
    }
    if (!workDate) {
      setError("Please choose a date.");
      return;
    }

    // Backend rule: no assignments on Sunday.
    if (parseISO(workDate).getDay() === 0) {
      setError("Schedules cannot be created on Sunday.");
      return;
    }

    setError("");
    setSubmitting(true);
    const success = await onSubmit({ roomId, doctorId, shiftId, workDate });
    setSubmitting(false);

    if (success) {
      setDoctorId("");
      setShiftId("");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-[480px] rounded-2xl border-gray-200 p-6">
        <DialogHeader className="pb-3 border-b border-gray-100">
          <DialogTitle className="text-lg font-bold text-gray-900">
            {isHospitalDuty
              ? "Create New Hospital Duty Schedule"
              : "Create New Room Schedule"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-2 text-xs">
          {error && (
            <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 font-semibold">
              {error}
            </div>
          )}

          {/* Room / Hospital Duty Assignment */}
          <div>
            <label className="block font-semibold text-gray-700 mb-1">
              Assignment / Room <span className="text-rose-500">*</span>
            </label>
            <Select
              value={roomId}
              onValueChange={(value) => handleRoomChange(value ?? "")}
            >
              <SelectTrigger className="w-full h-10 rounded-xl border-gray-200 text-xs font-medium">
                <SelectValue placeholder="Select room or hospital duty">
                  {(value) => {
                    if (value === HOSPITAL_DUTY_VIEW_ID) {
                      return "Hospital Duty — No Clinic Room";
                    }
                    const room = rooms.find((r) => r.roomId === value);
                    return room
                      ? `${room.roomName} — Floor ${room.floor}`
                      : "Select room or hospital duty";
                  }}
                </SelectValue>
              </SelectTrigger>
              <SelectContent className="rounded-xl border-gray-200">
                <SelectItem
                  value={HOSPITAL_DUTY_VIEW_ID}
                  className="text-xs font-semibold text-indigo-700"
                >
                  Hospital Duty — No Clinic Room
                </SelectItem>
                {rooms.map((room) => (
                  <SelectItem
                    key={room.roomId}
                    value={room.roomId}
                    className="text-xs"
                  >
                    {room.roomName} — Floor {room.floor}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Doctor */}
          <div>
            <label className="block font-semibold text-gray-700 mb-1">
              Doctor <span className="text-rose-500">*</span>
            </label>
            <Select
              value={doctorId || null}
              onValueChange={(value) => setDoctorId(value ?? "")}
            >
              <SelectTrigger className="w-full h-10 rounded-xl border-gray-200 text-xs font-medium">
                <SelectValue placeholder="Select doctor">
                  {(value) =>
                    eligibleDoctors.find((d) => d.doctorId === value)
                      ?.fullName ?? "Select doctor"
                  }
                </SelectValue>
              </SelectTrigger>
              <SelectContent className="rounded-xl border-gray-200">
                {eligibleDoctors.length === 0 && (
                  <div className="px-2.5 py-2 text-[11px] text-gray-500">
                    No doctors available for this selection.
                  </div>
                )}
                {eligibleDoctors.map((doctor) => (
                  <SelectItem
                    key={doctor.doctorId}
                    value={doctor.doctorId}
                    className="text-xs"
                  >
                    {doctor.fullName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {selectedRoom?.departmentId && (
              <p className="text-[10px] text-gray-400 mt-1">
                Showing doctors from{" "}
                {selectedDoctor?.departmentName ??
                  doctors.find(
                    (d) => d.departmentId === selectedRoom.departmentId
                  )?.departmentName ??
                  "the room's department"}
                .
              </p>
            )}
          </div>

          {/* Shift */}
          <div>
            <label className="block font-semibold text-gray-700 mb-1">
              Shift <span className="text-rose-500">*</span>
            </label>
            <Select
              value={shiftId || null}
              onValueChange={(value) => setShiftId(value ?? "")}
            >
              <SelectTrigger className="w-full h-10 rounded-xl border-gray-200 text-xs font-medium">
                <SelectValue placeholder="Select shift">
                  {(value) => {
                    const shift = shifts.find((s) => s.shiftId === value);
                    return shift
                      ? `${shift.shiftName} (${toTime(shift.startTime)}–${toTime(
                          shift.endTime
                        )})`
                      : "Select shift";
                  }}
                </SelectValue>
              </SelectTrigger>
              <SelectContent className="rounded-xl border-gray-200">
                {shifts.length === 0 && (
                  <div className="px-2.5 py-2 text-[11px] text-gray-500">
                    No active shifts available.
                  </div>
                )}
                {shifts.map((shift) => (
                  <SelectItem
                    key={shift.shiftId}
                    value={shift.shiftId}
                    className="text-xs"
                  >
                    {shift.shiftName} ({toTime(shift.startTime)}–
                    {toTime(shift.endTime)})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {selectedShift && (
              <p className="text-[10px] text-gray-400 mt-1">
                {selectedShift.durationMinutes} minutes
                {selectedShift.overnight ? " · overnight shift" : ""}
              </p>
            )}
          </div>

          {/* Date */}
          <div>
            <label className="block font-semibold text-gray-700 mb-1">
              Schedule Date <span className="text-rose-500">*</span>
            </label>
            <Input
              type="date"
              value={workDate}
              onChange={(event) => setWorkDate(event.target.value)}
              className="h-10 rounded-xl border-gray-200 text-xs focus-visible:ring-teal-500"
              disabled={submitting}
            />
            <p className="text-[10px] text-gray-400 mt-1">
              Sundays are not available.
            </p>
          </div>

          <DialogFooter className="pt-3 border-t border-gray-100 flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={submitting}
              className="h-9 px-4 rounded-xl text-xs font-semibold"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={submitting}
              className={
                isHospitalDuty
                  ? "h-9 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-sm"
                  : "h-9 px-4 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold text-xs shadow-sm"
              }
            >
              {submitting && (
                <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
              )}
              Create Schedule
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
