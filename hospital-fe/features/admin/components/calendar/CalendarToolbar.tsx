"use client";

import React from "react";
import {
  MapPin,
  ChevronLeft,
  ChevronRight,
  Plus,
  ChevronDown,
} from "lucide-react";
import { Room, CalendarViewMode } from "@/features/admin/types/calendar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { format, addDays } from "date-fns";
import { cn } from "@/lib/utils";

interface CalendarToolbarProps {
  rooms: Room[];
  selectedRoom: Room;
  onRoomSelect: (roomId: string) => void;
  weekTotalSlots: number;
  monSlotCount: number;
  currentWeekStart: Date;
  onNavigateWeek: (dir: "prev" | "next" | "today") => void;
  viewMode: CalendarViewMode;
  onViewModeChange: (mode: CalendarViewMode) => void;
  onNewScheduleClick: () => void;
}

export function CalendarToolbar({
  rooms,
  selectedRoom,
  onRoomSelect,
  weekTotalSlots,
  monSlotCount,
  currentWeekStart,
  onNavigateWeek,
  viewMode,
  onViewModeChange,
  onNewScheduleClick,
}: CalendarToolbarProps) {
  const weekEnd = addDays(currentWeekStart, 6);
  const dateRangeStr = `${format(currentWeekStart, "MMM d")} – ${format(
    weekEnd,
    "d, yyyy"
  )}`;

  return (
    <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-gray-200/80 shadow-xs mb-4">
      {/* Left Section: Room Dropdown & Location Badge */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Room Selector Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button
            variant="outline"
            className="h-10 px-3.5 rounded-xl border-gray-200 bg-white font-bold text-xs text-gray-900 shadow-xs hover:bg-gray-50 flex items-center gap-2"
          >
            <span className="h-2 w-2 rounded-full bg-teal-500 shrink-0" />
            <span>{selectedRoom.name}</span>
            <ChevronDown className="h-4 w-4 text-gray-400 ml-1" />
          </Button>}>

          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-48 rounded-xl border-gray-200">
            {rooms.map((r) => (
              <DropdownMenuItem
                key={r.id}
                onClick={() => onRoomSelect(r.id)}
                className={cn(
                  "text-xs font-medium focus:bg-teal-50 focus:text-teal-900 cursor-pointer",
                  r.id === selectedRoom.id && "bg-teal-50 text-teal-800 font-bold"
                )}
              >
                <span className="h-2 w-2 rounded-full bg-teal-500 mr-2" />
                {r.name}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Location Badge */}
        <div className="inline-flex items-center gap-1.5 rounded-xl bg-teal-50/80 border border-teal-100 px-3 py-2 text-xs font-semibold text-teal-700">
          <MapPin className="h-3.5 w-3.5 text-teal-600" aria-hidden="true" />
          <span>{selectedRoom.location}</span>
        </div>
      </div>

      {/* Right Section: Stats, Date Nav, View Toggle, New Schedule CTA */}
      <div className="flex flex-wrap items-center justify-between lg:justify-end gap-3">
        {/* Slot Statistics */}
        <div className="flex items-center gap-3 text-xs font-medium text-gray-500 bg-gray-50/80 px-3 py-1.5 rounded-xl border border-gray-100">
          <div>
            Week total: <strong className="text-gray-900 font-bold">{weekTotalSlots} slots</strong>
          </div>
          <span className="text-gray-300">•</span>
          <div>
            Mon: <strong className="text-gray-900 font-bold">{monSlotCount} slots</strong>
          </div>
        </div>

        {/* Date Range Navigator */}
        <div className="flex items-center gap-1 bg-gray-50/80 p-1 rounded-xl border border-gray-100">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onNavigateWeek("prev")}
            className="h-8 w-8 text-gray-500 hover:text-gray-900 hover:bg-white rounded-lg"
            aria-label="Previous week"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="text-xs font-bold text-gray-900 px-2 min-w-[120px] text-center">
            {dateRangeStr}
          </span>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onNavigateWeek("next")}
            className="h-8 w-8 text-gray-500 hover:text-gray-900 hover:bg-white rounded-lg"
            aria-label="Next week"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>

        {/* View Toggle */}
        <div className="flex items-center p-1 bg-gray-100 rounded-xl">
          <button
            onClick={() => onViewModeChange("week")}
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
            onClick={() => onViewModeChange("day")}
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
          onClick={onNewScheduleClick}
          className="h-10 px-4 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold text-xs shadow-sm flex items-center gap-1.5"
        >
          <Plus className="h-4 w-4" />
          <span>New Schedule</span>
        </Button>
      </div>
    </div>
  );
}
