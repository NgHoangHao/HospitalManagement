"use client";

import { useState, useMemo, useEffect } from "react";
import {
  Appointment,
  AppointmentStat,
  AppointmentTrendsData,
  AppointmentTypeCategory,
} from "@/features/admin/types/appointment";
import { appointmentService } from "@/features/admin/services/appointment.service";

export type SortField = "patientName" | "phone" | "doctor" | "date" | "status";
export type SortOrder = "asc" | "desc";

export function useAppointments() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [stats, setStats] = useState<AppointmentStat[]>([]);
  const [trends, setTrends] = useState<AppointmentTrendsData[]>([]);
  const [typeDistribution, setTypeDistribution] = useState<AppointmentTypeCategory[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Filter & Search State
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPeriod, setSelectedPeriod] = useState<string>("This Week");
  const [sortField, setSortField] = useState<SortField>("date");
  const [sortOrder, setSortOrder] = useState<SortOrder>("asc");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const [apptsData, statsData, trendsData, typesData] = await Promise.all([
          appointmentService.getAppointments(),
          appointmentService.getAppointmentStats(),
          appointmentService.getAppointmentTrends(),
          appointmentService.getAppointmentTypeDistribution(),
        ]);
        setAppointments(apptsData);
        setStats(statsData);
        setTrends(trendsData);
        setTypeDistribution(typesData);
      } catch (err) {
        console.error("Failed to load appointments data:", err);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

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
          item.type.toLowerCase().includes(q) ||
          item.specialty.toLowerCase().includes(q)
      );
    }

    result.sort((a, b) => {
      let aValue: string = "";
      let bValue: string = "";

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

  const handleUpdateStatus = async (id: string, newStatus: Appointment["status"]) => {
    setAppointments((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: newStatus } : item))
    );
    await appointmentService.updateAppointmentStatus(id, newStatus);
  };

  const handleDelete = async (id: string) => {
    setAppointments((prev) => prev.filter((item) => item.id !== id));
    setSelectedIds((prev) => prev.filter((i) => i !== id));
    await appointmentService.deleteAppointment(id);
  };

  return {
    appointments: filteredAndSortedAppointments,
    allAppointmentsCount: appointments.length,
    stats,
    trends,
    typeDistribution,
    loading,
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
    handleUpdateStatus,
    handleDelete,
  };
}
