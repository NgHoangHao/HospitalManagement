"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AxiosError } from "axios";
import { Sidebar } from "@/components/department-manager/layout/Sidebar";
import { DashboardHeader } from "@/components/department-manager/layout/Header";
import { Footer } from "@/components/department-manager/layout/Footer";

// Components moved to features/doctor/components on main; this page only renders the
// API-backed profile sections, the rest are empty states (see below).
import { DoctorProfileHero } from "@/features/doctor/components/DoctorProfileHero";
import { DoctorAboutCard } from "@/features/doctor/components/DoctorAboutCard";

import { useDepartmentDoctor } from "@/features/department-manager/hooks/useDepartmentDoctors";
import {
  ChevronLeft,
  ArrowLeft,
  AlertCircle,
  Calendar,
  Users,
  BarChart3,
  MessageSquareQuote,
} from "lucide-react";

const DOCTORS_LIST_PATH = "/department-manager/doctor-management";

function EmptySection({
  title,
  description,
  icon: Icon,
}: {
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-xs">
      <div className="flex items-center gap-2 mb-3">
        <div className="p-1.5 rounded-lg bg-secondary text-primary">
          <Icon className="h-4 w-4" />
        </div>
        <h3 className="text-sm font-semibold text-foreground">{title}</h3>
      </div>
      <p className="text-xs text-muted-foreground">{description}</p>
    </div>
  );
}

export default function DoctorDetailPage() {
  const params = useParams();
  const idParam = (params?.id as string) || "";

  const [sidebarOpen, setSidebarOpen] = useState(false);

  const { data: doctor, isLoading, isError, error } = useDepartmentDoctor(idParam);

  const axiosError = error as AxiosError<{ message?: string }> | null;
  const errorStatus = axiosError?.response?.status;
  const loading = isLoading && Boolean(idParam);

  return (
    <div className="min-h-screen bg-background font-sans antialiased text-foreground">
      {/* Sidebar */}
      <Sidebar
        className={`transition-transform duration-300 ease-in-out z-40 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      />

      {/* Main Container */}
      <div className="lg:pl-64 flex flex-col min-h-screen">
        <DashboardHeader onMenuClick={() => setSidebarOpen(true)} />

        <main className="flex-1 p-4 sm:p-6 lg:p-7 max-w-[1600px] w-full mx-auto space-y-6">
          {/* Breadcrumbs & Header Actions */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
                <Link
                  href={DOCTORS_LIST_PATH}
                  className="hover:text-primary transition-colors flex items-center gap-1 font-medium"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  <span>Doctors</span>
                </Link>
                <span>/</span>
                <span className="font-semibold text-primary">Doctor Details</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-foreground tracking-tight">
                {loading ? "Loading Doctor..." : doctor ? doctor.name : "Doctor Profile"}
              </h1>
            </div>

            <Link
              href={DOCTORS_LIST_PATH}
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-3.5 py-2 text-xs font-semibold text-foreground hover:bg-muted transition-colors self-start sm:self-auto"
            >
              <ArrowLeft className="h-4 w-4 text-muted-foreground" />
              <span>Back to Doctors</span>
            </Link>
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
          ) : isError || !doctor ? (
            /* Not found / not in scope state */
            <div className="rounded-2xl border border-border bg-card p-12 text-center space-y-4 shadow-xs my-8 max-w-lg mx-auto">
              <div className="mx-auto h-16 w-16 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center">
                <AlertCircle className="h-8 w-8" />
              </div>
              <div>
                <h2 className="font-bold text-xl text-foreground">
                  {errorStatus === 403 ? "Không có quyền truy cập" : "Doctor Not Found"}
                </h2>
                <p className="text-xs text-muted-foreground mt-1">
                  {errorStatus === 403
                    ? axiosError?.response?.data?.message ||
                      "Bác sĩ này không thuộc khoa của bạn."
                    : <>No doctor record exists with ID <strong className="text-foreground">{idParam}</strong>.</>}
                </p>
              </div>
              <Link
                href={DOCTORS_LIST_PATH}
                className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-primary/90 transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Return to Doctors Directory</span>
              </Link>
            </div>
          ) : (
            /* 3-Column Responsive Grid Layout */
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Column: Profile Hero */}
              <div className="lg:col-span-3 space-y-6">
                <DoctorProfileHero doctor={doctor} />
                <EmptySection
                  title="Today's Schedule"
                  description="Chưa có dữ liệu lịch trực cho hôm nay."
                  icon={Calendar}
                />
              </div>

              {/* Center Column: About & Patient overview */}
              <div className="lg:col-span-6 space-y-6">
                <DoctorAboutCard doctor={doctor} />
                <EmptySection
                  title="Patient Overview"
                  description="Chưa có dữ liệu thống kê bệnh nhân của bác sĩ."
                  icon={BarChart3}
                />
                <EmptySection
                  title="Assigned Patients"
                  description="Chưa có dữ liệu bệnh nhân được phân công."
                  icon={Users}
                />
              </div>

              {/* Right Column: Performance & Feedback */}
              <div className="lg:col-span-3 space-y-6">
                <EmptySection
                  title="Performance"
                  description="Chưa có dữ liệu đánh giá hiệu suất."
                  icon={BarChart3}
                />
                <EmptySection
                  title="Patient Feedback"
                  description="Chưa có phản hồi từ bệnh nhân."
                  icon={MessageSquareQuote}
                />
              </div>
            </div>
          )}

          <Footer />
        </main>
      </div>
    </div>
  );
}
