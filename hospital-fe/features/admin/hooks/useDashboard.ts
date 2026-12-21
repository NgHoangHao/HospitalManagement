"use client";

import { useState, useEffect, useCallback } from "react";
import {
  DashboardStat,
  AgeChartData,
  Department,
  RevenueChartData,
  Appointment,
  Report,
  Doctor,
  DoctorScheduleSummary,
  AgendaEvent,
  Activity,
} from "@/features/admin/types";
import { api } from "@/lib/axios";
import { ApiResponse } from "@/components/types/ApiResponse";
import { getDoctors } from "@/features/admin/services/doctor.service";
import { getPatientsPage } from "@/features/admin/services/patient.service";
import { appointmentService } from "@/features/admin/services/appointment.service";
import { departmentService } from "@/features/admin/services/department.service";
import { roomService } from "@/features/admin/services/room.service";
import { paymentService, formatVND } from "@/features/admin/services/payment.service";
import { serviceRequestService } from "@/features/medical-record/services/serviceRequest.service";
import { InvoiceSummaryResponse } from "@/features/admin/types/payment";

const DEPT_COLORS = [
  "#3abfb1",
  "#2d9e92",
  "#56c4ba",
  "#7dd3cc",
  "#0ea5e9",
  "#f59e0b",
];

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export interface DashboardReportItem extends Report {
  href?: string;
}

export interface DashboardData {
  stats: DashboardStat[];
  ageChartData: AgeChartData[];
  departmentChartData: Department[];
  revenueChartData: RevenueChartData[];
  reports: DashboardReportItem[];
  upcomingAppointments: Appointment[];
  doctors: Doctor[];
  doctorSummary: DoctorScheduleSummary;
  agendaEvents: AgendaEvent[];
  recentActivities: Activity[];
}

async function fetchDashboardSnapshot(): Promise<DashboardData> {
  const [
    statsRes,
    invoicesPageRes,
    patientsRes,
    appointmentsRes,
    doctorsRes,
    departmentsRes,
    roomsRes,
    unassignedRes,
  ] = await Promise.allSettled([
    paymentService.getInvoiceStats(),
    api.post<ApiResponse<{ data: InvoiceSummaryResponse[] }>>("/invoices/page", {
      page: 1,
      size: 100,
      sortDirection: "DESC",
    }),
    getPatientsPage({ page: 1, size: 100, sortDirection: "DESC" }),
    appointmentService.getAppointmentsPage(1, 50),
    getDoctors(),
    departmentService.getDepartments(),
    roomService.getAllRooms(),
    serviceRequestService.getUnassigned(),
  ]);

  const invoiceStats = statsRes.status === "fulfilled" ? statsRes.value : null;
  const rawInvoices =
    invoicesPageRes.status === "fulfilled"
      ? invoicesPageRes.value.data.data?.data ?? []
      : [];
  const patientsPage = patientsRes.status === "fulfilled" ? patientsRes.value : null;
  const appointmentsPage =
    appointmentsRes.status === "fulfilled" ? appointmentsRes.value : null;
  const doctorList = doctorsRes.status === "fulfilled" ? doctorsRes.value : [];
  const departmentList =
    departmentsRes.status === "fulfilled" ? departmentsRes.value : [];
  const roomList = roomsRes.status === "fulfilled" ? roomsRes.value : [];
  const unassignedList =
    unassignedRes.status === "fulfilled" ? unassignedRes.value : [];

  const totalPatients =
    patientsPage?.totalRecords ?? patientsPage?.totalElements ?? patientsPage?.data.length ?? 0;
  const totalAppointments =
    appointmentsPage?.totalRecords ??
    appointmentsPage?.totalElements ??
    appointmentsPage?.items.length ??
    0;
  const totalCollected = Number(invoiceStats?.totalCollected ?? 0);
  const collectedToday = Number(invoiceStats?.collectedToday ?? 0);
  const activeDoctors = doctorList.filter((d) => d.status === "Available").length;

  const stats: DashboardStat[] = [
    {
      title: "Total Patients",
      value: totalPatients.toLocaleString("en-US"),
      change: `${patientsPage?.data.length ?? 0} loaded`,
      comparison: "registered profiles",
      icon: "user-plus",
      iconBgColor: "bg-secondary border border-border",
      trendColor: "text-emerald-600",
    },
    {
      title: "Appointments",
      value: totalAppointments.toLocaleString("en-US"),
      change: `${appointmentsPage?.items.filter((a) => a.status === "Scheduled").length ?? 0} scheduled`,
      comparison: "in recent queue",
      icon: "calendar",
      iconBgColor: "bg-secondary border border-border",
      trendColor: "text-emerald-600",
    },
    {
      title: "Collected Revenue",
      value: formatVND(totalCollected),
      change: collectedToday > 0 ? `+${formatVND(collectedToday)}` : `${activeDoctors} active doctors`,
      comparison: collectedToday > 0 ? "collected today" : "on staff",
      icon: "users",
      iconBgColor: "bg-secondary border border-border",
      trendColor: "text-emerald-600",
    },
  ];

  const ageMap = new Map<string, { children: number; teens: number; adults: number }>(
    WEEKDAYS.map((d) => [d, { children: 0, teens: 0, adults: 0 }])
  );
  for (const p of patientsPage?.data ?? []) {
    const created = p.createdAt ? new Date(p.createdAt) : new Date();
    const dayIdx = Number.isNaN(created.getTime()) ? 0 : (created.getDay() + 6) % 7;
    const bucket = ageMap.get(WEEKDAYS[dayIdx])!;
    const age = p.age || 0;
    if (age > 0 && age < 13) bucket.children += 1;
    else if (age >= 13 && age < 20) bucket.teens += 1;
    else bucket.adults += 1;
  }
  const ageChartData: AgeChartData[] = WEEKDAYS.map((day) => ({
    day,
    ...(ageMap.get(day) ?? { children: 0, teens: 0, adults: 0 }),
  }));

  const deptCountMap = new Map<string, number>();
  for (const appt of appointmentsPage?.items ?? []) {
    const key = appt.departmentName || appt.specialty || "General";
    deptCountMap.set(key, (deptCountMap.get(key) ?? 0) + 1);
  }
  let departmentChartData: Department[] = Array.from(deptCountMap.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([name, value], idx) => ({
      name,
      value,
      color: DEPT_COLORS[idx % DEPT_COLORS.length],
    }));

  if (departmentChartData.length === 0 && departmentList.length > 0) {
    departmentChartData = departmentList.slice(0, 6).map((dept, idx) => ({
      name: dept.departmentName,
      value: 1,
      color: DEPT_COLORS[idx % DEPT_COLORS.length],
    }));
  }

  const monthBuckets = new Map<number, { income: number; expense: number }>();
  for (const inv of rawInvoices) {
    if (!inv.createdAt) continue;
    const d = new Date(inv.createdAt);
    if (Number.isNaN(d.getTime())) continue;
    const m = d.getMonth();
    const cur = monthBuckets.get(m) ?? { income: 0, expense: 0 };
    cur.income += Number(inv.paidAmount ?? 0);
    cur.expense += Math.max(0, Number(inv.grandTotal ?? 0) - Number(inv.paidAmount ?? 0));
    monthBuckets.set(m, cur);
  }

  const currentMonth = new Date().getMonth();
  const revenueChartData: RevenueChartData[] = [];
  for (let offset = 5; offset >= 0; offset--) {
    const mIdx = (currentMonth - offset + 12) % 12;
    const vals = monthBuckets.get(mIdx) ?? { income: 0, expense: 0 };
    revenueChartData.push({
      month: MONTHS[mIdx],
      income: vals.income,
      expense: vals.expense,
    });
  }

  const reports: DashboardReportItem[] = [];
  if (unassignedList.length > 0) {
    reports.push({
      id: "rep-unassigned",
      title: `${unassignedList.length} service request(s) awaiting room`,
      description: "Doctor-ordered services need manual room assignment",
      time: "Action needed",
      icon: "alert-triangle",
      iconColor: "text-amber-600",
      href: "/admin/service-requests",
    });
  }

  const maintenanceRooms = roomList.filter((r) => r.status !== "ACTIVE").length;
  if (maintenanceRooms > 0) {
    reports.push({
      id: "rep-rooms",
      title: `${maintenanceRooms} room(s) inactive or under maintenance`,
      description: `${roomList.length - maintenanceRooms} of ${roomList.length} rooms active`,
      time: "Facilities",
      icon: "cpu",
      iconColor: "text-sky-600",
      href: "/admin/room-management",
    });
  }

  if ((invoiceStats?.pendingInvoices ?? 0) > 0) {
    reports.push({
      id: "rep-invoices",
      title: `${invoiceStats!.pendingInvoices} pending invoice(s)`,
      description: `Outstanding: ${formatVND(Number(invoiceStats!.totalOutstanding ?? 0))}`,
      time: "Billing",
      icon: "thermometer",
      iconColor: "text-rose-600",
      href: "/admin/payment-management",
    });
  }

  const inactiveDoctors = doctorList.length - activeDoctors;
  if (inactiveDoctors > 0) {
    reports.push({
      id: "rep-doctors",
      title: `${inactiveDoctors} doctor account(s) inactive`,
      description: `${activeDoctors} active doctors currently in directory`,
      time: "Staff",
      icon: "wheelchair",
      iconColor: "text-violet-600",
      href: "/admin/user-management?role=DOCTOR",
    });
  }

  if (reports.length === 0) {
    reports.push({
      id: "rep-ok",
      title: "All hospital operations running smoothly",
      description: "No unassigned service requests or pending alerts",
      time: "Live",
      icon: "cpu",
      iconColor: "text-emerald-600",
      href: "/admin/appointments",
    });
  }

  const upcomingAppointments: Appointment[] = (appointmentsPage?.items ?? [])
    .slice(0, 6)
    .map((a) => ({
      id: a.id,
      patientName: a.appointmentCode || a.id.slice(0, 8).toUpperCase(),
      patientId: a.roomLabel || "Unassigned room",
      doctorName: a.doctor,
      specialty: a.specialty,
      appointmentType: a.type,
      date: a.date || "—",
      time: a.time || "—",
      status:
        a.status === "Completed"
          ? "completed"
          : a.status === "Canceled"
          ? "cancelled"
          : "scheduled",
    }));

  const doctors: Doctor[] = doctorList.slice(0, 5).map((d) => ({
    id: d.id,
    name: d.name,
    specialty: d.specialty,
    startTime: `${d.experienceYears ?? 0} yrs`,
    endTime: `${d.monthlyTargetHours ?? 0}h/mo`,
    status: d.status === "Available" ? "available" : "unavailable",
    avatar: d.avatar ?? undefined,
  }));

  const doctorSummary: DoctorScheduleSummary = {
    allDoctors: doctorList.length,
    available: activeDoctors,
    unavailable: Math.max(0, doctorList.length - activeDoctors),
  };

  const agendaEvents: AgendaEvent[] = (appointmentsPage?.items ?? [])
    .slice(0, 4)
    .map((a) => {
      const dt = a.date ? new Date(`${a.date}T00:00:00`) : new Date();
      const valid = !Number.isNaN(dt.getTime());
      return {
        id: a.id,
        day: valid ? dt.toLocaleDateString("en-US", { weekday: "short" }) : "—",
        date: valid ? String(dt.getDate()).padStart(2, "0") : "--",
        type: a.specialty,
        title: `${a.doctor} · ${a.appointmentCode ?? a.id.slice(0, 8)}`,
        time: a.time || "Scheduled",
        color: a.status === "Completed" ? "bg-emerald-500" : "bg-teal-500",
      };
    });

  const recentActivities: Activity[] = rawInvoices.slice(0, 5).map((inv) => ({
    id: inv.invoiceId,
    title: `Invoice ${inv.invoiceCode} (${inv.status})`,
    subtitle: `${inv.patientName || "Patient"} · ${formatVND(Number(inv.grandTotal ?? 0))}`,
    time: inv.createdAt
      ? new Date(inv.createdAt).toLocaleDateString("vi-VN")
      : "Recent",
    icon: "receipt",
    iconColor: inv.status === "PAID" ? "text-emerald-600" : "text-amber-600",
  }));

  return {
    stats,
    ageChartData,
    departmentChartData,
    revenueChartData,
    reports,
    upcomingAppointments,
    doctors,
    doctorSummary,
    agendaEvents,
    recentActivities,
  };
}

export function useDashboard() {
  const [data, setData] = useState<DashboardData>({
    stats: [],
    ageChartData: [],
    departmentChartData: [],
    revenueChartData: [],
    reports: [],
    upcomingAppointments: [],
    doctors: [],
    doctorSummary: { allDoctors: 0, available: 0, unavailable: 0 },
    agendaEvents: [],
    recentActivities: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const snapshot = await fetchDashboardSnapshot();
      setData(snapshot);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load dashboard");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetchDashboardSnapshot()
      .then((snapshot) => {
        if (!cancelled) setData(snapshot);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load dashboard");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return { data, loading, error, refresh: loadDashboard };
}
