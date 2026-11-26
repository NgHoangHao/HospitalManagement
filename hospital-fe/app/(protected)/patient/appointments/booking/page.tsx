"use client";

import React from "react";
import { BookingDepartmentStep } from "@/features/patient/components/booking/BookingDepartmentStep";
import { useBookingDepartment } from "@/features/patient/hooks/useBookingDepartment";

export default function BookingDepartmentPage() {
  const {
    router,
    departmentId,
    searchQuery,
    setDepartment,
    reset,
    loading,
    error,
    setPage,
    filtered,
    totalPages,
    currentPage,
    pageItems,
    selected,
  } = useBookingDepartment();

  return (
    <BookingDepartmentStep
      loading={loading}
      error={error}
      filtered={filtered}
      pageItems={pageItems}
      currentPage={currentPage}
      totalPages={totalPages}
      departmentId={departmentId}
      searchQuery={searchQuery}
      selected={selected}
      onPageChange={setPage}
      onSelectDepartment={setDepartment}
      onCancel={() => {
        reset();
        router.push("/patient/appointments");
      }}
      onNext={() => router.push("/patient/appointments/booking/time")}
    />
  );
}
