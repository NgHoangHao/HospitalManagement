"use client";

import React from "react";
import { BookingPaymentStep } from "@/features/patient/components/booking/BookingPaymentStep";
import { useBookingPayment } from "@/features/patient/hooks/useBookingPayment";

export default function BookingPaymentPage() {
  const {
    router,
    payment,
    mm,
    ss,
    confirming,
    confirmError,
    handleConfirmPayment,
    reset,
  } = useBookingPayment();

  if (!payment) return null;

  return (
    <BookingPaymentStep
      payment={payment}
      mm={mm}
      ss={ss}
      confirming={confirming}
      confirmError={confirmError}
      onConfirm={handleConfirmPayment}
      onCancel={() => {
        reset();
        router.push("/patient/appointments");
      }}
    />
  );
}
