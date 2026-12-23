"use client";

import { useEffect, useMemo, useState } from "react";
import { AxiosError } from "axios";
import { toast } from "sonner";
import { addDays, format, parseISO, startOfWeek, subDays } from "date-fns";
import {
  CalendarViewMode,
  DaySlotInfo,
  DoctorOption,
  HOSPITAL_DUTY_VIEW_ID,
  NewScheduleInput,
  ScheduleAssignmentResponse,
  ScheduleItem,
  ShiftOption,
} from "@/features/admin/types/calendar";
import { Room } from "@/features/admin/types/room";
import { roomService } from "@/features/admin/services/room.service";
import { scheduleService } from "@/features/admin/services/schedule.service";

export interface UseCalendarOptions {
  /** When set, restricts rooms, doctor options, and hospital duty queries to this department ID. */
  departmentId?: string | null;
  /** Delays loading reference data until ready (e.g. while currentUser loads). */
  enabled?: boolean;
  /** Optional callback fired after creating or cancelling a schedule. */
  onScheduleChanged?: () => void;
}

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
    id: `${schedule.roomId ?? "hospital-duty"}-${schedule.departmentName ?? "dept"}-${schedule.workDate}-${schedule.shiftId}`,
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

export function useCalendar(options: UseCalendarOptions = {}) {
  const { departmentId, enabled = true, onScheduleChanged } = options;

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

  // Load rooms + form options when enabled / department scope resolves.
  useEffect(() => {
    if (!enabled) return;

    let cancelled = false;

    const loadReferenceData = async () => {
      await Promise.resolve();
      if (cancelled) return;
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
          (room) =>
            room.status === "ACTIVE" &&
            (!departmentId || room.departmentId === departmentId)
        );
        const scopedDoctors = (doctorsData ?? []).filter(
          (doctor) => !departmentId || doctor.departmentId === departmentId
        );

        setRooms(activeRooms);
        setShifts((shiftsData ?? []).filter((shift) => shift.active));
        setDoctors(scopedDoctors);

        setSelectedRoomId((prev) => {
          if (prev === HOSPITAL_DUTY_VIEW_ID) {
            return HOSPITAL_DUTY_VIEW_ID;
          }
          if (prev && activeRooms.some((room) => room.roomId === prev)) {
            return prev;
          }
          if (activeRooms.length > 0) {
            return activeRooms[0].roomId;
          }
          // Fall back to Hospital Duty view if the department has no active clinic rooms
          return departmentId === "__UNASSIGNED__" ? "" : HOSPITAL_DUTY_VIEW_ID;
        });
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

    void loadReferenceData();
    return () => {
      cancelled = true;
    };
  }, [departmentId, enabled]);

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

  const isHospitalDutyView = selectedRoomId === HOSPITAL_DUTY_VIEW_ID;

  useEffect(() => {
    if (!enabled) return;

    let cancelled = false;

    const loadSchedules = async () => {
      await Promise.resolve();
      if (cancelled) return;

      if (!selectedRoomId || departmentId === "__UNASSIGNED__") {
        setSchedules([]);
        return;
      }

      setSchedulesLoading(true);
      setSchedulesError(null);
      try {
        const data =
          selectedRoomId === HOSPITAL_DUTY_VIEW_ID
            ? await scheduleService.getHospitalDutySchedules(
                rangeStart,
                rangeEnd,
                departmentId
              )
            : await scheduleService.getRoomSchedules(
                selectedRoomId,
                rangeStart,
                rangeEnd
              );
        if (!cancelled) setSchedules(data.map(toScheduleItem));
      } catch (error) {
        if (cancelled) return;
        console.error("Failed to load schedules:", error);
        setSchedules([]);
        setSchedulesError(
          getErrorMessage(
            error,
            selectedRoomId === HOSPITAL_DUTY_VIEW_ID
              ? "Failed to load hospital duty schedules. Please try again."
              : "Failed to load schedules for this room. Please try again."
          )
        );
      } finally {
        if (!cancelled) setSchedulesLoading(false);
      }
    };

    void reloadKey;
    void loadSchedules();

    return () => {
      cancelled = true;
    };
  }, [enabled, departmentId, selectedRoomId, rangeStart, rangeEnd, reloadKey]);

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
      const resolvedRoomId =
        !input.roomId || input.roomId === HOSPITAL_DUTY_VIEW_ID
          ? null
          : input.roomId;

      await scheduleService.createSchedule({
        roomId: resolvedRoomId,
        doctorId: input.doctorId,
        shiftId: input.shiftId,
        workDate: input.workDate,
      });
      toast.success(
        resolvedRoomId
          ? "Room schedule created successfully."
          : "Hospital duty schedule created successfully."
      );
      setIsNewScheduleOpen(false);
      setReloadKey((key) => key + 1);
      onScheduleChanged?.();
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
      onScheduleChanged?.();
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
    isHospitalDutyView,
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
    loading: !enabled || referenceLoading || schedulesLoading,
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
