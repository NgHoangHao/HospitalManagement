"use client";

import React from "react";
import { BookingReviewStep } from "@/features/patient/components/booking/BookingReviewStep";
import { useBookingReview } from "@/features/patient/hooks/useBookingReview";

export default function BookingReviewPage() {
  const {
    router,
    info,
    loading,
    submitting,
    error,
    rows,
    confirm,
  } = useBookingReview();

  return (
    <BookingReviewStep
      loading={loading}
      error={error}
      info={info}
      rows={rows}
      submitting={submitting}
      onBack={() => router.push("/patient/appointments/booking/doctor")}
      onConfirm={confirm}
    />
  );
}
