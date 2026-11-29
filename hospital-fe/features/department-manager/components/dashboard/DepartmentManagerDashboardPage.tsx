"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import {
  Stethoscope,
  Users,
  CalendarDays,
  CalendarCog,
  Building2,
  ArrowRight,
  Clock,
  CheckCircle2,
  AlertTriangle,
  TrendingUp,
  Activity,
  UserCheck,
  UserX,
  Layers,
} from "lucide-react";

import { DepartmentManagerPageShell } from "@/features/department-manager/components/layout/DepartmentManagerPageShell";
import { useCurrentUser } from "@/features/auth/hooks/use-current-user";
import { useDepartmentDoctors } from "@/features/department-manager/hooks/useDepartmentDoctors";
import { useDepartmentPatientQueue } from "@/features/department-manager/hooks/useDepartmentPatientQueue";
import { useDepartmentSchedules } from "@/features/department-manager/hooks/useDepartmentSchedules";
import { useScheduleGenerations } from "@/features/department-manager/hooks/useScheduleGenerations";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function toIsoDate(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

function formatMonthName(month: number, year: number): string {
  return new Date(year, month - 1, 1).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
}

// ─── Sub-components ───────────────────────────────────────────────────────────

/** Animated skeleton block for loading states */
function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={`rounded-lg bg-muted motion-safe:animate-pulse ${className ?? ""}`}
      aria-hidden="true"
    />
  );
}

/** KPI stat card */
interface StatCardProps {
  label: string;
  value: number | string;
  icon: React.ElementType;
  iconColor: string;
  iconBg: string;
  trend?: { label: string; positive: boolean };
  isLoading?: boolean;
}

function StatCard({
  label,
  value,
  icon: Icon,
  iconColor,
  iconBg,
  trend,
  isLoading,
}: StatCardProps) {
  return (
    <article className="rounded-2xl border border-border bg-card p-5 shadow-xs flex flex-col gap-3">
      <div className="flex items-start justify-between">
        <div className={`rounded-xl p-2.5 ${iconBg}`}>
          <Icon className={`h-5 w-5 ${iconColor}`} aria-hidden="true" />
        </div>
        {trend && (
          <span
            className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full ${
              trend.positive
                ? "bg-emerald-50 text-emerald-700"
                : "bg-rose-50 text-rose-700"
            }`}
          >
            <TrendingUp
              className={`h-3 w-3 ${trend.positive ? "" : "rotate-180"}`}
              aria-hidden="true"
            />
            {trend.label}
          </span>
        )}
      </div>
      <div>
        <p className="text-[11px] font-medium text-muted-foreground mb-0.5">
          {label}
        </p>
        {isLoading ? (
          <Skeleton className="h-8 w-16 mt-1" />
        ) : (
          <p className="text-3xl font-extrabold text-foreground tracking-tight">
            {value}
          </p>
        )}
      </div>
    </article>
  );
}

/** Quick action card linking to a page */
interface QuickActionProps {
  label: string;
  description: string;
  href: string;
  icon: React.ElementType;
  iconColor: string;
  iconBg: string;
  badge?: string | number;
  badgeColor?: string;
}

function QuickAction({
  label,
  description,
  href,
  icon: Icon,
  iconColor,
  iconBg,
  badge,
  badgeColor = "bg-primary text-primary-foreground",
}: QuickActionProps) {
  return (
    <Link
      href={href}
      className="group h-full rounded-2xl border border-border bg-card p-4 shadow-xs flex items-center gap-4 hover:border-primary/40 hover:shadow-md transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className={`shrink-0 rounded-xl p-3 ${iconBg}`}>
        <Icon className={`h-5 w-5 ${iconColor}`} aria-hidden="true" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-foreground truncate">
            {label}
          </span>
          {badge !== undefined && badge !== null && (
            <span
              className={`inline-flex items-center justify-center rounded-full px-2 py-0.5 text-[10px] font-bold ${badgeColor}`}
            >
              {badge}
            </span>
          )}
        </div>
        <p className="text-xs text-muted-foreground truncate">{description}</p>
      </div>
      <ArrowRight
        className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors shrink-0"
        aria-hidden="true"
      />
    </Link>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export function DepartmentManagerDashboardPage() {
  const { data: currentUser } = useCurrentUser();
  const user = currentUser?.data;
  const departmentId = user?.departmentId as string | undefined;
  const departmentName = user?.departmentName ?? null;
  const managerName = user?.fullName?.split(" ").slice(-1)[0] ?? "Manager";

  // Today's date window for schedule + patient queue
  const todayIso = useMemo(() => toIsoDate(new Date()), []);

  // Hooks — all run in parallel; each is independently guarded by `enabled`
  const { data: doctorsData, isLoading: doctorsLoading } =
    useDepartmentDoctors();

  const { data: patientPage, isLoading: patientsLoading } =
    useDepartmentPatientQueue(departmentId, todayIso, 0, 5);

  const { data: schedulesData, isLoading: schedulesLoading } =
    useDepartmentSchedules(todayIso, todayIso);

  const { data: generations, isLoading: generationsLoading } =
    useScheduleGenerations();

  // ── Derived stats ──────────────────────────────────────────────────────────

  const doctorStats = useMemo(() => {
    const doctors = doctorsData ?? [];
    const active = doctors.filter((d) => d.status === "Available").length;
    const inactive = doctors.length - active;
    return { total: doctors.length, active, inactive };
  }, [doctorsData]);

  const todayPatientCount = patientPage?.totalElements ?? 0;
  const bookedToday = useMemo(
    () =>
      (patientPage?.data ?? []).filter((p) => p.status === "BOOKED").length,
    [patientPage]
  );

  const todayShiftCount = useMemo(() => {
    const published = (schedulesData ?? []).filter((s) =>
      s.doctors.some((d) => d.status === "PUBLISHED")
    );
    return published.length;
  }, [schedulesData]);

  const generationStats = useMemo(() => {
    const list = generations ?? [];
    const running = list.filter((g) => g.status === "RUNNING").length;
    const published = list.filter((g) => g.status === "PUBLISHED").length;
    const failed = list.filter((g) => g.status === "FAILED").length;
    // Most recent non-cancelled generation
    const latest = list
      .filter((g) => g.status !== "CANCELLED")
      .sort((a, b) => (b.startedAt ?? "").localeCompare(a.startedAt ?? ""))[0];
    return { running, published, failed, latest };
  }, [generations]);

  const now = new Date();
  const thisMonth = now.getMonth() + 1;
  const thisYear = now.getFullYear();

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <DepartmentManagerPageShell>
      {/* ── Page header ────────────────────────────────────────────────────── */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
            <span className="font-semibold text-primary" aria-current="page">
              Dashboard
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-foreground tracking-tight">
            {getGreeting()}, {managerName} 👋
          </h1>
          {departmentName && (
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground mt-1">
              <Building2 className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
              <span>{departmentName} Department</span>
            </p>
          )}
        </div>

        <p className="text-xs text-muted-foreground shrink-0">
          {new Date().toLocaleDateString("en-US", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </p>
      </header>

      {/* ── KPI stats ──────────────────────────────────────────────────────── */}
      <section aria-label="Department overview statistics">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label="Total Doctors"
            value={doctorStats.total}
            icon={Stethoscope}
            iconColor="text-sky-600"
            iconBg="bg-sky-50"
            isLoading={doctorsLoading}
          />
          <StatCard
            label="Available Doctors"
            value={doctorStats.active}
            icon={UserCheck}
            iconColor="text-emerald-600"
            iconBg="bg-emerald-50"
            trend={
              doctorStats.total > 0
                ? {
                    label: `${Math.round((doctorStats.active / doctorStats.total) * 100)}%`,
                    positive: doctorStats.active >= doctorStats.inactive,
                  }
                : undefined
            }
            isLoading={doctorsLoading}
          />
          <StatCard
            label="Today's Appointments"
            value={todayPatientCount}
            icon={Users}
            iconColor="text-violet-600"
            iconBg="bg-violet-50"
            trend={
              todayPatientCount > 0
                ? { label: `${bookedToday} booked`, positive: true }
                : undefined
            }
            isLoading={patientsLoading}
          />
          <StatCard
            label="Shifts Today"
            value={todayShiftCount}
            icon={CalendarDays}
            iconColor="text-amber-600"
            iconBg="bg-amber-50"
            isLoading={schedulesLoading}
          />
        </div>
      </section>

      {/* ── Main content grid ──────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">

        {/* ── Quick actions (left 2/3) ──────────────────────────────────── */}
        <section className="lg:col-span-2 flex flex-col gap-4" aria-label="Quick actions">
          <h2 className="text-sm font-bold text-foreground flex items-center gap-2">
            <Activity className="h-4 w-4 text-primary" aria-hidden="true" />
            Quick Actions
          </h2>

          <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 auto-rows-fr gap-3">
            <QuickAction
              href="/department-manager/doctor-management"
              label="Manage Doctors"
              description={
                doctorsLoading
                  ? "Loading…"
                  : `${doctorStats.total} doctors · ${doctorStats.active} available`
              }
              icon={Stethoscope}
              iconColor="text-sky-600"
              iconBg="bg-sky-50"
              badge={doctorStats.inactive > 0 ? doctorStats.inactive : undefined}
              badgeColor="bg-rose-100 text-rose-700"
            />

            <QuickAction
              href="/department-manager/patient-management"
              label="Patient Queue"
              description={
                patientsLoading
                  ? "Loading…"
                  : `${todayPatientCount} appointment${todayPatientCount !== 1 ? "s" : ""} today`
              }
              icon={Users}
              iconColor="text-violet-600"
              iconBg="bg-violet-50"
              badge={bookedToday > 0 ? bookedToday : undefined}
              badgeColor="bg-violet-100 text-violet-700"
            />

            <QuickAction
              href="/department-manager/schedule"
              label="View Schedule"
              description={
                schedulesLoading
                  ? "Loading…"
                  : `${todayShiftCount} published shift${todayShiftCount !== 1 ? "s" : ""} today`
              }
              icon={CalendarDays}
              iconColor="text-amber-600"
              iconBg="bg-amber-50"
            />

            <QuickAction
              href="/department-manager/schedule-generation"
              label="Schedule Generation"
              description={
                generationsLoading
                  ? "Loading…"
                  : generationStats.running > 0
                  ? "Generation in progress…"
                  : `${generationStats.published} published plan${generationStats.published !== 1 ? "s" : ""}`
              }
              icon={CalendarCog}
              iconColor="text-indigo-600"
              iconBg="bg-indigo-50"
              badge={generationStats.running > 0 ? "Running" : undefined}
              badgeColor="bg-sky-100 text-sky-700"
            />
          </div>
        </section>

        {/* ── Department snapshot (right 1/3) ──────────────────────────── */}
        <section className="flex flex-col gap-4" aria-label="Department snapshot">
          <h2 className="text-sm font-bold text-foreground flex items-center gap-2">
            <Layers className="h-4 w-4 text-primary" aria-hidden="true" />
            Department Snapshot
          </h2>

          <div className="rounded-2xl border border-border bg-card shadow-xs overflow-hidden">
            {/* Doctor availability */}
            <div className="p-4 border-b border-border/60">
              <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                Doctor Availability
              </p>
              {doctorsLoading ? (
                <div className="space-y-2">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-3/4" />
                </div>
              ) : doctorStats.total === 0 ? (
                <p className="text-xs text-muted-foreground">No doctors assigned.</p>
              ) : (
                <div className="space-y-2.5">
                  {/* Progress bar */}
                  <div className="flex items-center gap-2">
                    <div
                      className="flex-1 h-2 rounded-full bg-muted overflow-hidden"
                      role="progressbar"
                      aria-label={`${doctorStats.active} of ${doctorStats.total} doctors available`}
                      aria-valuenow={doctorStats.active}
                      aria-valuemin={0}
                      aria-valuemax={doctorStats.total}
                    >
                      <div
                        className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                        style={{
                          width: `${
                            doctorStats.total > 0
                              ? (doctorStats.active / doctorStats.total) * 100
                              : 0
                          }%`,
                        }}
                      />
                    </div>
                    <span className="text-xs font-bold text-foreground shrink-0">
                      {doctorStats.active}/{doctorStats.total}
                    </span>
                  </div>

                  <div className="flex gap-3 text-[11px]">
                    <span className="flex items-center gap-1 text-emerald-700 font-medium">
                      <UserCheck className="h-3 w-3" aria-hidden="true" />
                      {doctorStats.active} available
                    </span>
                    {doctorStats.inactive > 0 && (
                      <span className="flex items-center gap-1 text-rose-600 font-medium">
                        <UserX className="h-3 w-3" aria-hidden="true" />
                        {doctorStats.inactive} unavailable
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Schedule generation status */}
            <div className="p-4 border-b border-border/60">
              <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                {formatMonthName(thisMonth, thisYear)} Schedule
              </p>
              {generationsLoading ? (
                <Skeleton className="h-4 w-3/4" />
              ) : generationStats.latest ? (
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    {generationStats.latest.status === "PUBLISHED" ? (
                      <>
                        <CheckCircle2
                          className="h-4 w-4 text-emerald-600 shrink-0"
                          aria-hidden="true"
                        />
                        <span className="text-xs font-semibold text-emerald-700">
                          Published
                        </span>
                      </>
                    ) : generationStats.latest.status === "RUNNING" ? (
                      <>
                        <Activity
                          className="h-4 w-4 text-sky-600 shrink-0 motion-safe:animate-pulse"
                          aria-hidden="true"
                        />
                        <span className="text-xs font-semibold text-sky-700">
                          Generating…
                        </span>
                      </>
                    ) : generationStats.latest.status === "FAILED" ? (
                      <>
                        <AlertTriangle
                          className="h-4 w-4 text-rose-600 shrink-0"
                          aria-hidden="true"
                        />
                        <span className="text-xs font-semibold text-rose-700">
                          Failed
                        </span>
                      </>
                    ) : (
                      <>
                        <Clock
                          className="h-4 w-4 text-amber-600 shrink-0"
                          aria-hidden="true"
                        />
                        <span className="text-xs font-semibold text-amber-700 capitalize">
                          {generationStats.latest.status.toLowerCase()}
                        </span>
                      </>
                    )}
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    {generationStats.latest.totalDoctors} doctor
                    {generationStats.latest.totalDoctors !== 1 ? "s" : ""}{" "}
                    &middot;{" "}
                    {Math.round(
                      generationStats.latest.assignedMinutes / 60
                    )}
                    h assigned
                  </p>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <AlertTriangle
                    className="h-4 w-4 text-amber-500 shrink-0"
                    aria-hidden="true"
                  />
                  <span className="text-xs text-muted-foreground">
                    No schedule generated yet
                  </span>
                </div>
              )}
            </div>

            {/* Today's patient activity */}
            <div className="p-4">
              <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                Today&apos;s Activity
              </p>
              {patientsLoading ? (
                <div className="space-y-2">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-2/3" />
                </div>
              ) : (
                <ul className="space-y-2 list-none">
                  {[
                    {
                      label: "Total appointments",
                      value: todayPatientCount,
                      color: "text-foreground",
                    },
                    {
                      label: "Booked",
                      value: bookedToday,
                      color: "text-violet-600",
                    },
                    {
                      label: "Shifts active",
                      value: todayShiftCount,
                      color: "text-amber-600",
                    },
                  ].map((row) => (
                    <li
                      key={row.label}
                      className="flex items-center justify-between"
                    >
                      <span className="text-xs text-muted-foreground">
                        {row.label}
                      </span>
                      <span className={`text-xs font-bold ${row.color}`}>
                        {row.value}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>
      </div>

      {/* ── Recent patients strip ───────────────────────────────────────────── */}
      <section aria-label="Recent appointments today">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-bold text-foreground flex items-center gap-2">
            <Users className="h-4 w-4 text-primary" aria-hidden="true" />
            Recent Appointments Today
          </h2>
          <Link
            href="/department-manager/patient-management"
            className="text-xs font-semibold text-primary hover:underline underline-offset-4 flex items-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
          >
            View all
            <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </Link>
        </div>

        <div className="rounded-2xl border border-border bg-card shadow-xs overflow-hidden">
          {patientsLoading ? (
            <div className="divide-y divide-border/60">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="flex items-center gap-4 px-5 py-3.5">
                  <Skeleton className="h-9 w-9 rounded-full" />
                  <div className="flex-1 space-y-1.5">
                    <Skeleton className="h-3.5 w-32" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                  <Skeleton className="h-6 w-16 rounded-full" />
                </div>
              ))}
            </div>
          ) : (patientPage?.data ?? []).length === 0 ? (
            <div className="px-5 py-10 text-center space-y-1">
              <Users
                className="h-8 w-8 text-muted-foreground mx-auto"
                aria-hidden="true"
              />
              <p className="text-sm font-semibold text-foreground">
                No appointments today
              </p>
              <p className="text-xs text-muted-foreground">
                Patients who book appointments in your department will appear here.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-border/60 list-none">
              {(patientPage?.data ?? []).map((patient) => {
                const initials = (patient.patientName ?? "?")
                  .split(" ")
                  .slice(0, 2)
                  .map((w) => w[0])
                  .join("")
                  .toUpperCase();

                const statusMeta: Record<
                  string,
                  { label: string; cls: string }
                > = {
                  BOOKED: {
                    label: "Booked",
                    cls: "bg-violet-50 text-violet-700",
                  },
                  COMPLETED: {
                    label: "Completed",
                    cls: "bg-emerald-50 text-emerald-700",
                  },
                  AVAILABLE: {
                    label: "Available",
                    cls: "bg-sky-50 text-sky-700",
                  },
                  LOCKED: {
                    label: "Locked",
                    cls: "bg-amber-50 text-amber-700",
                  },
                };
                const meta =
                  statusMeta[patient.status] ?? {
                    label: patient.status,
                    cls: "bg-muted text-muted-foreground",
                  };

                return (
                  <li
                    key={patient.appointmentId}
                    className="flex items-center gap-4 px-5 py-3.5 hover:bg-muted/40 transition-colors"
                  >
                    {/* Avatar */}
                    <div
                      className="h-9 w-9 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold shrink-0"
                      aria-hidden="true"
                    >
                      {initials}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-foreground truncate">
                        {patient.patientName ?? "Unknown Patient"}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {patient.doctorName
                          ? `Dr. ${patient.doctorName}`
                          : "No doctor assigned"}
                        {patient.roomNumber && ` · Room ${patient.roomNumber}`}
                        {" · "}
                        {patient.startTime.slice(0, 5)}–
                        {patient.endTime.slice(0, 5)}
                      </p>
                    </div>

                    {/* Status badge */}
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold shrink-0 ${meta.cls}`}
                    >
                      {meta.label}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>

      {/* ── Generation alerts ───────────────────────────────────────────────── */}
      {!generationsLoading && generationStats.failed > 0 && (
        <section
          aria-label="Schedule generation alerts"
          className="rounded-2xl border border-rose-200 bg-rose-50 p-4 flex items-start gap-3"
          role="alert"
        >
          <AlertTriangle
            className="h-5 w-5 text-rose-600 shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-rose-800">
              {generationStats.failed} schedule generation
              {generationStats.failed > 1 ? "s" : ""} failed
            </p>
            <p className="text-xs text-rose-700 mt-0.5">
              Review and retry in Schedule Generation to ensure your doctors
              have an up-to-date shift plan.
            </p>
          </div>
          <Link
            href="/department-manager/schedule-generation"
            className="shrink-0 inline-flex items-center gap-1 text-xs font-semibold text-rose-700 hover:text-rose-900 hover:underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 rounded"
          >
            Review
            <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </Link>
        </section>
      )}
    </DepartmentManagerPageShell>
  );
}
