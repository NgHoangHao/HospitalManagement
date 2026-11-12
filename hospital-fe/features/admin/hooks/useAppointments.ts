"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import {
  Appointment,
  AppointmentStat,
  AppointmentTrendsData,
  AppointmentTypeCategory,
} from "@/features/admin/types/appointment";
import { Department } from "@/features/admin/types/department";
import {
  appointmentService,
  buildAppointmentStats,
  buildAppointmentTrends,
} from "@/features/admin/services/appointment.service";

export type SortField = "patientName" | "phone" | "doctor" | "date" | "status";
export type SortOrder = "asc" | "desc";

const CHART_PALETTE = [
  "#0D9488",
  "#0EA5E9",
  "#F59E0B",
  "#8B5CF6",
  "#EC4899",
  "#10B981",
];

function isDateInPeriod(dateStr: string, period: string): boolean {
  if (!dateStr || period === "All") return true;
  const target = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(target.getTime())) return true;

  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  if (period === "Today") {
    return target.getTime() === todayStart.getTime();
  }
  if (period === "This Week") {
    const dayOfWeek = (todayStart.getDay() + 6) % 7; // Monday = 0
    const weekStart = new Date(todayStart);
    weekStart.setDate(todayStart.getDate() - dayOfWeek);
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 6);
    return target >= weekStart && target <= weekEnd;
  }
  if (period === "This Month") {
    return (
      target.getFullYear() === now.getFullYear() &&
      target.getMonth() === now.getMonth()
    );
  }
  return true;
}

export function useAppointments() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [departmentId, setDepartmentId] = useState<string>("ALL");

  const [allAppointments, setAllAppointments] = useState<Appointment[]>([]);
  const [totalRecords, setTotalRecords] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Filter & Search State
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPeriod, setSelectedPeriod] = useState<string>("All");
  const [sortField, setSortField] = useState<SortField>("date");
  const [sortOrder, setSortOrder] = useState<SortOrder>("desc");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [deptList, pageResult] = await Promise.all([
        appointmentService.getDepartments(),
        appointmentService.getAppointmentsPage(1, 100),
      ]);
      setDepartments(deptList);
      setAllAppointments(pageResult.items);
      setTotalRecords(pageResult.totalRecords);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load appointments");
      setAllAppointments([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      appointmentService.getDepartments(),
      appointmentService.getAppointmentsPage(1, 100),
    ])
      .then(([deptList, pageResult]) => {
        if (cancelled) return;
        setDepartments(deptList);
        setAllAppointments(pageResult.items);
        setTotalRecords(pageResult.totalRecords);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Failed to load appointments");
        setAllAppointments([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const selectedDepartmentName = useMemo(() => {
    if (departmentId === "ALL") return null;
    return departments.find((d) => d.departmentId === departmentId)?.departmentName ?? null;
  }, [departmentId, departments]);

  const scopedAppointments = useMemo(() => {
    return allAppointments.filter((item) => {
      if (selectedDepartmentName) {
        const matchesDept =
          (item.departmentName ?? item.specialty).toLowerCase() ===
          selectedDepartmentName.toLowerCase();
        if (!matchesDept) return false;
      }
      if (!isDateInPeriod(item.date, selectedPeriod)) {
        return false;
      }
      return true;
    });
  }, [allAppointments, selectedDepartmentName, selectedPeriod]);

  const stats = useMemo<AppointmentStat[]>(
    () => buildAppointmentStats(scopedAppointments),
    [scopedAppointments]
  );

  const trends = useMemo<AppointmentTrendsData[]>(
    () => buildAppointmentTrends(scopedAppointments),
    [scopedAppointments]
  );

  const typeDistribution = useMemo<AppointmentTypeCategory[]>(() => {
    if (scopedAppointments.length === 0) return [];
    const byDept = new Map<string, number>();
    for (const item of scopedAppointments) {
      const label = item.departmentName || item.specialty || "General";
      byDept.set(label, (byDept.get(label) ?? 0) + 1);
    }
    return Array.from(byDept.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([label, count], idx) => ({
        type: label,
        count,
        percentage: Math.round((count / scopedAppointments.length) * 100),
        color: CHART_PALETTE[idx % CHART_PALETTE.length],
        bars: count,
      }));
  }, [scopedAppointments]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  };

  const filteredAndSortedAppointments = useMemo(() => {
    let result = [...scopedAppointments];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (item) =>
          item.patientName.toLowerCase().includes(q) ||
          item.id.toLowerCase().includes(q) ||
          item.phone.toLowerCase().includes(q) ||
          item.doctor.toLowerCase().includes(q) ||
          item.specialty.toLowerCase().includes(q) ||
          item.notes.toLowerCase().includes(q)
      );
    }

    result.sort((a, b) => {
      let aValue = "";
      let bValue = "";

      switch (sortField) {
        case "patientName":
          aValue = a.patientName;
          bValue = b.patientName;
          break;
        case "phone":
          aValue = a.phone;
          bValue = b.phone;
          break;
        case "doctor":
          aValue = a.doctor;
          bValue = b.doctor;
          break;
        case "date":
          aValue = `${a.date} ${a.time}`;
          bValue = `${b.date} ${b.time}`;
          break;
        case "status":
          aValue = a.status;
          bValue = b.status;
          break;
        default:
          aValue = a.patientName;
          bValue = b.patientName;
      }

      const cmp = aValue.localeCompare(bValue);
      return sortOrder === "asc" ? cmp : -cmp;
    });

    return result;
  }, [scopedAppointments, searchQuery, sortField, sortOrder]);

  const toggleSelectAll = () => {
    if (selectedIds.length === filteredAndSortedAppointments.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredAndSortedAppointments.map((item) => item.id));
    }
  };

  const toggleSelectRow = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  return {
    departments,
    departmentId,
    setDepartmentId,
    appointments: filteredAndSortedAppointments,
    allAppointmentsCount: totalRecords || scopedAppointments.length,
    stats,
    trends,
    typeDistribution,
    loading,
    error,
    refresh: loadData,
    searchQuery,
    setSearchQuery,
    selectedPeriod,
    setSelectedPeriod,
    sortField,
    sortOrder,
    handleSort,
    selectedIds,
    toggleSelectAll,
    toggleSelectRow,
  };
}
