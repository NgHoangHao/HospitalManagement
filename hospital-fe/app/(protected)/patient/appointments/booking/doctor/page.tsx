"use client";

import React from "react";
import { BookingDoctorStep } from "@/features/patient/components/booking/BookingDoctorStep";
import { useBookingDoctor } from "@/features/patient/hooks/useBookingDoctor";

export default function BookingDoctorPage() {
  const {
    router,
    departmentName,
    startTime,
    setDoctor,
    doctors,
    loading,
    error,
    selectedSlot,
    setSelectedSlot,
    selected,
  } = useBookingDoctor();

  return (
    <BookingDoctorStep
      departmentName={departmentName}
      startTime={startTime}
      loading={loading}
      error={error}
      doctors={doctors}
      selectedSlot={selectedSlot}
      selected={selected}
      onSelectSlot={setSelectedSlot}
      onBack={() => router.push("/patient/appointments/booking/time")}
      onNext={() => {
        if (!selected) return;
        setDoctor(selected.slotId, selected.fullName);
        router.push("/patient/appointments/booking/review");
      }}
    />
  );
}
