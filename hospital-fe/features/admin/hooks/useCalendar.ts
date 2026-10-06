"use client";

import { useState, useMemo } from "react";
import {
  Room,
  ScheduleItem,
  CalendarViewMode,
  DaySlotInfo,
} from "@/features/admin/types/calendar";
import { mockRooms, mockSchedules } from "@/features/admin/data/mock/calendar";
import { addDays, format, parseISO, startOfWeek, subDays } from "date-fns";

export function useCalendar() {
  const [rooms] = useState<Room[]>(mockRooms);
  const [selectedRoomId, setSelectedRoomId] = useState<string>("room-103");
  // Default week starting Monday Mar 17, 2035
  const [currentWeekStart, setCurrentWeekStart] = useState<Date>(
    new Date(2035, 2, 17)
  );
  const [viewMode, setViewMode] = useState<CalendarViewMode>("week");
  const [selectedDayDate, setSelectedDayDate] = useState<string>("2035-03-17");
  const [schedules, setSchedules] = useState<ScheduleItem[]>(mockSchedules);

  // Selected schedule detail dialog
  const [selectedSchedule, setSelectedSchedule] = useState<ScheduleItem | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  // New Schedule modal open
  const [isNewScheduleOpen, setIsNewScheduleOpen] = useState(false);

  const selectedRoom = useMemo(() => {
    return rooms.find((r) => r.id === selectedRoomId) || rooms[0];
  }, [rooms, selectedRoomId]);

  // Generate 7 days for current week (Monday to Sunday)
  const weekDays = useMemo(() => {
    const days: Date[] = [];
    for (let i = 0; i < 7; i++) {
      days.push(addDays(currentWeekStart, i));
    }
    return days;
  }, [currentWeekStart]);

  // Filter schedules for selected room
  const roomSchedules = useMemo(() => {
    return schedules.filter((s) => s.roomId === selectedRoomId);
  }, [schedules, selectedRoomId]);

  // Calculate day slot counts & total week slots
  const { daySlotsInfo, weekTotalSlots, monSlotCount } = useMemo(() => {
    const info: DaySlotInfo[] = weekDays.map((d) => {
      const dateStr = format(d, "yyyy-MM-dd");
      const dayName = format(d, "EEE").toUpperCase(); // "MON", "TUE", etc.
      const dateNum = d.getDate();

      const count = roomSchedules.filter((s) => s.date === dateStr).length;

      return {
        dayName,
        dateNum,
        dateStr,
        slotCount: count,
      };
    });

    const total = info.reduce((acc, curr) => acc + curr.slotCount, 0);
    const monCount = info[0]?.slotCount || 0;

    return {
      daySlotsInfo: info,
      weekTotalSlots: total,
      monSlotCount: monCount,
    };
  }, [weekDays, roomSchedules]);

  // Week navigation handler
  const handleNavigateWeek = (direction: "prev" | "next" | "today") => {
    if (direction === "prev") {
      setCurrentWeekStart((prev) => subDays(prev, 7));
    } else if (direction === "next") {
      setCurrentWeekStart((prev) => addDays(prev, 7));
    } else {
      setCurrentWeekStart(new Date(2035, 2, 17));
    }
  };

  // Add new schedule
  const handleAddSchedule = (newSch: Omit<ScheduleItem, "id">) => {
    const created: ScheduleItem = {
      ...newSch,
      id: `sch-${Date.now()}`,
    };
    setSchedules((prev) => [...prev, created]);
    setIsNewScheduleOpen(false);
  };

  // Delete schedule
  const handleDeleteSchedule = (id: string) => {
    setSchedules((prev) => prev.filter((s) => s.id !== id));
    setIsDetailOpen(false);
    setSelectedSchedule(null);
  };

  // Open detail dialog
  const handleOpenDetail = (schedule: ScheduleItem) => {
    setSelectedSchedule(schedule);
    setIsDetailOpen(true);
  };

  return {
    rooms,
    selectedRoomId,
    setSelectedRoomId,
    selectedRoom,
    currentWeekStart,
    weekDays,
    viewMode,
    setViewMode,
    selectedDayDate,
    setSelectedDayDate,
    schedules: roomSchedules,
    daySlotsInfo,
    weekTotalSlots,
    monSlotCount,
    handleNavigateWeek,
    selectedSchedule,
    isDetailOpen,
    setIsDetailOpen,
    handleOpenDetail,
    isNewScheduleOpen,
    setIsNewScheduleOpen,
    handleAddSchedule,
    handleDeleteSchedule,
  };
}
