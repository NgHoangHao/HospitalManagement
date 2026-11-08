"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { bookingService } from "../services/booking.service";
import { useBookingStore } from "./useBookingStore";
import { AppointmentInfo } from "../types";

export function useBookingReview() {
  const router = useRouter();
  const { slotId, setQueueNumber, setPayment } = useBookingStore();
  const [info, setInfo] = useState<AppointmentInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slotId) {
      router.replace("/patient/appointments/booking");
      return;
    }
    bookingService
      .getAppointment(slotId)
      .then((data) => {
        setInfo(data);
        if (data.queueNumber != null) setQueueNumber(data.queueNumber);
      })
      .catch(() => setError("Failed to load appointment information."))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const confirm = async () => {
    if (!slotId) return;
    setSubmitting(true);
    try {
      const result = await bookingService.bookSlot(slotId, "HEAL");
      setPayment(result);
      if (result.queueNumber != null) setQueueNumber(result.queueNumber);
      router.push("/patient/appointments/booking/payment");
    } catch (e: unknown) {
      const msg =
        (e as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ||
        "Could not book this slot. Please choose another one.";
      toast.error(msg);
      setSubmitting(false);
    }
  };

  const rows: [string, string | undefined][] = info
    ? [
        ["Department", info.departmentName],
        ["Doctor", info.doctorName],
        ["Room", info.roomName ?? undefined],
        ["Date", info.date],
        ["Time", `${info.startTime} - ${info.endTime}`],
      ]
    : [];

  return {
    router,
    slotId,
    info,
    loading,
    submitting,
    error,
    rows,
    confirm,
  };
}
