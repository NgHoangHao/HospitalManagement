"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { bookingService } from "../services/booking.service";
import { useBookingStore } from "./useBookingStore";
import { BookingDoctor } from "../types";

export function useBookingDoctor() {
  const router = useRouter();
  const {
    departmentId,
    departmentName,
    startTime,
    endTime,
    slotId,
    setDoctor,
  } = useBookingStore();
  const [doctors, setDoctors] = useState<BookingDoctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(slotId);

  useEffect(() => {
    if (!departmentId || !startTime || !endTime) {
      router.replace("/patient/appointments/booking");
      return;
    }
    bookingService
      .getDoctorsBySlot(departmentId, startTime, endTime)
      .then(setDoctors)
      .catch(() => setError("Failed to load doctors."))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selected = doctors.find((d) => d.slotId === selectedSlot);

  return {
    router,
    departmentId,
    departmentName,
    startTime,
    endTime,
    slotId,
    setDoctor,
    doctors,
    loading,
    error,
    selectedSlot,
    setSelectedSlot,
    selected,
  };
}

