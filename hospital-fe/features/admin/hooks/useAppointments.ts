"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import {
  Appointment,
  AppointmentStat,
  AppointmentTrendsData,
  AppointmentTypeCategory,
  AppointmentType,
} from "@/features/admin/types/appointment";
import { Department } from "@/features/admin/types/department";
import { appointmentService } from "@/features/admin/services/appointment.service";

export type SortField = "patientName" | "phone" | "doctor" | "date" | "status";
export type SortOrder = "asc" | "desc";

const TYPE_COLORS: Record<AppointmentType, string> = {
  Consultation: "bg-teal-500",
  "Follow-up": "bg-sky-500",
  Surgery: "bg-amber-500",
  Telemedicine: "bg-violet-500",
};

export function useAppointments() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [departmentId, setDepartmentId] = useState<string>("");

  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [stats, setStats] = useState<AppointmentStat[]>([]);
  const [trends, setTrends] = useState<AppointmentTrendsData[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Filter & Search State
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPeriod, setSelectedPeriod] = useState<string>("This Week");
  const [sortField, setSortField] = useState<SortField>("date");
  const [sortOrder, setSortOrder] = useState<SortOrder>("asc");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // The backend endpoint is department scoped, so a department must be chosen first.
  useEffect(() => {
    async function loadDepartments() {
      try {
        const list = await appointmentService.getDepartments();
        setDepartments(list);
        if (list.length > 0) {
          setDepartmentId((current) => current || list[0].departmentId);
        } else {
          setLoading(false);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load departments");
        setLoading(false);
      }
    }
    void loadDepartments();
  }, []);

  const loadAppointments = useCallback(async () => {
    if (!departmentId) return;
    setLoading(true);
    setError(null);
    try {
      const [apptsData, statsData, trendsData] = await Promise.all([
        appointmentService.getAppointments(departmentId),
        appointmentService.getAppointmentStats(departmentId),
        appointmentService.getAppointmentTrends(departmentId),
      ]);
      setAppointments(apptsData);
      setStats(statsData);
      setTrends(trendsData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load appointments");
      setAppointments([]);
      setStats([]);
      setTrends([]);
    } finally {
      setLoading(false);
    }
  }, [departmentId]);

  useEffect(() => {
    // State is only set inside the async callback, never synchronously in this effect.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadAppointments();
  }, [loadAppointments]);

  // The list endpoint does not expose a service type, so the distribution is derived
  // from what is actually in the data instead of a fabricated category.
  const typeDistribution = useMemo<AppointmentTypeCategory[]>(() => {
    if (appointments.length === 0) return [];
    const byType = new Map<AppointmentType, number>();
    for (const item of appointments) {
      byType.set(item.type, (byType.get(item.type) ?? 0) + 1);
    }
    return Array.from(byType.entries()).map(([type, count]) => ({
      type,
      count,
      percentage: Math.round((count / appointments.length) * 100),
      color: TYPE_COLORS[type],
      bars: count,
    }));
  }, [appointments]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  };

  const filteredAndSortedAppointments = useMemo(() => {
    let result = [...appointments];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (item) =>
          item.patientName.toLowerCase().includes(q) ||
          item.id.toLowerCase().includes(q) ||
          item.phone.toLowerCase().includes(q) ||
          item.doctor.toLowerCase().includes(q) ||
          item.specialty.toLowerCase().includes(q)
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
  }, [appointments, searchQuery, sortField, sortOrder]);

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
    allAppointmentsCount: appointments.length,
    stats,
    trends,
    typeDistribution,
    loading,
    error,
    refresh: loadAppointments,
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
