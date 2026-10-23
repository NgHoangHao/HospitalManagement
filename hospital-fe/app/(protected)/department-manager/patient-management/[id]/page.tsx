"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  UserX,
  AlertCircle,
  User,
  Phone,
  CalendarDays,
  Stethoscope,
  Building2,
  DoorOpen,
  Clock,
  FileText,
  Hash,
} from "lucide-react";

import { Sidebar } from "@/components/department-manager/layout/Sidebar";
import { DashboardHeader } from "@/components/department-manager/layout/Header";
import { Footer } from "@/components/department-manager/layout/Footer";
import { useDepartmentPatientQueue } from "@/features/department-manager/hooks/useDepartmentPatientQueue";
import { DepartmentPatientQueueItem } from "@/features/department-manager/types/patient-queue";

const PATIENTS_LIST_PATH = "/department-manager/patient-management";

function formatDateTime(value: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return `${String(date.getDate()).padStart(2, "0")}/${String(date.getMonth() + 1).padStart(2, "0")}/${date.getFullYear()} ${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}

function formatDate(value: string | null): string {
  if (!value) return "(Chưa cập nhật)";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return `${String(date.getDate()).padStart(2, "0")}/${String(date.getMonth() + 1).padStart(2, "0")}/${date.getFullYear()}`;
}

function formatGender(gender: string | null): string {
  if (!gender) return "(Chưa cập nhật)";
  const upper = gender.toUpperCase();
  if (upper === "MALE") return "Nam";
  if (upper === "FEMALE") return "Nữ";
  if (upper === "OTHER") return "Khác";
  return gender;
}

function ageFrom(dob: string | null): string {
  if (!dob) return "—";
  const date = new Date(dob);
  if (Number.isNaN(date.getTime())) return "—";
  const age = Math.floor((Date.now() - date.getTime()) / (365.25 * 24 * 60 * 60 * 1000));
  return age >= 0 ? `${age} tuổi` : "—";
}

function statusLabel(status: DepartmentPatientQueueItem["status"]): string {
  if (status === "BOOKED") return "Chờ khám";
  if (status === "COMPLETED") return "Đã khám";
  if (status === "LOCKED") return "Đang giữ chỗ";
  return status;
}

function InfoItem({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3 py-2.5 border-b border-border/60 last:border-0">
      <div className="mt-0.5 h-8 w-8 rounded-lg bg-secondary text-primary flex items-center justify-center shrink-0">
        <Icon className="h-4 w-4" />
      </div>
      <div className="min-w-0">
        <p className="text-[11px] font-medium text-muted-foreground">{label}</p>
        <p className="text-sm font-semibold text-foreground break-words">{value}</p>
      </div>
    </div>
  );
}

export default function PatientDetailPage() {
  const params = useParams();
  const patientId = (params?.id as string) || "";
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // A patient is reachable from this screen only through its appointments in the caller's
  // department, so the whole list is queried and filtered by patient id.
  const { data, isLoading, isError } = useDepartmentPatientQueue();

  const appointments = useMemo(
    () => (data ?? []).filter((item) => item.patientId === patientId),
    [data, patientId]
  );

  const patient = appointments[0];

  const orderedAppointments = useMemo(
    () =>
      [...appointments].sort(
        (a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime()
      ),
    [appointments]
  );

  const isLoadingState = isLoading;
  const notFound = !isLoading && !isError && !patient;

  return (
    <div className="min-h-screen bg-background font-sans antialiased text-foreground">
      <Sidebar
        className={`transition-transform duration-300 ease-in-out z-40 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      />

      <div className="lg:pl-64 flex flex-col min-h-screen">
        <DashboardHeader onMenuClick={() => setSidebarOpen(true)} />

        <main className="flex-1 p-4 sm:p-6 lg:p-7 max-w-[1600px] w-full mx-auto space-y-5 lg:space-y-6">
          {/* Breadcrumb & navigation */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Link
                href={PATIENTS_LIST_PATH}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-card text-foreground hover:bg-muted transition-colors"
                aria-label="Back to patients list"
              >
                <ArrowLeft className="h-4 w-4" />
              </Link>
              <div>
                <nav className="text-xs text-muted-foreground mb-0.5">
                  <Link href={PATIENTS_LIST_PATH} className="hover:text-primary">
                    Patients
                  </Link>{" "}
                  / <span className="text-foreground font-medium">Patient Details</span>
                </nav>
                <h1 className="text-xl sm:text-2xl font-bold text-foreground tracking-tight">
                  {isLoadingState ? "Loading..." : patient?.patientName ?? "Patient Overview"}
                </h1>
              </div>
            </div>
          </div>

          {isLoadingState ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-pulse">
              <div className="lg:col-span-4 h-64 rounded-2xl bg-card border border-border" />
              <div className="lg:col-span-8 h-96 rounded-2xl bg-card border border-border" />
            </div>
          ) : isError || notFound ? (
            <div className="rounded-2xl border border-border bg-card p-12 text-center space-y-4 shadow-xs max-w-lg mx-auto my-8">
              <div className="mx-auto h-16 w-16 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center">
                {isError ? <AlertCircle className="h-8 w-8" /> : <UserX className="h-8 w-8" />}
              </div>
              <div>
                <h2 className="font-bold text-xl text-foreground">
                  {isError ? "Không thể tải hồ sơ" : "Không tìm thấy bệnh nhân"}
                </h2>
                <p className="text-xs text-muted-foreground mt-1">
                  {isError
                    ? "Vui lòng kiểm tra kết nối và thử lại."
                    : "Bệnh nhân này không có lịch hẹn nào tại khoa của bạn."}
                </p>
              </div>
              <Link
                href={PATIENTS_LIST_PATH}
                className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-white hover:bg-primary/90"
              >
                <ArrowLeft className="h-4 w-4" />
                Quay lại danh sách
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Identity */}
              <div className="lg:col-span-4 space-y-6">
                <div className="rounded-2xl border border-border bg-card p-6 shadow-xs text-center space-y-3">
                  <div className="mx-auto h-24 w-24 rounded-full bg-secondary text-primary flex items-center justify-center text-2xl font-extrabold border-2 border-primary/20">
                    {(patient.patientName ?? "??")
                      .split(" ")
                      .filter(Boolean)
                      .map((part) => part[0])
                      .join("")
                      .substring(0, 2)
                      .toUpperCase()}
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-foreground">
                      {patient.patientName ?? "(Chưa có tên)"}
                    </h2>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {formatGender(patient.patientGender)} · {ageFrom(patient.patientDateOfBirth)}
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-[11px] font-semibold text-primary">
                    <Hash className="h-3.5 w-3.5" />
                    STT {patient.queueNumber ?? "—"}
                  </div>
                </div>

                <div className="rounded-2xl border border-border bg-card p-5 shadow-xs">
                  <h3 className="text-sm font-bold text-foreground mb-1">Thông tin liên hệ</h3>
                  <InfoItem icon={Phone} label="Số điện thoại" value={patient.patientPhone ?? "(Chưa cập nhật)"} />
                  <InfoItem icon={CalendarDays} label="Ngày sinh" value={formatDate(patient.patientDateOfBirth)} />
                  <InfoItem icon={User} label="Mã bệnh nhân" value={patient.patientId} />
                </div>
              </div>

              {/* Appointment context */}
              <div className="lg:col-span-8 space-y-6">
                <div className="rounded-2xl border border-border bg-card p-6 shadow-xs">
                  <h3 className="text-sm font-bold text-foreground mb-2 flex items-center gap-2">
                    <Clock className="h-4 w-4 text-primary" />
                    Lịch hẹn gần nhất
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6">
                    <InfoItem icon={Building2} label="Khoa" value={patient.departmentName} />
                    <InfoItem icon={Stethoscope} label="Bác sĩ" value={patient.doctorName ?? "—"} />
                    <InfoItem icon={CalendarDays} label="Thời gian" value={formatDateTime(patient.startTime)} />
                    <InfoItem icon={DoorOpen} label="Phòng" value={patient.roomNumber ?? "Chưa xếp phòng"} />
                    <InfoItem icon={User} label="Trạng thái" value={statusLabel(patient.status)} />
                    <InfoItem icon={FileText} label="Lý do khám" value={patient.reason ?? "(Không ghi lý do)"} />
                  </div>
                </div>

                <div className="rounded-2xl border border-border bg-card p-6 shadow-xs">
                  <h3 className="text-sm font-bold text-foreground mb-3 flex items-center gap-2">
                    <CalendarDays className="h-4 w-4 text-primary" />
                    Lịch sử khám tại khoa ({orderedAppointments.length})
                  </h3>
                  {orderedAppointments.length === 0 ? (
                    <p className="text-xs text-muted-foreground">Chưa có lịch hẹn.</p>
                  ) : (
                    <div className="space-y-2">
                      {orderedAppointments.map((item) => (
                        <div
                          key={item.appointmentId}
                          className="flex items-center justify-between gap-3 rounded-xl border border-border/60 bg-muted/20 px-3 py-2"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="inline-flex items-center justify-center h-6 w-6 rounded-md bg-secondary text-primary text-[11px] font-bold shrink-0">
                              {item.queueNumber ?? "—"}
                            </span>
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-foreground">
                                {formatDateTime(item.startTime)}
                              </p>
                              <p className="text-[11px] text-muted-foreground truncate">
                                {item.doctorName ?? "—"} · {item.roomNumber ?? "Chưa xếp phòng"}
                              </p>
                            </div>
                          </div>
                          <span className="text-[11px] font-semibold text-muted-foreground shrink-0">
                            {statusLabel(item.status)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="rounded-2xl border border-border bg-card p-4 shadow-xs">
                  <p className="text-xs text-muted-foreground">
                    Chẩn đoán, đơn thuốc và kết quả xét nghiệm sẽ hiển thị sau khi bác sĩ hoàn tất
                    buổi khám và ghi hồ sơ bệnh án.
                  </p>
                </div>
              </div>
            </div>
          )}

          <Footer />
        </main>
      </div>
    </div>
  );
}
