"use client";

import React, { useMemo, useState } from "react";
import { AxiosError } from "axios";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Building2,
  Clock,
  Stethoscope,
  RefreshCw,
  ShieldAlert,
  DoorOpen,
} from "lucide-react";

import { Sidebar } from "@/components/department-manager/layout/Sidebar";
import { DashboardHeader } from "@/components/department-manager/layout/Header";
import { Footer } from "@/components/department-manager/layout/Footer";
import { useDepartmentSchedules } from "@/features/department-manager/hooks/useDepartmentSchedules";
import { useCurrentUser } from "@/features/auth/hooks/use-current-user";
import { ScheduleAssignment } from "@/features/department-manager/types/schedule";

const WEEKDAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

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

function shiftAccent(shiftName: string): string {
  const name = shiftName.toLowerCase();
  if (name.includes("sáng") || name.includes("morning")) return "bg-amber-50 border-amber-200 text-amber-900";
  if (name.includes("chiều") || name.includes("afternoon")) return "bg-sky-50 border-sky-200 text-sky-900";
  return "bg-indigo-50 border-indigo-200 text-indigo-900";
}

export default function DepartmentSchedulePage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [weekStart, setWeekStart] = useState<Date>(() => startOfWeek(new Date()));

  const { data: currentUser } = useCurrentUser();
  const departmentName = currentUser?.data?.departmentName ?? null;

  const weekEnd = addDays(weekStart, 6);
  const startDate = toIsoDate(weekStart);
  const endDate = toIsoDate(weekEnd);

  const { data, isLoading, isError, error, refetch, isFetching } =
    useDepartmentSchedules(startDate, endDate);

  const schedules = useMemo(() => data ?? [], [data]);

  const byDay = useMemo(() => {
    const map = new Map<string, ScheduleAssignment[]>();
    for (let i = 0; i < 7; i++) map.set(toIsoDate(addDays(weekStart, i)), []);
    schedules.forEach((item) => {
      const bucket = map.get(item.workDate);
      if (bucket) bucket.push(item);
    });
    map.forEach((items) =>
      items.sort((a, b) => a.shiftName.localeCompare(b.shiftName) || a.startTime.localeCompare(b.startTime))
    );
    return map;
  }, [schedules, weekStart]);

  const totalShifts = schedules.length;
  const totalHours = Math.round(
    schedules.reduce(
      (sum, item) => sum + item.doctors.reduce((s, d) => s + (d.workingMinutes ?? 0), 0),
      0
    ) / 60
  );
  const doctorNames = new Set(
    schedules.flatMap((item) => item.doctors.map((d) => d.doctorName))
  );
  const roomNames = new Set(schedules.map((item) => item.roomName).filter(Boolean));

  const axiosError = error as AxiosError<{ message?: string }> | null;
  const isForbidden = axiosError?.response?.status === 403;

  const weekLabel = `${weekStart.toLocaleDateString("vi-VN", { day: "2-digit", month: "short" })} – ${weekEnd.toLocaleDateString("vi-VN", { day: "2-digit", month: "short", year: "numeric" })}`;

  return (
    <div className="min-h-screen bg-background font-sans antialiased text-foreground">
      <Sidebar
        className={`transition-transform duration-300 ease-in-out z-40 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      />

      <div className="lg:pl-64 flex flex-col min-h-screen">
        <DashboardHeader onMenuClick={() => setSidebarOpen(true)} />

        <main className="flex-1 p-4 sm:p-6 lg:p-7 max-w-[1600px] w-full mx-auto space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
                <span>Dashboard</span>
                <span>/</span>
                <span className="font-semibold text-primary">Schedule</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-foreground tracking-tight flex items-center gap-2.5">
                <CalendarDays className="h-6 w-6 text-primary" />
                <span>Doctor Schedule</span>
              </h1>
              {departmentName && (
                <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1.5">
                  <Building2 className="h-3.5 w-3.5 text-primary" />
                  <span>{departmentName}</span>
                </p>
              )}
            </div>

            {/* Week navigation */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setWeekStart((d) => addDays(d, -7))}
                className="p-2 rounded-xl border border-border bg-card hover:bg-muted transition-colors cursor-pointer"
                aria-label="Previous week"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={() => setWeekStart(startOfWeek(new Date()))}
                className="px-3 py-2 rounded-xl border border-border bg-card text-xs font-semibold hover:bg-muted transition-colors cursor-pointer"
              >
                Today
              </button>
              <button
                onClick={() => setWeekStart((d) => addDays(d, 7))}
                className="p-2 rounded-xl border border-border bg-card hover:bg-muted transition-colors cursor-pointer"
                aria-label="Next week"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
              <button
                onClick={() => refetch()}
                disabled={isFetching}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90 transition-colors cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${isFetching ? "animate-spin" : ""}`} />
                <span>Refresh</span>
              </button>
            </div>
          </div>

          <p className="text-sm font-bold text-foreground">{weekLabel}</p>

          {isForbidden ? (
            <div className="rounded-2xl border border-border bg-card p-12 text-center space-y-3 shadow-xs">
              <div className="mx-auto h-16 w-16 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center">
                <ShieldAlert className="h-8 w-8" />
              </div>
              <h3 className="font-bold text-lg">Không thể xem lịch trực</h3>
              <p className="text-xs text-muted-foreground max-w-md mx-auto">
                {axiosError?.response?.data?.message ||
                  "Tài khoản của bạn chưa được gán vào khoa nào."}
              </p>
            </div>
          ) : isError ? (
            <div className="rounded-2xl border border-border bg-card p-12 text-center space-y-3 shadow-xs">
              <h3 className="font-bold text-lg">Không thể tải lịch trực</h3>
              <p className="text-xs text-muted-foreground">
                {axiosError?.response?.data?.message || "Vui lòng kiểm tra kết nối và thử lại."}
              </p>
              <button
                onClick={() => refetch()}
                className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-primary/90 cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" /> Thử lại
              </button>
            </div>
          ) : (
            <>
              {/* Stats */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: "Ca trong tuần", value: totalShifts, icon: CalendarDays },
                  { label: "Giờ công", value: `${totalHours}h`, icon: Clock },
                  { label: "Bác sĩ trực", value: doctorNames.size, icon: Stethoscope },
                  { label: "Phòng sử dụng", value: roomNames.size, icon: DoorOpen },
                ].map((stat) => (
                  <div key={stat.label} className="rounded-2xl border border-border bg-card p-4 shadow-xs">
                    <div className="flex items-center gap-2 text-muted-foreground mb-1">
                      <stat.icon className="h-3.5 w-3.5 text-primary" />
                      <span className="text-[11px] font-medium">{stat.label}</span>
                    </div>
                    <p className="text-2xl font-extrabold text-foreground">
                      {isLoading ? "—" : stat.value}
                    </p>
                  </div>
                ))}
              </div>

              {/* Week grid */}
              <div className="grid grid-cols-1 md:grid-cols-7 gap-3">
                {WEEKDAY_LABELS.map((label, index) => {
                  const day = addDays(weekStart, index);
                  const iso = toIsoDate(day);
                  const items = byDay.get(iso) ?? [];
                  const isToday = iso === toIsoDate(new Date());

                  return (
                    <div
                      key={iso}
                      className={`rounded-2xl border bg-card shadow-xs flex flex-col min-h-[160px] ${
                        isToday ? "border-primary ring-1 ring-primary/20" : "border-border"
                      }`}
                    >
                      <div className="px-3 py-2 border-b border-border/60 flex items-center justify-between">
                        <span className={`text-[11px] font-bold ${isToday ? "text-primary" : "text-muted-foreground"}`}>
                          {label}
                        </span>
                        <span className={`text-xs font-bold ${isToday ? "text-primary" : "text-foreground"}`}>
                          {day.getDate()}
                        </span>
                      </div>

                      <div className="p-2 space-y-2 flex-1">
                        {isLoading ? (
                          <div className="space-y-2">
                            <div className="h-12 rounded-lg bg-muted animate-pulse" />
                            <div className="h-12 rounded-lg bg-muted animate-pulse" />
                          </div>
                        ) : items.length === 0 ? (
                          <p className="text-[10px] text-muted-foreground text-center pt-4">Không có ca</p>
                        ) : (
                          items.map((item) => (
                            <div
                              key={`${item.roomId}-${item.shiftId}-${item.workDate}`}
                              className={`rounded-lg border p-2 space-y-1 ${shiftAccent(item.shiftName)}`}
                            >
                              <div className="flex items-center justify-between gap-1">
                                <span className="text-[10px] font-bold">{item.shiftName}</span>
                                <span className="text-[9px] font-medium opacity-80">
                                  {formatTime(item.startTime)}–{formatTime(item.endTime)}
                                </span>
                              </div>
                              <div className="flex items-center gap-1 text-[9px] opacity-80">
                                <DoorOpen className="h-2.5 w-2.5 shrink-0" />
                                <span className="truncate">{item.roomName ?? "Chưa xếp phòng"}</span>
                              </div>
                              <ul className="space-y-0.5">
                                {item.doctors.map((doctor) => (
                                  <li key={doctor.scheduleAssignmentId} className="text-[10px] font-medium truncate">
                                    • {doctor.doctorName}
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

              {!isLoading && totalShifts === 0 && (
                <div className="rounded-2xl border border-border bg-card p-8 text-center shadow-xs">
                  <CalendarDays className="h-10 w-10 text-muted-foreground mx-auto mb-2" />
                  <h3 className="font-bold text-sm">Tuần này chưa có lịch trực</h3>
                  <p className="text-xs text-muted-foreground mt-1">
                    Lịch do hệ thống sinh theo tháng. Chọn tuần khác hoặc liên hệ quản trị viên để sinh lịch.
                  </p>
                </div>
              )}
            </>
          )}

          <Footer />
        </main>
      </div>
    </div>
  );
}
