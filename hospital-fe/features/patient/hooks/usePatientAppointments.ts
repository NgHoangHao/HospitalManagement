"use client";

import { useState, useEffect, useCallback } from "react";
import { appointmentService } from "../services/appointment.service";
import { Appointment, AppointmentTabFilter } from "../types";

export function usePatientAppointments() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [activeTab, setActiveTab] = useState<AppointmentTabFilter>("ALL");
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [size] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);

  const [selectedApt, setSelectedApt] = useState<Appointment | null>(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);

  const fetchAppointments = useCallback(
    async (targetPage: number, tab: AppointmentTabFilter) => {
      setLoading(true);
      try {
        const filter: Record<string, string> = {};
        if (tab === "UPCOMING") {
          filter.status = "BOOKED";
        } else if (tab === "COMPLETED") {
          filter.status = "COMPLETED";
        }

        const res = await appointmentService.getAppointmentsPage({
          page: targetPage,
          size,
          sortDirection: "DESC",
          filter,
        });

        setAppointments(res.data);
        setTotalPages(Math.max(1, res.totalPages || 1));
        setTotalElements(res.totalElements || 0);
      } catch (error) {
        console.error("Failed to fetch appointments:", error);
        setAppointments([]);
        setTotalPages(1);
        setTotalElements(0);
      } finally {
        setLoading(false);
      }
    },
    [size]
  );

  useEffect(() => {
    fetchAppointments(page, activeTab);
  }, [page, activeTab, fetchAppointments]);

  const handleTabChange = (tab: AppointmentTabFilter) => {
    setActiveTab(tab);
    setPage(1);
  };

  const handleViewDetail = async (apt: Appointment) => {
    setDetailModalOpen(true);
    setDetailLoading(true);
    setSelectedApt(apt);
    try {
      const detail = await appointmentService.getAppointmentDetail(apt.id);
      setSelectedApt(detail);
    } catch (error) {
      console.error("Failed to load appointment detail:", error);
    } finally {
      setDetailLoading(false);
    }
  };

  const handleCloseDetail = () => {
    setDetailModalOpen(false);
    setSelectedApt(null);
  };

  const filteredAppointments = appointments.filter((apt) => {
    if (activeTab === "ALL") return true;
    return apt.status === activeTab;
  });

  return {
    appointments,
    filteredAppointments,
    activeTab,
    loading,
    page,
    setPage,
    size,
    totalPages,
    totalElements,
    selectedApt,
    detailModalOpen,
    detailLoading,
    handleTabChange,
    handleViewDetail,
    handleCloseDetail,
  };
}

