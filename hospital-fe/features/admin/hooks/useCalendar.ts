"use client";

import { useEffect, useMemo, useState } from "react";
import { AxiosError } from "axios";
import { toast } from "sonner";
import { addDays, format, parseISO, startOfWeek, subDays } from "date-fns";
import {
  CalendarViewMode,
  DaySlotInfo,
  DoctorOption,
  NewScheduleInput,
  ScheduleAssignmentResponse,
  ScheduleItem,
  ShiftOption,
} from "@/features/admin/types/calendar";
import { Room } from "@/features/admin/types/room";
import { roomService } from "@/features/admin/services/room.service";
import { scheduleService } from "@/features/admin/services/schedule.service";

function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof AxiosError) {
    return error.response?.data?.message || fallback;
  }
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

/** LocalTime arrives as HH:mm:ss from Jackson — the calendar only needs HH:mm. */
function normalizeTime(value: string | null | undefined): string {
  if (!value) return "00:00";
  return value.slice(0, 5);
}

function toScheduleItem(schedule: ScheduleAssignmentResponse): ScheduleItem {
  return {
    id: `${schedule.roomId ?? "room"}-${schedule.workDate}-${schedule.shiftId}`,
    roomId: schedule.roomId,
    roomName: schedule.roomName,
    shiftId: schedule.shiftId,
    shiftName: schedule.shiftName,
    department: schedule.departmentName,
    date: schedule.workDate,
    startTime: normalizeTime(schedule.startTime),
    endTime: normalizeTime(schedule.endTime),
    status: schedule.status,
    type: schedule.type,
    doctors: schedule.doctors ?? [],
  };
}

function currentWeekStart(): Date {
  return startOfWeek(new Date(), { weekStartsOn: 1 });
}

export function useCalendar() {
  // ── Reference data (rooms / shifts / doctors) ──────────────────────────────
  const [rooms, setRooms] = useState<Room[]>([]);
  const [shifts, setShifts] = useState<ShiftOption[]>([]);
  const [doctors, setDoctors] = useState<DoctorOption[]>([]);
  const [referenceLoading, setReferenceLoading] = useState(true);
  const [referenceError, setReferenceError] = useState<string | null>(null);

  // ── Calendar state ─────────────────────────────────────────────────────────
  const [selectedRoomId, setSelectedRoomId] = useState<string>("");
  const [currentWeek, setCurrentWeek] = useState<Date>(currentWeekStart);
  const [viewMode, setViewMode] = useState<CalendarViewMode>("week");
  const [selectedDayDate, setSelectedDayDate] = useState<string>(
    format(new Date(), "yyyy-MM-dd")
  );

  // ── Schedules from the API ─────────────────────────────────────────────────
  const [schedules, setSchedules] = useState<ScheduleItem[]>([]);
  const [schedulesLoading, setSchedulesLoading] = useState(false);
  const [schedulesError, setSchedulesError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  // ── Dialogs ────────────────────────────────────────────────────────────────
  const [selectedSchedule, setSelectedSchedule] =
    useState<ScheduleItem | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isNewScheduleOpen, setIsNewScheduleOpen] = useState(false);

  // Load rooms + form options once.
  useEffect(() => {
    let cancelled = false;

    const loadReferenceData = async () => {
      setReferenceLoading(true);
      setReferenceError(null);
      try {
        const [roomsData, shiftsData, doctorsData] = await Promise.all([
          roomService.getAllRooms(),
          scheduleService.getShifts().catch(() => [] as ShiftOption[]),
          scheduleService
            .getDoctorOptions()
            .catch(() => [] as DoctorOption[]),
        ]);

        if (cancelled) return;

        const activeRooms = (roomsData ?? []).filter(
          (room) => room.status === "ACTIVE"
        );
        setRooms(activeRooms);
        setShifts((shiftsData ?? []).filter((shift) => shift.active));
        setDoctors(doctorsData ?? []);

        if (activeRooms.length > 0) {
          setSelectedRoomId((prev) => prev || activeRooms[0].roomId);
        }
      } catch (error) {
        if (cancelled) return;
        console.error("Failed to load calendar reference data:", error);
        setReferenceError(
          getErrorMessage(
            error,
            "Failed to load rooms. Please check your connection and try again."
          )
        );
      } finally {
        if (!cancelled) setReferenceLoading(false);
      }
    };

    loadReferenceData();
    return () => {
      cancelled = true;
    };
  }, []);

  const weekDays = useMemo(() => {
    const days: Date[] = [];
    for (let i = 0; i < 7; i++) {
      days.push(addDays(currentWeek, i));
    }
    return days;
  }, [currentWeek]);

  const startDate = format(currentWeek, "yyyy-MM-dd");
  const weekEndDate = format(addDays(currentWeek, 6), "yyyy-MM-dd");

  // Week view loads the whole week; day view loads only the selected day.
  const rangeStart = viewMode === "day" ? selectedDayDate : startDate;
  const rangeEnd = viewMode === "day" ? selectedDayDate : weekEndDate;

  useEffect(() => {
    let cancelled = false;

    const loadSchedules = async () => {
      // Defer the first state update so the effect itself does not trigger
      // a synchronous cascading render.
      await Promise.resolve();
      if (cancelled) return;

      if (!selectedRoomId) {
        setSchedules([]);
        return;
      }

      setSchedulesLoading(true);
      setSchedulesError(null);
      try {
        const data = await scheduleService.getRoomSchedules(
          selectedRoomId,
          rangeStart,
          rangeEnd
        );
        if (!cancelled) setSchedules(data.map(toScheduleItem));
      } catch (error) {
        if (cancelled) return;
        console.error("Failed to load room schedules:", error);
        setSchedules([]);
        setSchedulesError(
          getErrorMessage(
            error,
            "Failed to load schedules for this room. Please try again."
          )
        );
      } finally {
        if (!cancelled) setSchedulesLoading(false);
      }
    };

    // reloadKey is only an invalidation trigger for create/cancel.
    void reloadKey;
    void loadSchedules();

    return () => {
      cancelled = true;
    };
  }, [selectedRoomId, rangeStart, rangeEnd, reloadKey]);

  const selectedRoom = useMemo(
    () => rooms.find((room) => room.roomId === selectedRoomId),
    [rooms, selectedRoomId]
  );

  // Slot counts per day + totals for the toolbar.
  const { daySlotsInfo, weekTotalSlots, monSlotCount, selectedDaySlots } =
    useMemo(() => {
      const info: DaySlotInfo[] = weekDays.map((day) => {
        const dateStr = format(day, "yyyy-MM-dd");
        return {
          dayName: format(day, "EEE").toUpperCase(),
          dateNum: day.getDate(),
          dateStr,
          slotCount: schedules.filter((schedule) => schedule.date === dateStr)
            .length,
        };
      });

      return {
        daySlotsInfo: info,
        weekTotalSlots: info.reduce((total, day) => total + day.slotCount, 0),
        monSlotCount: info[0]?.slotCount ?? 0,
        selectedDaySlots:
          info.find((day) => day.dateStr === selectedDayDate)?.slotCount ?? 0,
      };
    }, [weekDays, schedules, selectedDayDate]);

  /** Prev/next moves by one day in day view and by one week in week view. */
  const handleNavigate = (direction: "prev" | "next" | "today") => {
    if (viewMode === "day") {
      const base = parseISO(selectedDayDate);
      const nextDay =
        direction === "prev"
          ? subDays(base, 1)
          : direction === "next"
            ? addDays(base, 1)
            : new Date();

      setSelectedDayDate(format(nextDay, "yyyy-MM-dd"));
      setCurrentWeek(startOfWeek(nextDay, { weekStartsOn: 1 }));
      return;
    }

    let nextWeek: Date;
    if (direction === "prev") {
      nextWeek = subDays(currentWeek, 7);
    } else if (direction === "next") {
      nextWeek = addDays(currentWeek, 7);
    } else {
      nextWeek = currentWeekStart();
    }

    setCurrentWeek(nextWeek);
    setSelectedDayDate(format(nextWeek, "yyyy-MM-dd"));
  };

  /**
   * Calendar picker handler.
   * Week view snaps to the Monday of the picked date; day view picks that exact day.
   */
  const handleSelectDate = (date: Date) => {
    if (viewMode === "day") {
      setSelectedDayDate(format(date, "yyyy-MM-dd"));
      setCurrentWeek(startOfWeek(date, { weekStartsOn: 1 }));
      return;
    }

    const weekStart = startOfWeek(date, { weekStartsOn: 1 });
    setCurrentWeek(weekStart);
    setSelectedDayDate(format(weekStart, "yyyy-MM-dd"));
  };

  const handleAddSchedule = async (
    input: NewScheduleInput
  ): Promise<boolean> => {
    try {
      await scheduleService.createSchedule({
        roomId: input.roomId || null,
        doctorId: input.doctorId,
        shiftId: input.shiftId,
        workDate: input.workDate,
      });
      toast.success("Schedule created successfully.");
      setIsNewScheduleOpen(false);
      setReloadKey((key) => key + 1);
      return true;
    } catch (error) {
      toast.error(getErrorMessage(error, "Failed to create schedule."));
      return false;
    }
  };

  const handleDeleteSchedule = async (scheduleAssignmentId: string) => {
    setCancellingId(scheduleAssignmentId);
    try {
      await scheduleService.cancelSchedule(scheduleAssignmentId);
      toast.success("Doctor removed from this schedule.");

      const remainingDoctors =
        selectedSchedule?.doctors.filter(
          (doctor) =>
            doctor.scheduleAssignmentId !== scheduleAssignmentId
        ) ?? [];

      if (remainingDoctors.length === 0) {
        setIsDetailOpen(false);
        setSelectedSchedule(null);
      } else if (selectedSchedule) {
        setSelectedSchedule({ ...selectedSchedule, doctors: remainingDoctors });
      }

      setReloadKey((key) => key + 1);
    } catch (error) {
      toast.error(getErrorMessage(error, "Failed to cancel schedule."));
    } finally {
      setCancellingId(null);
    }
  };

  const handleOpenDetail = (schedule: ScheduleItem) => {
    setSelectedSchedule(schedule);
    setIsDetailOpen(true);
  };

  const refresh = () => setReloadKey((key) => key + 1);

  return {
    rooms,
    shifts,
    doctors,
    selectedRoomId,
    setSelectedRoomId,
    selectedRoom,
    currentWeekStart: currentWeek,
    weekDays,
    viewMode,
    setViewMode,
    selectedDayDate,
    setSelectedDayDate,
    schedules,
    daySlotsInfo,
    weekTotalSlots,
    monSlotCount,
    selectedDaySlots,
    loading: referenceLoading || schedulesLoading,
    error: referenceError || schedulesError,
    cancellingId,
    refresh,
    handleNavigate,
    handleSelectDate,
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
