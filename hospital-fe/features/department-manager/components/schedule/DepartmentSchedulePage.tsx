"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { AxiosError } from "axios";
import {
  CalendarDays,
  CalendarCog,
  ChevronLeft,
  ChevronRight,
  Building2,
  Clock,
  Stethoscope,
  RefreshCw,
  ShieldAlert,
  DoorOpen,
} from "lucide-react";

import { DepartmentManagerPageShell } from "@/features/department-manager/components/layout/DepartmentManagerPageShell";
import { useDepartmentSchedules } from "@/features/department-manager/hooks/useDepartmentSchedules";
import { useCurrentUser } from "@/features/auth/hooks/use-current-user";
import { ScheduleAssignment } from "@/features/department-manager/types/schedule";

const WEEKDAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

// ─── Pure date helpers (no side-effects, stable references) ───────────────────

function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Monday-based start of the week containing `date`. */
function startOfWeek(date: Date): Date {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = copy.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  copy.setDate(copy.getDate() + diff);
  return copy;
}

function addDays(date: Date, days: number): Date {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  copy.setDate(copy.getDate() + days);
  return copy;
}

function formatTime(value: string): string {
  if (!value) return "";
  return value.slice(0, 5);
}

/** Returns a stable Tailwind class string based on shift name. */
function shiftAccent(shiftName: string): string {
  const name = shiftName.toLowerCase();
  if (name.includes("sáng") || name.includes("morning"))
    return "bg-amber-50 border-amber-200 text-amber-900";
  if (name.includes("chiều") || name.includes("afternoon"))
    return "bg-sky-50 border-sky-200 text-sky-900";
  return "bg-indigo-50 border-indigo-200 text-indigo-900";
}

// ─── Component ────────────────────────────────────────────────────────────────

export function DepartmentSchedulePage() {
  const [weekStart, setWeekStart] = useState<Date>(() =>
    startOfWeek(new Date())
  );

  const { data: currentUser } = useCurrentUser();
  const departmentName = currentUser?.data?.departmentName ?? null;

  const weekEnd = addDays(weekStart, 6);
  const startDate = toIsoDate(weekStart);
  const endDate = toIsoDate(weekEnd);

  const { data, isLoading, isError, error, refetch, isFetching } =
    useDepartmentSchedules(startDate, endDate);

  // Filter to PUBLISHED shifts only and memoize to avoid re-derivation on
  // every render cycle triggered by parent state changes.
  const schedules = useMemo(() => {
    const raw = data ?? [];
    return raw
      .map((item) => ({
        ...item,
        status: "PUBLISHED" as const,
        doctors: item.doctors.filter((doctor) => doctor.status === "PUBLISHED"),
      }))
      .filter((item) => item.doctors.length > 0);
  }, [data]);

  // Derive aggregated stats inside a single useMemo to avoid three separate
  // top-level computations on each render.
  const { byDay, totalShifts, totalHours, uniqueDoctorCount, uniqueRoomCount } =
    useMemo(() => {
      const map = new Map<string, ScheduleAssignment[]>();
      for (let i = 0; i < 7; i++)
        map.set(toIsoDate(addDays(weekStart, i)), []);

      let minutesSum = 0;
      const doctorNames = new Set<string>();
      const roomNames = new Set<string>();

      schedules.forEach((item) => {
        const bucket = map.get(item.workDate);
        if (bucket) bucket.push(item);

        item.doctors.forEach((d) => {
          minutesSum += d.workingMinutes ?? 0;
          doctorNames.add(d.doctorName);
        });
        if (item.roomName) roomNames.add(item.roomName);
      });

      map.forEach((items) =>
        items.sort(
          (a, b) =>
            a.shiftName.localeCompare(b.shiftName) ||
            a.startTime.localeCompare(b.startTime)
        )
      );

      return {
        byDay: map,
        totalShifts: schedules.length,
        totalHours: Math.round(minutesSum / 60),
        uniqueDoctorCount: doctorNames.size,
        uniqueRoomCount: roomNames.size,
      };
    }, [schedules, weekStart]);

  // Memoize the week label — it only depends on the two boundary dates.
  const weekLabel = useMemo(
    () =>
      `${weekStart.toLocaleDateString("vi-VN", {
        day: "2-digit",
        month: "short",
      })} – ${weekEnd.toLocaleDateString("vi-VN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })}`,
    [weekStart, weekEnd]
  );

  const axiosError = error as AxiosError<{ message?: string }> | null;
  const isForbidden = axiosError?.response?.status === 403;

  const todayIso = toIsoDate(new Date());

  // ── Stats card data ──────────────────────────────────────────────────────
  const stats = [
    { label: "Shifts this week", value: totalShifts, icon: CalendarDays },
    { label: "Working hours", value: `${totalHours}h`, icon: Clock },
    { label: "Doctors on duty", value: uniqueDoctorCount, icon: Stethoscope },
    { label: "Rooms used", value: uniqueRoomCount, icon: DoorOpen },
  ] as const;

  return (
    <DepartmentManagerPageShell>
      {/* ── Page header ─────────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          {/* Breadcrumb */}
          <nav aria-label="Breadcrumb">
            <ol className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1 list-none p-0 m-0">
              <li>Dashboard</li>
              <li aria-hidden="true">/</li>
              <li className="font-semibold text-primary" aria-current="page">
                Schedule
              </li>
            </ol>
          </nav>

          <h1 className="text-xl sm:text-2xl font-extrabold text-foreground tracking-tight flex items-center gap-2.5">
            <CalendarDays className="h-6 w-6 text-primary" aria-hidden="true" />
            <span>Doctor Schedule</span>
          </h1>

          {departmentName && (
            <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1.5">
              <Building2 className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
              <span>{departmentName}</span>
            </p>
          )}
        </div>

        {/* ── Week navigation ─────────────────────────────────────────── */}
        <div className="flex items-center gap-2" role="group" aria-label="Week navigation">
          <button
            type="button"
            onClick={() => setWeekStart((d) => addDays(d, -7))}
            className="p-2 rounded-xl border border-border bg-card hover:bg-muted transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label="Previous week"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => setWeekStart(startOfWeek(new Date()))}
            className="px-3 py-2 rounded-xl border border-border bg-card text-xs font-semibold hover:bg-muted transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label="Go to current week"
          >
            Today
          </button>

          <button
            type="button"
            onClick={() => setWeekStart((d) => addDays(d, 7))}
            className="p-2 rounded-xl border border-border bg-card hover:bg-muted transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label="Next week"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-border bg-card text-foreground text-xs font-semibold hover:bg-muted transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label={isFetching ? "Refreshing schedule…" : "Refresh schedule"}
          >
            <RefreshCw
              className={`h-3.5 w-3.5 motion-safe:${isFetching ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            <span>{isFetching ? "Refreshing…" : "Refresh"}</span>
          </button>

          <Link
            href="/department-manager/schedule-generation"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90 transition-colors shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <CalendarCog className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Schedule Generation</span>
          </Link>
        </div>
      </div>

      {/* ── Week label ─────────────────────────────────────────────────────── */}
      <p className="text-sm font-bold text-foreground" aria-live="polite">
        {weekLabel}
      </p>

      {/* ── 403 / Error / Content ──────────────────────────────────────────── */}
      {isForbidden ? (
        <div
          role="alert"
          className="rounded-2xl border border-border bg-card p-12 text-center space-y-3 shadow-xs"
        >
          <div className="mx-auto h-16 w-16 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center">
            <ShieldAlert className="h-8 w-8" aria-hidden="true" />
          </div>
          <h3 className="font-bold text-lg">Unable to view duty schedule</h3>
          <p className="text-xs text-muted-foreground max-w-md mx-auto">
            {axiosError?.response?.data?.message ||
              "Your account is not assigned to any department."}
          </p>
        </div>
      ) : isError ? (
        <div
          role="alert"
          className="rounded-2xl border border-border bg-card p-12 text-center space-y-3 shadow-xs"
        >
          <h3 className="font-bold text-lg">Unable to load duty schedule</h3>
          <p className="text-xs text-muted-foreground">
            {axiosError?.response?.data?.message ||
              "Please check your connection and try again."}
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-primary/90 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Retry
          </button>
        </div>
      ) : (
        <>
          {/* ── KPI stats ─────────────────────────────────────────────── */}
          <div
            className="grid grid-cols-2 lg:grid-cols-4 gap-4"
            aria-label="Weekly schedule statistics"
          >
            {stats.map((stat) => (
              <article
                key={stat.label}
                className="rounded-2xl border border-border bg-card p-4 shadow-xs"
              >
                <div className="flex items-center gap-2 text-muted-foreground mb-1">
                  <stat.icon
                    className="h-3.5 w-3.5 text-primary"
                    aria-hidden="true"
                  />
                  <span className="text-[11px] font-medium">{stat.label}</span>
                </div>
                <p className="text-2xl font-extrabold text-foreground">
                  {isLoading ? (
                    <span
                      className="inline-block w-10 h-6 rounded bg-muted motion-safe:animate-pulse"
                      aria-hidden="true"
                    />
                  ) : (
                    stat.value
                  )}
                </p>
              </article>
            ))}
          </div>

          {/* ── Week grid ─────────────────────────────────────────────── */}
          <div
            className="grid grid-cols-1 md:grid-cols-7 gap-3"
            role="grid"
            aria-label="Weekly schedule"
            aria-busy={isLoading}
          >
            {WEEKDAY_LABELS.map((label, index) => {
              const day = addDays(weekStart, index);
              const iso = toIsoDate(day);
              const items = byDay.get(iso) ?? [];
              const isToday = iso === todayIso;

              return (
                <div
                  key={iso}
                  role="gridcell"
                  aria-label={`${label}, ${day.toLocaleDateString("en-US", { month: "long", day: "numeric" })}`}
                  className={`rounded-2xl border bg-card shadow-xs flex flex-col min-h-[160px] ${
                    isToday
                      ? "border-primary ring-1 ring-primary/20"
                      : "border-border"
                  }`}
                >
                  {/* Day header */}
                  <div className="px-3 py-2 border-b border-border/60 flex items-center justify-between">
                    <span
                      className={`text-[11px] font-bold ${
                        isToday ? "text-primary" : "text-muted-foreground"
                      }`}
                    >
                      {label}
                    </span>
                    <span
                      className={`text-xs font-bold ${
                        isToday ? "text-primary" : "text-foreground"
                      }`}
                    >
                      {day.getDate()}
                    </span>
                  </div>

                  {/* Day content */}
                  <div className="p-2 space-y-2 flex-1">
                    {isLoading ? (
                      /* Skeleton placeholders — hidden from AT via aria-hidden */
                      <div
                        className="space-y-2"
                        aria-hidden="true"
                      >
                        <div className="h-12 rounded-lg bg-muted motion-safe:animate-pulse" />
                        <div className="h-12 rounded-lg bg-muted motion-safe:animate-pulse" />
                      </div>
                    ) : items.length === 0 ? (
                      <p className="text-[10px] text-muted-foreground text-center pt-4">
                        No shifts
                      </p>
                    ) : (
                      items.map((item) => (
                        <div
                          key={`${item.roomId}-${item.shiftId}-${item.workDate}`}
                          className={`rounded-lg border p-2 space-y-1 ${shiftAccent(item.shiftName)}`}
                        >
                          {/* Shift name + time */}
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-[10px] font-bold">
                              {item.shiftName}
                            </span>
                            <span className="text-[9px] font-medium opacity-80">
                              {formatTime(item.startTime)}–
                              {formatTime(item.endTime)}
                            </span>
                          </div>

                          {/* Room */}
                          <div className="flex items-center gap-1 text-[9px] opacity-80">
                            <DoorOpen
                              className="h-2.5 w-2.5 shrink-0"
                              aria-hidden="true"
                            />
                            <span className="truncate">
                              {item.roomName ?? "No room assigned"}
                            </span>
                          </div>

                          {/* Doctor list — semantic <ul> with CSS bullets */}
                          <ul
                            className="space-y-0.5 list-disc list-inside"
                            aria-label="Doctors"
                          >
                            {item.doctors.map((doctor) => (
                              <li
                                key={doctor.scheduleAssignmentId}
                                className="text-[10px] font-medium truncate"
                              >
                                {doctor.doctorName}
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* ── Empty state ───────────────────────────────────────────── */}
          {!isLoading && totalShifts === 0 && (
            <div className="rounded-2xl border border-border bg-card p-8 text-center shadow-xs space-y-3">
              <CalendarDays
                className="h-10 w-10 text-muted-foreground mx-auto"
                aria-hidden="true"
              />
              <div>
                <h3 className="font-bold text-sm">
                  No published duty schedule this week
                </h3>
                <p className="text-xs text-muted-foreground mt-1 max-w-md mx-auto">
                  Only published duty schedules appear here. Generate and
                  publish a monthly schedule for your department in Schedule
                  Generation.
                </p>
              </div>
              <Link
                href="/department-manager/schedule-generation"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90 transition-colors shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <CalendarCog className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Manage Schedule Generation</span>
              </Link>
            </div>
          )}
        </>
      )}
    </DepartmentManagerPageShell>
  );
}
