"use client";

import React from "react";
import { AppointmentsHeader } from "@/features/patient/components/appointments/AppointmentsHeader";
import { AppointmentFilterTabs } from "@/features/patient/components/appointments/AppointmentFilterTabs";
import { AppointmentCardList } from "@/features/patient/components/appointments/AppointmentCardList";
import { AppointmentDetailModal } from "@/features/patient/components/appointments/AppointmentDetailModal";
import { usePatientAppointments } from "@/features/patient/hooks/usePatientAppointments";

export default function AppointmentsListPage() {
  const {
    filteredAppointments,
    activeTab,
    loading,
    page,
    setPage,
    totalPages,
    totalElements,
    selectedApt,
    detailModalOpen,
    detailLoading,
    handleTabChange,
    handleViewDetail,
    handleCloseDetail,
  } = usePatientAppointments();

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <AppointmentsHeader />

      <AppointmentFilterTabs
        activeTab={activeTab}
        onTabChange={handleTabChange}
      />

      <AppointmentCardList
        loading={loading}
        appointments={filteredAppointments}
        page={page}
        totalPages={totalPages}
        totalElements={totalElements}
        onPageChange={setPage}
        onViewDetail={handleViewDetail}
      />

      <AppointmentDetailModal
        open={detailModalOpen}
        loading={detailLoading}
        appointment={selectedApt}
        onClose={handleCloseDetail}
      />
    </div>
  );
}
