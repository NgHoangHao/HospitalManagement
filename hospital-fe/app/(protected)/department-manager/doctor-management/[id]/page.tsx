"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Sidebar } from "@/components/department-manager/layout/Sidebar";
import { DashboardHeader } from "@/components/department-manager/layout/Header";
import { Footer } from "@/components/department-manager/layout/Footer";

import { DoctorProfileHero } from "@/components/doctors/DoctorProfileHero";
import { AppointmentScheduleWidget } from "@/components/doctors/AppointmentScheduleWidget";
import { DoctorAboutCard } from "@/components/doctors/DoctorAboutCard";
import { PatientOverviewChart } from "@/components/doctors/PatientOverviewChart";
import { DoctorPatientsTable } from "@/components/doctors/DoctorPatientsTable";
import { DoctorPerformanceGauge } from "@/components/doctors/DoctorPerformanceGauge";
import { DoctorStatTile } from "@/components/doctors/DoctorStatTile";
import { DoctorFeedbackList } from "@/components/doctors/DoctorFeedbackList";

import { getDoctorById } from "@/features/admin/services/doctor.service";
import { DoctorDetail } from "@/features/admin/types/doctor";
import { ChevronLeft, Calendar, Users, AlertCircle, ArrowLeft } from "lucide-react";

export default function DoctorDetailPage() {
  const params = useParams();
  const idParam = (params?.id as string) || "DR-1021";

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [doctor, setDoctor] = useState<DoctorDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    getDoctorById(idParam).then((res) => {
      setDoctor(res);
      setLoading(false);
    });
  }, [idParam]);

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
                {loading ? "Loading Doctor..." : doctor ? doctor.name : "Doctor Profile"}
              </h1>
            </div>

            <Link
              href="/admin/doctor-management"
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
          ) : !doctor ? (
            /* Doctor Not Found State */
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
                <DoctorAboutCard doctor={doctor} />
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

          <Footer />
        </main>
      </div>
    </div>
  );
}
