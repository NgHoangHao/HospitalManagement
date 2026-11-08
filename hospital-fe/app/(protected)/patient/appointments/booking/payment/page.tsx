"use client";

import React from "react";
import { BookingPaymentStep } from "@/features/patient/components/booking/BookingPaymentStep";
import { useBookingPayment } from "@/features/patient/hooks/useBookingPayment";

export default function BookingPaymentPage() {
  const { router, payment, mm, ss, reset } = useBookingPayment();

  if (!payment) return null;

  return (
    <BookingPaymentStep
      payment={payment}
      mm={mm}
      ss={ss}
      onCancel={() => {
        reset();
        router.push("/patient/appointments");
      }}
    />
  );
}
