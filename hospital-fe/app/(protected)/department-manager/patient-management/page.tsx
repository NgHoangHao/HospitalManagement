"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { AxiosError } from "axios";
import {
  Users,
  RefreshCw,
  CalendarDays,
  Clock,
  Hash,
  Stethoscope,
  DoorOpen,
  ShieldAlert,
  ChevronRight,
  Phone,
} from "lucide-react";

import { Sidebar } from "@/components/department-manager/layout/Sidebar";
import { DashboardHeader } from "@/components/department-manager/layout/Header";
import { Footer } from "@/components/department-manager/layout/Footer";
import { useDepartmentPatientQueue } from "@/features/department-manager/hooks/useDepartmentPatientQueue";
import { useCurrentUser } from "@/features/auth/hooks/use-current-user";
import { DepartmentPatientQueueItem } from "@/features/department-manager/types/patient-queue";

function todayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatTime(value: string): string {
  if (!value) return "—";
  // ISO local date-time from the backend: 2026-10-23T09:15:00
  const timePart = value.includes("T") ? value.split("T")[1] : value;
  return timePart.slice(0, 5);
}

function calculateAge(dateOfBirth: string | null): number | null {
  if (!dateOfBirth) return null;
  const dob = new Date(dateOfBirth);
  if (Number.isNaN(dob.getTime())) return null;
  const diff = Date.now() - dob.getTime();
  const age = Math.floor(diff / (365.25 * 24 * 60 * 60 * 1000));
  return age >= 0 ? age : null;
}

function formatGender(gender: string | null): string {
  if (!gender) return "—";
  const upper = gender.toUpperCase();
  if (upper === "MALE") return "Nam";
  if (upper === "FEMALE") return "Nữ";
  if (upper === "OTHER") return "Khác";
  return gender;
}

function statusBadge(status: DepartmentPatientQueueItem["status"]) {
  switch (status) {
    case "BOOKED":
      return { label: "Chờ khám", className: "bg-amber-50 text-amber-700 border-amber-200" };
    case "COMPLETED":
      return { label: "Đã khám", className: "bg-emerald-50 text-emerald-700 border-emerald-200" };
    case "LOCKED":
      return { label: "Đang giữ chỗ", className: "bg-slate-100 text-slate-600 border-slate-200" };
    default:
      return { label: status, className: "bg-muted text-muted-foreground border-border" };
  }
}

export default function PatientManagementPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [date, setDate] = useState<string>(todayIso());

  const { data: currentUser } = useCurrentUser();
  const departmentName = currentUser?.data?.departmentName ?? null;

  const { data, isLoading, isError, error, refetch, isFetching } =
    useDepartmentPatientQueue(date);

  const patients = useMemo(() => data ?? [], [data]);

  const stats = useMemo(() => {
    const waiting = patients.filter((p) => p.status === "BOOKED").length;
    const done = patients.filter((p) => p.status === "COMPLETED").length;
    const doctors = new Set(patients.map((p) => p.doctorName).filter(Boolean));
    return { waiting, done, doctors: doctors.size };
  }, [patients]);

  const axiosError = error as AxiosError<{ message?: string }> | null;
  const isForbidden = axiosError?.response?.status === 403;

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
                <span className="font-semibold text-primary">Patients</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-foreground tracking-tight flex items-center gap-2.5">
                <Users className="h-6 w-6 text-primary" />
                <span>Patient Queue</span>
              </h1>
              <p className="text-xs text-muted-foreground mt-1">
                Bệnh nhân đã đặt lịch khám tại khoa{departmentName ? ` ${departmentName}` : ""}.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="rounded-xl border border-border bg-card px-3 py-2 text-xs font-semibold text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 cursor-pointer"
                aria-label="Chọn ngày"
              />
              <button
                onClick={() => refetch()}
                disabled={isFetching}
                className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90 transition-colors cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${isFetching ? "animate-spin" : ""}`} />
                <span>Refresh</span>
              </button>
            </div>
          </div>

          {isForbidden ? (
            <div className="rounded-2xl border border-border bg-card p-12 text-center space-y-3 shadow-xs">
              <div className="mx-auto h-16 w-16 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center">
                <ShieldAlert className="h-8 w-8" />
              </div>
              <h3 className="font-bold text-lg">Không thể xem danh sách bệnh nhân</h3>
              <p className="text-xs text-muted-foreground max-w-md mx-auto">
                {axiosError?.response?.data?.message ||
                  "Tài khoản của bạn chưa được gán vào khoa nào."}
              </p>
            </div>
          ) : isError ? (
            <div className="rounded-2xl border border-border bg-card p-12 text-center space-y-3 shadow-xs">
              <h3 className="font-bold text-lg">Không thể tải danh sách</h3>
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
                  { label: "Tổng bệnh nhân", value: patients.length, icon: Users },
                  { label: "Chờ khám", value: stats.waiting, icon: Clock },
                  { label: "Đã khám", value: stats.done, icon: CalendarDays },
                  { label: "Bác sĩ có lịch", value: stats.doctors, icon: Stethoscope },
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

              {/* Table */}
              <div className="rounded-2xl border border-border bg-card shadow-xs overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead>
                      <tr className="border-b border-border bg-muted/30 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                        <th className="px-4 py-3.5 w-16">STT</th>
                        <th className="px-4 py-3.5">Bệnh nhân</th>
                        <th className="px-4 py-3.5 hidden md:table-cell">Giới tính / Tuổi</th>
                        <th className="px-4 py-3.5 hidden lg:table-cell">Liên hệ</th>
                        <th className="px-4 py-3.5">Giờ hẹn</th>
                        <th className="px-4 py-3.5">Bác sĩ</th>
                        <th className="px-4 py-3.5 hidden xl:table-cell">Phòng</th>
                        <th className="px-4 py-3.5">Trạng thái</th>
                        <th className="px-4 py-3.5 w-10" />
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {isLoading ? (
                        [...Array(5)].map((_, i) => (
                          <tr key={i}>
                            {[...Array(9)].map((__, j) => (
                              <td key={j} className="px-4 py-3">
                                <div className="h-4 rounded bg-muted animate-pulse" />
                              </td>
                            ))}
                          </tr>
                        ))
                      ) : patients.length === 0 ? (
                        <tr>
                          <td colSpan={9} className="px-4 py-16 text-center">
                            <div className="mx-auto h-14 w-14 rounded-full bg-secondary text-primary flex items-center justify-center mb-3">
                              <Users className="h-7 w-7" />
                            </div>
                            <h3 className="font-bold text-sm text-foreground">Chưa có bệnh nhân</h3>
                            <p className="text-xs text-muted-foreground mt-1 max-w-md mx-auto">
                              Chưa có bệnh nhân nào đặt lịch khám tại khoa vào ngày đã chọn.
                              Bệnh nhân chỉ xuất hiện sau khi đặt lịch và thanh toán thành công.
                            </p>
                          </td>
                        </tr>
                      ) : (
                        patients.map((item) => {
                          const badge = statusBadge(item.status);
                          const age = calculateAge(item.patientDateOfBirth);
                          return (
                            <tr key={item.appointmentId} className="hover:bg-muted/30 transition-colors">
                              <td className="px-4 py-3">
                                <span className="inline-flex items-center justify-center h-8 w-8 rounded-lg bg-secondary text-primary text-sm font-extrabold">
                                  {item.queueNumber ?? <Hash className="h-4 w-4" />}
                                </span>
                              </td>
                              <td className="px-4 py-3">
                                <p className="font-semibold text-foreground">
                                  {item.patientName ?? "(Chưa có tên)"}
                                </p>
                                {item.reason && (
                                  <p className="text-[11px] text-muted-foreground truncate max-w-[220px]">
                                    {item.reason}
                                  </p>
                                )}
                              </td>
                              <td className="px-4 py-3 hidden md:table-cell text-xs text-muted-foreground">
                                {formatGender(item.patientGender)}
                                {age !== null ? ` · ${age} tuổi` : ""}
                              </td>
                              <td className="px-4 py-3 hidden lg:table-cell">
                                <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                                  <Phone className="h-3 w-3" />
                                  {item.patientPhone ?? "—"}
                                </span>
                              </td>
                              <td className="px-4 py-3 text-xs font-semibold text-foreground">
                                {formatTime(item.startTime)}
                                <span className="text-muted-foreground font-normal">
                                  {" – "}
                                  {formatTime(item.endTime)}
                                </span>
                              </td>
                              <td className="px-4 py-3 text-xs text-foreground">
                                <span className="inline-flex items-center gap-1.5">
                                  <Stethoscope className="h-3 w-3 text-primary" />
                                  {item.doctorName ?? "—"}
                                </span>
                              </td>
                              <td className="px-4 py-3 hidden xl:table-cell text-xs text-muted-foreground">
                                <span className="inline-flex items-center gap-1.5">
                                  <DoorOpen className="h-3 w-3" />
                                  {item.roomNumber ?? "—"}
                                </span>
                              </td>
                              <td className="px-4 py-3">
                                <span
                                  className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold ${badge.className}`}
                                >
                                  {badge.label}
                                </span>
                              </td>
                              <td className="px-4 py-3">
                                <Link
                                  href={`/department-manager/patient-management/${item.patientId}`}
                                  className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-primary transition-colors"
                                  aria-label="View patient"
                                >
                                  <ChevronRight className="h-4 w-4" />
                                </Link>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          <Footer />
        </main>
      </div>
    </div>
  );
}
