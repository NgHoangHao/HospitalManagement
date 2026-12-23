"use client";

import React, { useState } from "react";
import {
  MapPin,
  ChevronLeft,
  ChevronRight,
  Plus,
  ChevronDown,
  CalendarDays,
  Building2,
} from "lucide-react";
import {
  CalendarViewMode,
  HOSPITAL_DUTY_VIEW_ID,
} from "@/features/admin/types/calendar";
import { Room } from "@/features/admin/types/room";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { format, addDays, parseISO, isValid } from "date-fns";
import { cn } from "@/lib/utils";

interface CalendarToolbarProps {
  rooms: Room[];
  selectedRoom?: Room;
  isHospitalDutyView: boolean;
  onRoomSelect: (roomId: string) => void;
  weekTotalSlots: number;
  monSlotCount: number;
  /** Number of schedules on the currently selected day. */
  selectedDaySlots: number;
  currentWeekStart: Date;
  selectedDayDate: string;
  onNavigate: (dir: "prev" | "next" | "today") => void;
  /** Week view snaps to the week of the picked date; day view uses the exact date. */
  onSelectDate: (date: Date) => void;
  viewMode: CalendarViewMode;
  onViewModeChange: (mode: CalendarViewMode) => void;
  onNewScheduleClick: () => void;
}

export function CalendarToolbar({
  rooms,
  selectedRoom,
  isHospitalDutyView,
  onRoomSelect,
  weekTotalSlots,
  monSlotCount,
  selectedDaySlots,
  currentWeekStart,
  selectedDayDate,
  onNavigate,
  onSelectDate,
  viewMode,
  onViewModeChange,
  onNewScheduleClick,
}: CalendarToolbarProps) {
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);

  const weekEnd = addDays(currentWeekStart, 6);
  const weekRangeStr = `${format(currentWeekStart, "MMM d")} – ${format(
    weekEnd,
    "d, yyyy"
  )}`;

  const parsedSelectedDate = parseISO(selectedDayDate);
  const selectedDate = isValid(parsedSelectedDate)
    ? parsedSelectedDate
    : new Date();
  const dayStr = format(selectedDate, "EEE, MMM d, yyyy");
  const rangeLabel = viewMode === "day" ? dayStr : weekRangeStr;

  const handleModeChange = (mode: CalendarViewMode) => {
    onViewModeChange(mode);
    // Opening the picker on Week/Day click makes the date selection explicit.
    setIsCalendarOpen(true);
  };

  const handleCalendarSelect = (date: Date | undefined) => {
    if (!date) return;
    onSelectDate(date);
    setIsCalendarOpen(false);
  };

  return (
    <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-gray-200/80 shadow-xs mb-4">
      {/* Left Section: Room Dropdown, Hospital Duty Switch & Location Badge */}
      <div className="flex flex-wrap items-center gap-2.5">
        {/* Room Selector Dropdown */}
        {rooms.length > 0 && (
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  variant="outline"
                  className={cn(
                    "h-10 px-3.5 rounded-xl font-bold text-xs shadow-xs flex items-center gap-2 transition-colors",
                    !isHospitalDutyView && selectedRoom
                      ? "border-teal-300 bg-teal-50/40 text-teal-950 hover:bg-teal-50/80"
                      : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
                  )}
                >
                  <span
                    className={cn(
                      "h-2 w-2 rounded-full shrink-0",
                      !isHospitalDutyView && selectedRoom
                        ? "bg-teal-500"
                        : "bg-gray-300"
                    )}
                  />
                  <span>
                    {selectedRoom ? selectedRoom.roomName : "Select Room"}
                  </span>
                  <ChevronDown className="h-4 w-4 text-gray-400 ml-0.5" />
                </Button>
              }
            />
            <DropdownMenuContent
              align="start"
              className="w-56 rounded-xl border-gray-200"
            >
              {rooms.map((r) => {
                const active =
                  !isHospitalDutyView && r.roomId === selectedRoom?.roomId;
                return (
                  <DropdownMenuItem
                    key={r.roomId}
                    onClick={() => onRoomSelect(r.roomId)}
                    className={cn(
                      "text-xs font-medium focus:bg-teal-50 focus:text-teal-900 cursor-pointer",
                      active && "bg-teal-50 text-teal-800 font-bold"
                    )}
                  >
                    <span className="h-2 w-2 rounded-full bg-teal-500 mr-2 shrink-0" />
                    <span className="truncate">{r.roomName}</span>
                  </DropdownMenuItem>
                );
              })}
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => onRoomSelect(HOSPITAL_DUTY_VIEW_ID)}
                className={cn(
                  "text-xs font-medium focus:bg-indigo-50 focus:text-indigo-900 cursor-pointer",
                  isHospitalDutyView && "bg-indigo-50 text-indigo-800 font-bold"
                )}
              >
                <Building2 className="h-3.5 w-3.5 text-indigo-600 mr-2 shrink-0" />
                <span>Hospital Duty (No Room)</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}

        {/* 1-Click Hospital Duty Quick Switch */}
        <Button
          type="button"
          variant={isHospitalDutyView ? "default" : "outline"}
          onClick={() => {
            if (isHospitalDutyView && rooms.length > 0) {
              onRoomSelect(rooms[0].roomId);
            } else {
              onRoomSelect(HOSPITAL_DUTY_VIEW_ID);
            }
          }}
          className={cn(
            "h-10 px-3.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-all",
            isHospitalDutyView
              ? "bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs border-indigo-600"
              : "border-indigo-200 bg-indigo-50/50 text-indigo-700 hover:bg-indigo-100/70"
          )}
        >
          <Building2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Hospital Duty</span>
        </Button>

        {/* Location / Duty Scope Badge */}
        {isHospitalDutyView ? (
          <div className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-50/80 border border-indigo-100 px-3 py-2 text-xs font-semibold text-indigo-700">
            <Building2
              className="h-3.5 w-3.5 text-indigo-600"
              aria-hidden="true"
            />
            <span>General Duty · No Clinic Room</span>
          </div>
        ) : (
          selectedRoom && (
            <div className="inline-flex items-center gap-1.5 rounded-xl bg-teal-50/80 border border-teal-100 px-3 py-2 text-xs font-semibold text-teal-700">
              <MapPin
                className="h-3.5 w-3.5 text-teal-600"
                aria-hidden="true"
              />
              <span>
                Floor {selectedRoom.floor} · Room {selectedRoom.roomNumber}
              </span>
            </div>
          )
        )}
      </div>

      {/* Right Section: Stats, Date Nav, View Toggle, New Schedule CTA */}
      <div className="flex flex-wrap items-center justify-between lg:justify-end gap-3">
        {/* Slot Statistics */}
        <div className="flex items-center gap-3 text-xs font-medium text-gray-500 bg-gray-50/80 px-3 py-1.5 rounded-xl border border-gray-100">
          {viewMode === "week" ? (
            <>
              <div>
                Week total:{" "}
                <strong className="text-gray-900 font-bold">
                  {weekTotalSlots} slots
                </strong>
              </div>
              <span className="text-gray-300">•</span>
              <div>
                Mon:{" "}
                <strong className="text-gray-900 font-bold">
                  {monSlotCount} slots
                </strong>
              </div>
            </>
          ) : (
            <div>
              Day total:{" "}
              <strong className="text-gray-900 font-bold">
                {selectedDaySlots} slots
              </strong>
            </div>
          )}
        </div>

        {/* Date Range Navigator + Calendar Picker */}
        <div className="flex items-center gap-1 bg-gray-50/80 p-1 rounded-xl border border-gray-100">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onNavigate("prev")}
            className="h-8 w-8 text-gray-500 hover:text-gray-900 hover:bg-white rounded-lg"
            aria-label={viewMode === "day" ? "Previous day" : "Previous week"}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>

          <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
            <PopoverTrigger
              render={
                <Button
                  variant="ghost"
                  className="h-8 px-2 gap-1.5 rounded-lg text-gray-900 hover:bg-white"
                >
                  <CalendarDays className="h-3.5 w-3.5 text-teal-600" />
                  <span className="text-xs font-bold min-w-[120px] text-center">
                    {rangeLabel}
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 text-gray-400" />
                </Button>
              }
            />
            <PopoverContent
              align="center"
              className="w-auto p-0 rounded-2xl border-gray-200 overflow-hidden"
            >
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={handleCalendarSelect}
                weekStartsOn={1}
                modifiers={{
                  currentRange:
                    viewMode === "week"
                      ? { from: currentWeekStart, to: weekEnd }
                      : { from: selectedDate, to: selectedDate },
                }}
                modifiersClassNames={{
                  currentRange: "bg-teal-50 text-teal-900",
                }}
                className="rounded-2xl"
              />
              <p className="px-3 pb-3 text-[10px] font-medium text-gray-500">
                {viewMode === "week"
                  ? "Pick any day to open that week."
                  : "Pick a day to load its schedule."}
              </p>
            </PopoverContent>
          </Popover>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => onNavigate("next")}
            className="h-8 w-8 text-gray-500 hover:text-gray-900 hover:bg-white rounded-lg"
            aria-label={viewMode === "day" ? "Next day" : "Next week"}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>

        {/* View Toggle */}
        <div className="flex items-center p-1 bg-gray-100 rounded-xl">
          <button
            type="button"
            onClick={() => handleModeChange("week")}
            className={cn(
              "px-3 py-1.5 text-xs font-semibold rounded-lg transition-all",
              viewMode === "week"
                ? "bg-white text-teal-800 shadow-xs"
                : "text-gray-600 hover:text-gray-900"
            )}
          >
            Week
          </button>
          <button
            type="button"
            onClick={() => handleModeChange("day")}
            className={cn(
              "px-3 py-1.5 text-xs font-semibold rounded-lg transition-all",
              viewMode === "day"
                ? "bg-white text-teal-800 shadow-xs"
                : "text-gray-600 hover:text-gray-900"
            )}
          >
            Day
          </button>
        </div>

        {/* New Schedule CTA Button */}
        <Button
          type="button"
          onClick={onNewScheduleClick}
          className={cn(
            "h-10 px-4 rounded-xl text-white font-semibold text-xs shadow-sm flex items-center gap-1.5",
            isHospitalDutyView
              ? "bg-indigo-600 hover:bg-indigo-700"
              : "bg-teal-600 hover:bg-teal-700"
          )}
        >
          <Plus className="h-4 w-4" />
          <span>New Schedule</span>
        </Button>
      </div>
    </div>
  );
}
