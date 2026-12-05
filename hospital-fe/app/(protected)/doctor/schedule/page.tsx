'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Settings,
  ChevronLeft,
  ChevronRight,
  Printer,
  Clock,
  RotateCw,
  AlertCircle,
} from 'lucide-react';
import {
  startOfWeek,
  endOfWeek,
  addWeeks,
  subWeeks,
  format,
  eachDayOfInterval,
  getISOWeek,
  isToday,
} from 'date-fns';
import { doctorScheduleService } from '@/features/doctor/services/doctorScheduleService';
import { DoctorScheduleResponse } from '@/features/doctor/types';
import { DoctorScheduleDetailModal } from '@/doctor/components/schedule/DoctorScheduleDetailModal';

// 30-minute time slots from 07:30 to 21:00 (matching the layout)
const TIME_SLOTS = [
  { start: '07:30', end: '08:00', label: '07:30', shortLabel: '07:30' },
  { start: '08:00', end: '08:30', label: '08:00', shortLabel: '08:00' },
  { start: '08:30', end: '09:00', label: '08:30', shortLabel: '08:30' },
  { start: '09:00', end: '09:30', label: '09:00', shortLabel: '09:00' },
  { start: '09:30', end: '10:00', label: '09:30', shortLabel: '09:30' },
  { start: '10:00', end: '10:30', label: '10:00', shortLabel: '10:00' },
  { start: '10:30', end: '11:00', label: '10:30', shortLabel: '10:30' },
  { start: '11:00', end: '11:30', label: '11:00', shortLabel: '11:00' },
  { start: '11:30', end: '12:00', label: '11:30', shortLabel: '11:30' },
  { start: '12:00', end: '12:30', label: '12:00', shortLabel: '12:00' },
  { start: '12:30', end: '13:00', label: '12:30', shortLabel: '12:30' },
  { start: '13:00', end: '13:30', label: '13:00', shortLabel: '13:00' },
  { start: '13:30', end: '14:00', label: '13:30', shortLabel: '13:30' },
  { start: '14:00', end: '14:30', label: '14:00', shortLabel: '14:00' },
  { start: '14:30', end: '15:00', label: '14:30', shortLabel: '14:30' },
  { start: '15:00', end: '15:30', label: '15:00', shortLabel: '15:00' },
  { start: '15:30', end: '16:00', label: '15:30', shortLabel: '15:30' },
  { start: '16:00', end: '16:30', label: '16:00', shortLabel: '16:00' },
  { start: '16:30', end: '17:00', label: '16:30', shortLabel: '16:30' },
  { start: '17:00', end: '17:30', label: '17:00', shortLabel: '17:00' },
  { start: '17:30', end: '18:00', label: '17:30', shortLabel: '17:30' },
  { start: '18:00', end: '18:30', label: '18:00', shortLabel: '18:00' },
  { start: '18:30', end: '19:00', label: '18:30', shortLabel: '18:30' },
  { start: '19:00', end: '19:30', label: '19:00', shortLabel: '19:00' },
  { start: '19:30', end: '20:00', label: '19:30', shortLabel: '20:00' },
  { start: '20:00', end: '20:30', label: '20:00', shortLabel: '20:00' },
  { start: '20:30', end: '21:00', label: '20:30', shortLabel: '20:30' },
];

const SLOT_HEIGHT = 44; // pixels per 30 minutes
const BASE_START_MINUTES = 7 * 60 + 30; // 07:30 in minutes (450)

function timeToMinutes(timeStr?: string): number {
  if (!timeStr) return 0;
  const [h, m] = timeStr.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

function formatDisplayTime(timeStr?: string): string {
  if (!timeStr) return '';
  const parts = timeStr.split(':');
  return parts.length >= 2 ? `${parts[0]}:${parts[1]}` : timeStr;
}

export default function DoctorSchedulePage() {
  const [currentDate, setCurrentDate] = useState<Date>(() => new Date());
  const [schedules, setSchedules] = useState<DoctorScheduleResponse[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedSchedule, setSelectedSchedule] =
    useState<DoctorScheduleResponse | null>(null);

  // Filters & Options
  const [semester, setSemester] = useState<string>('hk1_2026_2027');
  const [viewType, setViewType] = useState<string>('personal');
  const [showPersonal, setShowPersonal] = useState<boolean>(true);

  // Compute Monday to Sunday interval for the current week
  const weekStart = useMemo(
    () => startOfWeek(currentDate, { weekStartsOn: 1 }),
    [currentDate]
  );
  const weekEnd = useMemo(
    () => endOfWeek(currentDate, { weekStartsOn: 1 }),
    [currentDate]
  );
  const daysOfWeek = useMemo(
    () => eachDayOfInterval({ start: weekStart, end: weekEnd }),
    [weekStart, weekEnd]
  );

  const currentWeekNumber = useMemo(() => getISOWeek(currentDate), [currentDate]);

  // Generate list of weeks around the current date for the dropdown selector
  const weekOptions = useMemo(() => {
    const list = [];
    const base = startOfWeek(new Date(), { weekStartsOn: 1 });
    // 10 weeks back and 15 weeks forward
    for (let i = -10; i <= 15; i++) {
      const s = addWeeks(base, i);
      const e = endOfWeek(s, { weekStartsOn: 1 });
      const wNum = getISOWeek(s);
      list.push({
        date: s,
        weekNum: wNum,
        label: `Week ${wNum} [${format(s, 'dd/MM/yyyy')} - ${format(
          e,
          'dd/MM/yyyy'
        )}]`,
      });
    }
    return list;
  }, []);

  // Fetch schedule from API: GET /api/v1/doctors/schedule?from=YYYY-MM-DD&to=YYYY-MM-DD
  const fetchSchedule = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const from = format(weekStart, 'yyyy-MM-dd');
      const to = format(weekEnd, 'yyyy-MM-dd');

      const data = await doctorScheduleService.getDoctorSchedule({ from, to });
      setSchedules(data);
    } catch (err: unknown) {
      console.error('Failed to load doctor schedule:', err);
      setError('Unable to load work schedule from server. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [weekStart, weekEnd]);

  useEffect(() => {
    fetchSchedule();
  }, [fetchSchedule]);

  // Navigate weeks
  const handlePrevWeek = () => setCurrentDate((prev) => subWeeks(prev, 1));
  const handleNextWeek = () => setCurrentDate((prev) => addWeeks(prev, 1));

  // Day header info: Monday (19/10), Tuesday (20/10), ..., Sunday (25/10)
  const getDayHeader = (day: Date) => {
    const dayOfWeek = day.getDay(); // 0 is Sunday, 1 is Monday...
    const dayNames = [
      'Sunday',
      'Monday',
      'Tuesday',
      'Wednesday',
      'Thursday',
      'Friday',
      'Saturday',
    ];
    return `${dayNames[dayOfWeek]} (${format(day, 'dd/MM')})`;
  };

  // Group schedules by date "YYYY-MM-DD"
  const schedulesByDate = useMemo(() => {
    const map: Record<string, DoctorScheduleResponse[]> = {};
    schedules.forEach((item) => {
      if (!map[item.workDate]) {
        map[item.workDate] = [];
      }
      map[item.workDate].push(item);
    });
    return map;
  }, [schedules]);

  return (
    <div className="space-y-4 animate-in fade-in duration-200">
      {/* Top Title Bar */}
      <div className="pb-2 border-b border-[#00BBA7]/30 flex items-center justify-between">
        <div className="flex items-center gap-2 text-[#008779] dark:text-[#00BBA7]">
          <Settings className="w-5 h-5 text-[#00BBA7]" />
          <h1 className="text-base sm:text-lg font-bold tracking-tight uppercase text-[#00bba7] dark:text-[#00BBA7]">
            WEEKLY SCHEDULE
          </h1>
        </div>

        <button
          onClick={fetchSchedule}
          disabled={loading}
          className="p-1.5 rounded-lg border border-border text-muted-foreground hover:text-foreground hover:bg-muted transition-colors disabled:opacity-50"
          title="Reload schedule"
        >
          <RotateCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Filter and Legend Control Row */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 text-xs">
        {/* Dropdowns Row */}
        <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-2 sm:gap-2.5">
          {/* Select Semester / Year */}
          <select
            value={semester}
            onChange={(e) => setSemester(e.target.value)}
            className="h-9 w-full sm:w-auto px-3 rounded-lg border border-border bg-card text-foreground font-medium shadow-xs focus:ring-2 focus:ring-[#00BBA7]/30 outline-none cursor-pointer"
          >
            <option value="hk1_2026_2027">October - Year 2026 - 2027</option>
            <option value="hk2_2026_2027">November - Year 2026 - 2027</option>
            <option value="hk3_2026_2027">December - Year 2026 - 2027</option>
          </select>

          {/* Select Schedule Scope */}
          <select
            value={viewType}
            onChange={(e) => setViewType(e.target.value)}
            className="h-9 w-full sm:w-auto px-3 rounded-lg border border-border bg-card text-foreground font-medium shadow-xs focus:ring-2 focus:ring-[#00BBA7]/30 outline-none cursor-pointer"
          >
            <option value="personal">Personal Schedule</option>
            <option value="department">Department Schedule</option>
          </select>

          {/* Week Selector Dropdown */}
          <select
            value={format(weekStart, 'yyyy-MM-dd')}
            onChange={(e) => {
              const selectedStr = e.target.value;
              const [y, m, d] = selectedStr.split('-').map(Number);
              setCurrentDate(new Date(y, m - 1, d));
            }}
            className="h-9 w-full sm:w-auto sm:max-w-[340px] px-3 rounded-lg border border-border bg-card text-foreground font-medium shadow-xs focus:ring-2 focus:ring-[#00BBA7]/30 outline-none cursor-pointer truncate"
          >
            {weekOptions.map((opt) => (
              <option
                key={format(opt.date, 'yyyy-MM-dd')}
                value={format(opt.date, 'yyyy-MM-dd')}
              >
                {opt.label}
              </option>
            ))}
          </select>

          {/* Print Button */}
          <button
            onClick={() => window.print()}
            className="h-9 w-full sm:w-auto px-4 rounded-lg border border-[#00BBA7] text-[#008779] dark:text-[#00BBA7] hover:bg-[#00BBA7]/10 transition-colors flex items-center justify-center gap-1.5 font-bold shadow-xs cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Print</span>
          </button>
        </div>

        {/* Legend / Status Indicators */}
        <div className="flex items-center gap-4 flex-wrap select-none font-medium text-xs pt-1 xl:pt-0">
          {/* Checkbox: My Schedule */}
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={showPersonal}
              onChange={(e) => setShowPersonal(e.target.checked)}
              className="w-4 h-4 rounded text-[#00BBA7] border-border focus:ring-[#00BBA7] cursor-pointer accent-[#00BBA7]"
            />
            <span className="font-semibold text-foreground">
              My Schedule
            </span>
          </label>

          {/* Legend 1: Hospital Duty / Comp (Pink/Red block) */}
          <div className="flex items-center gap-1.5">
            <span className="w-4 h-4 rounded-xs bg-[#f43f5e] inline-block border border-[#e11d48]" />
            <span className="text-muted-foreground">Hospital Duty / Comp</span>
          </div>

          {/* Legend 2: Overtime / Conflict (Yellow/Amber block) */}
          <div className="flex items-center gap-1.5">
            <span className="w-4 h-4 rounded-xs bg-[#f59e0b] inline-block border border-[#d97706]" />
            <span className="text-muted-foreground">Overtime / Conflict</span>
          </div>

          {/* Legend 3: Clinic Consultation (Primary Teal block) */}
          <div className="flex items-center gap-1.5">
            <span className="w-4 h-4 rounded-xs bg-[#00BBA7] inline-block border border-[#008779]" />
            <span className="font-semibold text-foreground">Clinic Consultation</span>
          </div>
        </div>
      </div>

      {/* Error alert */}
      {error && (
        <div className="rounded-xl p-3 bg-destructive/10 border border-destructive/20 text-destructive flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4" />
            <span>{error}</span>
          </div>
          <button
            onClick={fetchSchedule}
            className="px-2.5 py-1 rounded bg-destructive text-white font-medium hover:bg-destructive/90"
          >
            Retry
          </button>
        </div>
      )}

      {/* Mobile Agenda View (< md) */}
      <div className="md:hidden space-y-3">
        <div className="flex items-center justify-between gap-2 rounded-2xl border border-border bg-card px-3 py-2.5 shadow-xs">
          <button
            type="button"
            onClick={handlePrevWeek}
            className="p-2 rounded-xl border border-border hover:bg-muted text-foreground"
            aria-label="Previous week"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div className="text-center">
            <p className="text-xs font-bold text-foreground">Week {currentWeekNumber}</p>
            <p className="text-[11px] text-muted-foreground">
              {format(weekStart, 'dd/MM/yyyy')} – {format(weekEnd, 'dd/MM/yyyy')}
            </p>
          </div>
          <button
            type="button"
            onClick={handleNextWeek}
            className="p-2 rounded-xl border border-border hover:bg-muted text-foreground"
            aria-label="Next week"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-2.5">
          {daysOfWeek.map((day) => {
            const dateStr = format(day, 'yyyy-MM-dd');
            const isDayToday = isToday(day);
            const daySchedules = showPersonal ? schedulesByDate[dateStr] || [] : [];

            return (
              <div
                key={`mobile-${dateStr}`}
                className={`rounded-2xl border p-3.5 bg-card shadow-xs ${
                  isDayToday ? 'border-[#00BBA7] ring-1 ring-[#00BBA7]/20' : 'border-border'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span
                    className={`text-xs font-bold ${
                      isDayToday ? 'text-[#008779] dark:text-[#00BBA7]' : 'text-foreground'
                    }`}
                  >
                    {getDayHeader(day)}
                  </span>
                  {isDayToday && (
                    <span className="px-2 py-0.5 rounded-full bg-[#00BBA7]/15 text-[#008779] dark:text-[#00BBA7] text-[10px] font-bold">
                      Today
                    </span>
                  )}
                </div>

                {daySchedules.length === 0 ? (
                  <p className="text-[11px] text-muted-foreground italic">No shifts scheduled</p>
                ) : (
                  <div className="space-y-2">
                    {daySchedules.map((schedule) => {
                      const isHospitalDuty = schedule.assignmentType === 'HOSPITAL_DUTY';
                      const isOvertime = Boolean(schedule.overtime);
                      const cardStyle = isHospitalDuty
                        ? 'bg-[#ffe4e6] border-[#f43f5e] dark:bg-[#be123c]/20 dark:border-[#fb7185]'
                        : isOvertime
                        ? 'bg-[#fef3c7] border-[#f59e0b] dark:bg-[#b45309]/20 dark:border-[#fbbf24]'
                        : 'bg-[#e6f8f6] border-[#00BBA7] dark:bg-[#00BBA7]/15';

                      return (
                        <button
                          key={schedule.scheduleId}
                          type="button"
                          onClick={() => setSelectedSchedule(schedule)}
                          className={`w-full text-left rounded-xl border-l-4 border p-3 transition-transform active:scale-[0.99] ${cardStyle}`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-xs text-foreground truncate">
                              {schedule.shiftName || 'Shift'}
                              {schedule.shiftCode ? ` (${schedule.shiftCode})` : ''}
                            </span>
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-foreground shrink-0">
                              <Clock className="w-3 h-3" />
                              {formatDisplayTime(schedule.shiftStartTime)}–{formatDisplayTime(schedule.shiftEndTime)}
                            </span>
                          </div>
                          <p className="text-[11px] text-muted-foreground mt-1">
                            Room:{' '}
                            <span className="font-semibold text-foreground">
                              {schedule.roomNumber
                                ? `${schedule.roomNumber}${schedule.roomName ? ` - ${schedule.roomName}` : ''}`
                                : isHospitalDuty
                                ? 'Duty Area'
                                : 'Unassigned'}
                            </span>
                            {schedule.departmentName ? ` • ${schedule.departmentName}` : ''}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Timetable Grid Container (Desktop >= md) */}
      <div className="hidden md:block rounded-xl border border-[#94a3b8] dark:border-border overflow-hidden bg-card shadow-sm">
        <div className="overflow-x-auto">
          <div className="min-w-[1050px]">
            {/* Table Header Row: [ < ] [ Monday (19/10) ] ... [ Sunday (25/10) ] [ > ] */}
            <div className="grid grid-cols-[90px_repeat(7,1fr)_90px] border-b border-[#cbd5e1] dark:border-border text-center bg-[#f8fafc] dark:bg-muted/40 text-xs font-bold text-foreground">
              {/* Previous Week Navigation Arrow Button */}
              <button
                onClick={handlePrevWeek}
                className="h-10 flex items-center justify-center border-r border-[#cbd5e1] dark:border-border hover:bg-muted transition-colors text-foreground font-extrabold cursor-pointer"
                title="Previous week"
                aria-label="Previous week"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              {/* 7 Days of the Week */}
              {daysOfWeek.map((day) => {
                const isDayToday = isToday(day);
                return (
                  <div
                    key={day.toISOString()}
                    className={`h-10 flex items-center justify-center px-1 border-r border-[#cbd5e1] dark:border-border tracking-tight ${isDayToday
                      ? 'bg-[#00BBA7]/10 text-[#008779] dark:text-[#00BBA7] font-black'
                      : ''
                      }`}
                  >
                    <span>{getDayHeader(day)}</span>
                  </div>
                );
              })}

              {/* Next Week Navigation Arrow Button */}
              <button
                onClick={handleNextWeek}
                className="h-10 flex items-center justify-center hover:bg-muted transition-colors text-foreground font-extrabold cursor-pointer"
                title="Next week"
                aria-label="Next week"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            {/* Grid Body: Left Time Column + 7 Days Grid + Right Time Column */}
            <div
              className="grid grid-cols-[90px_repeat(7,1fr)_90px] relative"
              style={{ height: `${TIME_SLOTS.length * SLOT_HEIGHT}px` }}
            >
              {/* Column 0: Left Time Slots Column (Dark Teal) */}
              <div className="bg-[#00bba7] dark:bg-[#004d40] text-white select-none border-r border-[#005a50]">
                {TIME_SLOTS.map((slot, index) => (
                  <div
                    key={index}
                    style={{ height: `${SLOT_HEIGHT}px` }}
                    className="flex items-center justify-center text-[11px] font-bold border-b border-[#005a50]/60 px-1 text-center"
                  >
                    {slot.label}
                  </div>
                ))}
              </div>

              {/* Columns 1 - 7: Each Day Column with 30-min Grid Rows and Absolute Event Cards */}
              {daysOfWeek.map((day) => {
                const dateStr = format(day, 'yyyy-MM-dd');
                const isDayToday = isToday(day);
                const daySchedules = showPersonal
                  ? schedulesByDate[dateStr] || []
                  : [];

                return (
                  <div
                    key={dateStr}
                    className={`relative border-r border-[#cbd5e1] dark:border-border/70 ${isDayToday
                      ? 'bg-[#00BBA7]/[0.03] dark:bg-[#00BBA7]/[0.06]'
                      : 'bg-card'
                      }`}
                  >
                    {/* Background grid lines for each 30-minute slot */}
                    {TIME_SLOTS.map((_, slotIndex) => (
                      <div
                        key={slotIndex}
                        style={{ height: `${SLOT_HEIGHT}px` }}
                        className="border-b border-[#e2e8f0] dark:border-border/40 hover:bg-muted/30 transition-colors"
                      />
                    ))}

                    {/* Schedule Event Blocks */}
                    {daySchedules.map((schedule) => {
                      const isHospitalDuty =
                        schedule.assignmentType === 'HOSPITAL_DUTY';
                      const isOvertime = Boolean(schedule.overtime);

                      // Calculate start and end in minutes
                      const startMin = timeToMinutes(schedule.shiftStartTime);
                      const endMin = timeToMinutes(schedule.shiftEndTime);

                      // Calculate top position and height
                      const topOffsetMinutes = Math.max(
                        0,
                        startMin - BASE_START_MINUTES
                      );
                      const durationMinutes = Math.max(30, endMin - startMin);

                      const topPx = (topOffsetMinutes / 30) * SLOT_HEIGHT;
                      const heightPx = (durationMinutes / 30) * SLOT_HEIGHT;

                      // Theme colors: Examination schedule uses the project primary color #00BBA7
                      let cardBg = 'bg-[#e6f8f6] dark:bg-[#00BBA7]/15';
                      let cardBorder =
                        'border-2 border-[#00BBA7] dark:border-[#00BBA7]';
                      let textColor = 'text-[#004d40] dark:text-emerald-100';

                      if (isHospitalDuty) {
                        // Pink / Rose style for Hospital Duty
                        cardBg = 'bg-[#ffe4e6] dark:bg-[#be123c]/20';
                        cardBorder =
                          'border-2 border-[#f43f5e] dark:border-[#fb7185]';
                        textColor = 'text-slate-900 dark:text-slate-100';
                      } else if (isOvertime) {
                        // Yellow / Amber style for Overtime
                        cardBg = 'bg-[#fef3c7] dark:bg-[#b45309]/20';
                        cardBorder =
                          'border-2 border-[#f59e0b] dark:border-[#fbbf24]';
                        textColor = 'text-slate-900 dark:text-slate-100';
                      }

                      return (
                        <div
                          key={schedule.scheduleId}
                          onClick={() => setSelectedSchedule(schedule)}
                          style={{
                            top: `${topPx + 2}px`,
                            height: `${Math.max(SLOT_HEIGHT - 4, heightPx - 4)}px`,
                            left: '3px',
                            right: '3px',
                          }}
                          role="button"
                          tabIndex={0}
                          title={`${schedule.shiftName} (${schedule.shiftCode || ''})`}
                          className={`absolute z-10 rounded-xs p-2 overflow-hidden flex flex-col justify-start text-left cursor-pointer transition-transform hover:scale-[1.01] hover:shadow-md select-none ${cardBg} ${cardBorder} ${textColor}`}
                        >
                          {/* Course/Shift Name */}
                          <div className="font-bold text-xs leading-tight truncate text-foreground">
                            {schedule.shiftName || 'Shift'}
                            {schedule.shiftCode
                              ? ` (${schedule.shiftCode})`
                              : ''}
                          </div>

                          {/* Group / Category */}
                          <div className="text-[11px] leading-tight mt-0.5 truncate opacity-90">
                            <span className="font-bold">Group:</span>{' '}
                            {isHospitalDuty ? 'Hospital Duty' : '01'}
                          </div>

                          {/* Room */}
                          <div className="text-[11px] leading-tight truncate opacity-90">
                            <span className="font-bold">Room:</span>{' '}
                            {schedule.roomNumber
                              ? `${schedule.roomNumber}`
                              : isHospitalDuty
                                ? 'Duty Area'
                                : 'Unassigned'}
                            {schedule.roomName ? ` - ${schedule.roomName}` : ''}
                          </div>

                          {/* Department */}
                          <div className="text-[11px] leading-tight truncate opacity-90">
                            <span className="font-bold">Dept:</span>{' '}
                            {schedule.departmentName || 'General'}
                          </div>

                          {/* Time with Clock and Arrow ➔ */}
                          <div
                            className={`text-[11px] font-semibold flex items-center gap-1 mt-1 truncate ${isHospitalDuty
                              ? 'text-rose-600 dark:text-rose-400'
                              : isOvertime
                                ? 'text-amber-700 dark:text-amber-400'
                                : 'text-[#008779] dark:text-[#00BBA7]'
                              }`}
                          >
                            <Clock className="w-3 h-3 shrink-0" />
                            <span>
                              {formatDisplayTime(schedule.shiftStartTime)} ➔{' '}
                              {formatDisplayTime(schedule.shiftEndTime)}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })}

              {/* Column 8: Right Time Column (Dark Teal) */}
              <div className="bg-[#00bba7] dark:bg-[#004d40] text-white select-none border-l border-[#005a50]">
                {TIME_SLOTS.map((slot, index) => (
                  <div
                    key={index}
                    style={{ height: `${SLOT_HEIGHT}px` }}
                    className="flex items-center justify-center text-xs font-bold border-b border-[#005a50]/60"
                  >
                    {slot.shortLabel}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Shift Detail Modal when clicked */}
      <DoctorScheduleDetailModal
        schedule={selectedSchedule}
        onClose={() => setSelectedSchedule(null)}
      />
    </div>
  );
}
