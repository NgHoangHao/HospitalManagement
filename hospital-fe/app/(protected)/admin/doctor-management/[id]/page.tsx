"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { AxiosError } from "axios";
import { Sidebar } from "@/components/auth/layout/Sidebar";
import { useSidebarStore } from "@/stores/sidebar-store";
import { DashboardHeader } from "@/components/auth/layout/DashboardHeader";
import { Footer } from "@/components/auth/layout/Footer";

import { DoctorProfileHero } from "@/components/doctors/DoctorProfileHero";
import { AppointmentScheduleWidget } from "@/components/doctors/AppointmentScheduleWidget";
import { DoctorAboutCard } from "@/components/doctors/DoctorAboutCard";
import { PatientOverviewChart } from "@/components/doctors/PatientOverviewChart";
import { DoctorPatientsTable } from "@/components/doctors/DoctorPatientsTable";
import { DoctorPerformanceGauge } from "@/components/doctors/DoctorPerformanceGauge";
import { DoctorStatTile } from "@/components/doctors/DoctorStatTile";
import { DoctorFeedbackList } from "@/components/doctors/DoctorFeedbackList";
import { EditDoctorModal } from "@/components/doctors/EditDoctorModal";
import { DeactivateDoctorModal } from "@/components/doctors/DeactivateDoctorModal";
import { ActivateDoctorModal } from "@/components/doctors/ActivateDoctorModal";

import { getDoctorById } from "@/features/admin/services/doctor.service";
import { DoctorDetail } from "@/features/admin/types/doctor";
import {
  ChevronLeft,
  Calendar,
  Users,
  AlertCircle,
  ArrowLeft,
  RefreshCw,
  ShieldAlert,
  AlertTriangle,
  Edit3,
  UserRoundX,
  UserCheck,
} from "lucide-react";

interface ErrorState {
  status?: number;
  title: string;
  message: string;
  isNotFound?: boolean;
  isForbidden?: boolean;
}

export default function DoctorDetailPage() {
  const router = useRouter();
  const params = useParams();
  const rawId = params?.id;
  const idParam = (Array.isArray(rawId) ? rawId[0] : (rawId as string)) || "";

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const collapsed = useSidebarStore((state) => state.collapsed);
  const [doctor, setDoctor] = useState<DoctorDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeactivateModalOpen, setIsDeactivateModalOpen] = useState(false);
  const [isActivateModalOpen, setIsActivateModalOpen] = useState(false);
  const [error, setError] = useState<ErrorState | null>(null);
  const [retryKey, setRetryKey] = useState(0);

  const handleRetry = useCallback(() => {
    setRetryKey((k) => k + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;

    if (!idParam) {
      setLoading(false);
      setError({
        status: 400,
        title: "Mã bác sĩ không hợp lệ",
        message: "Không tìm thấy mã định danh bác sĩ trong đường dẫn.",
        isNotFound: true,
      });
      return;
    }

    setLoading(true);
    setError(null);

    getDoctorById(idParam)
      .then((res) => {
        if (!cancelled) {
          setDoctor(res);
          setLoading(false);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          const axiosErr = err as AxiosError<{ message?: string }>;
          const status = axiosErr?.response?.status;
          const serverMsg = axiosErr?.response?.data?.message;

          if (status === 404) {
            setError({
              status: 404,
              title: "Bác sĩ không tồn tại",
              message: `Không tìm thấy bác sĩ với mã định danh "${idParam}". Bác sĩ có thể đã bị xóa hoặc không tồn tại trong hệ thống (Mã lỗi: 404).`,
              isNotFound: true,
            });
          } else if (status === 400) {
            setError({
              status: 400,
              title: "Mã định danh không hợp lệ",
              message: `Mã "${idParam}" không đúng chuẩn định dạng UUID của hệ thống${serverMsg ? `: ${serverMsg}` : ""}. (Mã lỗi: 400).`,
              isNotFound: true,
            });
          } else if (status === 403) {
            setError({
              status: 403,
              title: "Truy cập bị từ chối",
              message: "Bạn không có quyền hạn quản trị (ADMIN) để truy cập thông tin chi tiết của bác sĩ này (Mã lỗi: 403).",
              isForbidden: true,
            });
          } else {
            setError({
              status: status,
              title: "Không thể kết nối máy chủ",
              message: `Đã xảy ra sự cố khi tải thông tin chi tiết bác sĩ${status ? ` (Mã lỗi: ${status})` : ""}. Vui lòng kiểm tra lại kết nối mạng hoặc thử lại sau.`,
            });
          }
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [idParam, retryKey]);

  return (
    <div className="min-h-screen bg-background font-sans antialiased text-foreground">
      {/* Sidebar */}
      <Sidebar
        className={`transition-transform duration-300 ease-in-out z-40 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"} ${collapsed ? "lg:-translate-x-full" : "lg:translate-x-0"}`}
      />

      {/* Main Container */}
      <div className={`flex flex-col min-h-screen transition-[padding-left] duration-300 ${collapsed ? "lg:pl-0" : "lg:pl-64"}`}>
        <DashboardHeader onMenuClick={() => setSidebarOpen(true)} />

        <main className="flex-1 p-4 sm:p-6 lg:p-7 max-w-[1600px] w-full mx-auto space-y-6">
          {/* Breadcrumbs & Header Actions */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
                <Link
                  href="/admin/doctor-management"
                  className="hover:text-primary transition-colors flex items-center gap-1 font-medium"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  <span>Doctors</span>
                </Link>
                <span>/</span>
                <span className="font-semibold text-primary">Doctor Details</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-foreground tracking-tight">
                {loading
                  ? "Loading Doctor..."
                  : error
                  ? error.title
                  : doctor
                  ? doctor.name
                  : "Doctor Profile"}
              </h1>
            </div>

            <div className="flex items-center gap-2.5 self-start sm:self-auto">
              {doctor && (
                <>
                  <button
                    type="button"
                    onClick={() => setIsEditModalOpen(true)}
                    className="inline-flex items-center gap-2 rounded-xl bg-primary px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-primary/90 transition-colors cursor-pointer"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    <span>Edit Profile</span>
                  </button>

                  {doctor.status === "Available" && doctor.userStatus !== "INACTIVE" ? (
                    <button
                      type="button"
                      onClick={() => setIsDeactivateModalOpen(true)}
                      className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 dark:bg-rose-950/30 dark:border-rose-800 px-3.5 py-2 text-xs font-semibold text-rose-700 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-900/40 transition-colors cursor-pointer"
                    >
                      <UserRoundX className="h-3.5 w-3.5" />
                      <span>Deactivate</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setIsActivateModalOpen(true)}
                      className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 dark:bg-emerald-950/30 dark:border-emerald-800 px-3.5 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 transition-colors cursor-pointer"
                    >
                      <UserCheck className="h-3.5 w-3.5" />
                      <span>Activate</span>
                    </button>
                  )}
                </>
              )}
              <Link
                href="/admin/doctor-management"
                className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-3.5 py-2 text-xs font-semibold text-foreground hover:bg-muted transition-colors"
              >
                <ArrowLeft className="h-4 w-4 text-muted-foreground" />
                <span>Back to Doctors</span>
              </Link>
            </div>
          </div>

          {/* Skeleton Loading State */}
          {loading ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-pulse">
              <div className="lg:col-span-3 space-y-6">
                <div className="h-64 rounded-2xl bg-card border border-border" />
                <div className="h-72 rounded-2xl bg-card border border-border" />
              </div>
              <div className="lg:col-span-6 space-y-6">
                <div className="h-48 rounded-2xl bg-card border border-border" />
                <div className="h-64 rounded-2xl bg-card border border-border" />
              </div>
              <div className="lg:col-span-3 space-y-6">
                <div className="h-56 rounded-2xl bg-card border border-border" />
                <div className="h-48 rounded-2xl bg-card border border-border" />
              </div>
            </div>
          ) : error ? (
            /* Error States */
            error.isNotFound ? (
              /* 404 Not Found & 400 Invalid ID State */
              <div className="rounded-2xl border border-border bg-card p-12 text-center space-y-4 shadow-xs my-8 max-w-lg mx-auto">
                <div className="mx-auto h-16 w-16 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center">
                  <AlertCircle className="h-8 w-8" />
                </div>
                <div>
                  <h2 className="font-bold text-xl text-foreground">{error.title}</h2>
                  <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
                    {error.message}
                  </p>
                </div>
                <Link
                  href="/admin/doctor-management"
                  className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-primary/90 transition-colors"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Quay lại danh sách bác sĩ</span>
                </Link>
              </div>
            ) : error.isForbidden ? (
              /* 403 Forbidden State */
              <div className="rounded-2xl border border-amber-200 bg-amber-50/40 p-12 text-center space-y-4 shadow-xs my-8 max-w-lg mx-auto">
                <div className="mx-auto h-16 w-16 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center">
                  <ShieldAlert className="h-8 w-8" />
                </div>
                <div>
                  <h2 className="font-bold text-xl text-foreground">{error.title}</h2>
                  <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
                    {error.message}
                  </p>
                </div>
                <Link
                  href="/admin/doctor-management"
                  className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-primary/90 transition-colors"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Quay lại danh sách bác sĩ</span>
                </Link>
              </div>
            ) : (
              /* Network Error / 500 Server Error State with Retry Button */
              <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-12 text-center space-y-4 shadow-xs my-8 max-w-lg mx-auto">
                <div className="mx-auto h-16 w-16 rounded-full bg-destructive/10 text-destructive flex items-center justify-center">
                  <AlertTriangle className="h-8 w-8" />
                </div>
                <div>
                  <h2 className="font-bold text-xl text-foreground">{error.title}</h2>
                  <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
                    {error.message}
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <button
                    onClick={handleRetry}
                    disabled={loading}
                    className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-primary/90 transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    <RefreshCw className="h-4 w-4" />
                    <span>Thử lại</span>
                  </button>
                  <Link
                    href="/admin/doctor-management"
                    className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-xs font-semibold text-foreground hover:bg-muted transition-colors"
                  >
                    <ArrowLeft className="h-4 w-4 text-muted-foreground" />
                    <span>Quay lại danh sách</span>
                  </Link>
                </div>
              </div>
            )
          ) : !doctor ? (
            /* Fallback Doctor Not Found State */
            <div className="rounded-2xl border border-border bg-card p-12 text-center space-y-4 shadow-xs my-8 max-w-lg mx-auto">
              <div className="mx-auto h-16 w-16 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center">
                <AlertCircle className="h-8 w-8" />
              </div>
              <div>
                <h2 className="font-bold text-xl text-foreground">Doctor Not Found</h2>
                <p className="text-xs text-muted-foreground mt-1">
                  No doctor record exists with ID <strong className="text-foreground">{idParam}</strong>.
                </p>
              </div>
              <Link
                href="/admin/doctor-management"
                className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-primary/90 transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Return to Doctors Directory</span>
              </Link>
            </div>
          ) : (
            /* 3-Column Responsive Grid Layout */
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Column: Profile Hero & Appointment Schedule (28% / 3.5 cols on desktop) */}
              <div className="lg:col-span-3 space-y-6">
                <DoctorProfileHero doctor={doctor} />
                <AppointmentScheduleWidget scheduleItems={doctor.todaySchedule} />
              </div>

              {/* Center Column: About, Patient Overview Chart, Patients Table (44% / 5.5 cols on desktop) */}
              <div className="lg:col-span-6 space-y-6">
                <DoctorAboutCard
                  doctor={doctor}
                  onEdit={() => setIsEditModalOpen(true)}
                />
                <PatientOverviewChart data={doctor.patientOverviewChart} />
                <DoctorPatientsTable patients={doctor.assignedPatients} />
              </div>

              {/* Right Column: Performance Gauge, Stat Tiles, Feedback (28% / 3 cols on desktop) */}
              <div className="lg:col-span-3 space-y-6">
                <DoctorPerformanceGauge
                  satisfactionRate={doctor.performance.satisfactionRate}
                  changeRate={doctor.performance.changeRate}
                  satisfiedPatientsCount={doctor.performance.satisfiedPatientsCount}
                />

                <div className="flex flex-col sm:flex-row lg:flex-col gap-4">
                  <DoctorStatTile
                    title="Total Appointments"
                    value={doctor.stats.totalAppointments}
                    change={doctor.stats.appointmentsChange}
                    period="vs last month"
                    icon={Calendar}
                  />
                  <DoctorStatTile
                    title="Total Patients"
                    value={doctor.stats.totalPatients}
                    change={doctor.stats.patientsChange}
                    period="vs last quarter"
                    icon={Users}
                  />
                </div>

                <DoctorFeedbackList feedbackList={doctor.feedback} />
              </div>
            </div>
          )}

          {/* Edit Doctor Modal */}
          <EditDoctorModal
            isOpen={isEditModalOpen}
            doctorId={idParam}
            initialDoctor={doctor}
            onClose={() => setIsEditModalOpen(false)}
            onSuccess={() => {
              setIsEditModalOpen(false);
              handleRetry();
            }}
          />

          {/* Deactivate Doctor Modal */}
          <DeactivateDoctorModal
            isOpen={isDeactivateModalOpen}
            doctor={doctor}
            onClose={() => setIsDeactivateModalOpen(false)}
            onSuccess={() => {
              setIsDeactivateModalOpen(false);
              router.push("/admin/doctor-management");
            }}
          />

          {/* Activate Doctor Modal */}
          <ActivateDoctorModal
            isOpen={isActivateModalOpen}
            doctor={doctor}
            onClose={() => setIsActivateModalOpen(false)}
            onSuccess={() => {
              setIsActivateModalOpen(false);
              handleRetry();
            }}
          />

          <Footer />
        </main>
      </div>
    </div>
  );
}
