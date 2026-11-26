"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useBookingStore } from "./useBookingStore";

export function useBookingComplete() {
  const router = useRouter();
  const { slotId, queueNumber, departmentName, doctorName, reset } =
    useBookingStore();

  useEffect(() => {
    if (!slotId) router.replace("/patient/appointments/booking");
  }, [slotId, router]);

  return {
    router,
    slotId,
    queueNumber,
    departmentName,
    doctorName,
    reset,
  };
}

