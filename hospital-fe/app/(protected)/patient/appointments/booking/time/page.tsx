"use client";

import React from "react";
import { BookingTimeStep } from "@/features/patient/components/booking/BookingTimeStep";
import { useBookingTime } from "@/features/patient/hooks/useBookingTime";

export default function BookingTimePage() {
  const {
    router,
    departmentName,
    setTime,
    slots,
    loading,
    error,
    month,
    setMonth,
    dateKey,
    setDateKey,
    selected,
    setSelected,
    cells,
    sorted,
    groups,
    keyOf,
  } = useBookingTime();

  return (
    <BookingTimeStep
      departmentName={departmentName}
      loading={loading}
      error={error}
      month={month}
      onMonthChange={setMonth}
      cells={cells}
      slots={slots}
      dateKey={dateKey}
      onSelectDate={(k) => {
        setDateKey(k);
        setSelected(null);
      }}
      sorted={sorted}
      groups={groups}
      selected={selected}
      onSelectSlot={setSelected}
      keyOf={keyOf}
      onBack={() => router.push("/patient/appointments/booking")}
      onNext={() => {
        if (!selected) return;
        setTime(selected.startTime, selected.endTime);
        router.push("/patient/appointments/booking/doctor");
      }}
    />
  );
}
