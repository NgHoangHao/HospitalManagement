"use client";

import React from "react";
import { BookingCompleteStep } from "@/features/patient/components/booking/BookingCompleteStep";
import { useBookingComplete } from "@/features/patient/hooks/useBookingComplete";

export default function BookingCompletePage() {
  const {
    router,
    slotId,
    queueNumber,
    departmentName,
    doctorName,
    reset,
  } = useBookingComplete();

  if (!slotId) return null;

  return (
    <BookingCompleteStep
      queueNumber={queueNumber}
      departmentName={departmentName}
      doctorName={doctorName}
      onFinish={() => {
        reset();
        router.push("/patient/appointments");
      }}
    />
  );
}
