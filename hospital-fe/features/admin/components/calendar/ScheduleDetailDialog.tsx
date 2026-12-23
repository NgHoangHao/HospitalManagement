"use client";

import React, { useState } from "react";
import {
  Clock,
  MapPin,
  Users,
  Trash2,
  Calendar as CalendarIcon,
  Loader2,
  Building2,
  Search,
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
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface ScheduleDetailDialogProps {
  schedule: ScheduleItem | null;
  room?: Room;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Cancels one doctor's assignment inside the schedule. */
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
  const [searchState, setSearchState] = useState<{
    scheduleId: string;
    query: string;
  }>({ scheduleId: "", query: "" });

  if (!schedule) return null;

  const searchQuery =
    searchState.scheduleId === schedule.id ? searchState.query : "";

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredDoctors = normalizedQuery
    ? schedule.doctors.filter((doctor) =>
        doctor.doctorName.toLowerCase().includes(normalizedQuery)
      )
    : schedule.doctors;

  const statusConfig = SCHEDULE_STATUS_CONFIG[schedule.status];
  const isHospitalDuty = schedule.type === "HOSPITAL_DUTY";
  const dateLabel = (() => {
    try {
      return format(parseISO(schedule.date), "EEE, MMM d, yyyy");
    } catch {
      return schedule.date;
    }
  })();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[85vh] flex-col gap-0 overflow-hidden sm:max-w-[500px] rounded-2xl border-gray-200 p-6">
        {/* Sticky Header */}
        <DialogHeader className="shrink-0 pb-3 pr-6 border-b border-gray-100">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span
                className={cn(
                  "h-3 w-3 rounded-full shrink-0",
                  isHospitalDuty ? "bg-indigo-500" : "bg-teal-500"
                )}
              />
              <DialogTitle className="text-lg font-bold text-gray-900">
                {isHospitalDuty
                  ? "Hospital Duty Details"
                  : "Room Schedule Details"}
              </DialogTitle>
            </div>
            <div className="flex items-center gap-1.5">
              {isHospitalDuty && (
                <span className="text-[10px] font-bold uppercase tracking-wide px-2 py-1 rounded-full border bg-indigo-50 text-indigo-700 border-indigo-200">
                  Hospital Duty
                </span>
              )}
              <span
                className={cn(
                  "text-[10px] font-bold uppercase tracking-wide px-2 py-1 rounded-full border",
                  statusConfig.badge
                )}
              >
                {statusConfig.label}
              </span>
            </div>
          </div>
        </DialogHeader>

        {/* Scrollable Body */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain space-y-4 py-4 pr-1 text-xs">
          {/* Date & Time */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 rounded-xl bg-gray-50 border border-gray-100">
              <div className="flex items-center gap-1.5 text-gray-400 mb-1">
                <CalendarIcon
                  className={cn(
                    "h-3.5 w-3.5",
                    isHospitalDuty ? "text-indigo-600" : "text-teal-600"
                  )}
                />
                <span className="font-medium">Date</span>
              </div>
              <p className="font-bold text-gray-900">{dateLabel}</p>
            </div>

            <div className="p-3 rounded-xl bg-gray-50 border border-gray-100">
              <div className="flex items-center gap-1.5 text-gray-400 mb-1">
                <Clock
                  className={cn(
                    "h-3.5 w-3.5",
                    isHospitalDuty ? "text-indigo-600" : "text-teal-600"
                  )}
                />
                <span className="font-medium">Time</span>
              </div>
              <p className="font-bold text-gray-900">
                {schedule.startTime} – {schedule.endTime}
              </p>
            </div>
          </div>

          {/* Shift & Room / Assignment Scope */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 rounded-xl bg-gray-50 border border-gray-100">
              <div className="flex items-center gap-1.5 text-gray-400 mb-1">
                <Clock
                  className={cn(
                    "h-3.5 w-3.5",
                    isHospitalDuty ? "text-indigo-600" : "text-teal-600"
                  )}
                />
                <span className="font-medium">Shift</span>
              </div>
              <p className="font-bold text-gray-900">{schedule.shiftName}</p>
              <p className="text-[10px] text-gray-500 mt-0.5">
                {schedule.department}
              </p>
            </div>

            <div className="p-3 rounded-xl bg-gray-50 border border-gray-100">
              <div className="flex items-center gap-1.5 text-gray-400 mb-1">
                {isHospitalDuty ? (
                  <Building2 className="h-3.5 w-3.5 text-indigo-600" />
                ) : (
                  <MapPin className="h-3.5 w-3.5 text-teal-600" />
                )}
                <span className="font-medium">
                  {isHospitalDuty ? "Assignment" : "Room"}
                </span>
              </div>
              {isHospitalDuty ? (
                <>
                  <p className="font-bold text-indigo-900">Hospital Duty</p>
                  <p className="text-[10px] text-gray-500 mt-0.5">
                    General duty · No clinic room
                  </p>
                </>
              ) : (
                <>
                  <p className="font-bold text-gray-900">
                    {room?.roomName ?? schedule.roomName ?? "Unassigned"}
                  </p>
                  {room && (
                    <p className="text-[10px] text-gray-500 mt-0.5">
                      Floor {room.floor} · Room {room.roomNumber}
                    </p>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Doctors working together in this schedule */}
          <div className="rounded-xl border border-gray-100 bg-gray-50 overflow-hidden flex flex-col">
            <div className="flex items-center justify-between gap-2 px-3 py-2.5 border-b border-gray-100 bg-white/80 shrink-0">
              <div className="flex items-center gap-1.5 text-gray-600">
                <Users
                  className={cn(
                    "h-3.5 w-3.5",
                    isHospitalDuty ? "text-indigo-600" : "text-teal-600"
                  )}
                />
                <span className="font-semibold">
                  {isHospitalDuty
                    ? "Doctors on hospital duty"
                    : "Doctors in this room"}
                </span>
              </div>
              <span
                className={cn(
                  "text-[10px] font-bold px-2 py-0.5 rounded-full border",
                  isHospitalDuty
                    ? "text-indigo-700 bg-indigo-50 border-indigo-100"
                    : "text-teal-700 bg-teal-50 border-teal-100"
                )}
              >
                {schedule.doctors.length}{" "}
                {schedule.doctors.length === 1 ? "doctor" : "doctors"}
              </span>
            </div>

            {/* Quick search bar when there are many doctors */}
            {schedule.doctors.length > 5 && (
              <div className="px-3 py-2 border-b border-gray-100 bg-white/50 shrink-0">
                <div className="relative">
                  <Search
                    className="h-3.5 w-3.5 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <Input
                    type="text"
                    value={searchQuery}
                    onChange={(e) =>
                      setSearchState({
                        scheduleId: schedule.id,
                        query: e.target.value,
                      })
                    }
                    placeholder="Filter doctors by name…"
                    className="h-8 pl-8 rounded-lg border-gray-200 bg-white text-xs"
                  />
                </div>
              </div>
            )}

            {schedule.doctors.length === 0 ? (
              <p className="px-3 py-4 text-[11px] text-gray-500 font-medium">
                No doctors are assigned to this schedule.
              </p>
            ) : filteredDoctors.length === 0 ? (
              <p className="px-3 py-4 text-[11px] text-gray-500 font-medium text-center">
                No doctors match &ldquo;{searchQuery}&rdquo;.
              </p>
            ) : (
              <ul className="max-h-60 overflow-y-auto overscroll-contain divide-y divide-gray-100">
                {filteredDoctors.map((doctor) => (
                  <li
                    key={doctor.scheduleAssignmentId}
                    className="flex items-center justify-between gap-2 px-3 py-2.5 hover:bg-white/60 transition-colors"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <div
                        className={cn(
                          "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-bold",
                          isHospitalDuty
                            ? "bg-indigo-100 text-indigo-800"
                            : "bg-teal-100 text-teal-800"
                        )}
                      >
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
                      onClick={() => onDelete(doctor.scheduleAssignmentId)}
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

        {/* Sticky Footer */}
        <div className="shrink-0 pt-3 border-t border-gray-100 flex items-center justify-end">
          <Button
            variant="outline"
            className="text-xs font-semibold text-gray-700 rounded-xl"
            onClick={() => onOpenChange(false)}
          >
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
