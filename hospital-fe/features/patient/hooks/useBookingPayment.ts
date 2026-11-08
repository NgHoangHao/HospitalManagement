"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { bookingService } from "../services/booking.service";
import { useBookingStore } from "./useBookingStore";

const POLL_INTERVAL_MS = 10_000;

export function useBookingPayment() {
  const router = useRouter();
  const { slotId, payment, setQueueNumber, reset } = useBookingStore();
  const [remaining, setRemaining] = useState<number | null>(null);
  const done = useRef(false);

  // Guard
  useEffect(() => {
    if (!slotId || !payment) router.replace("/patient/appointments/booking");
  }, [slotId, payment, router]);

  // Countdown
  useEffect(() => {
    if (!payment) return;
    const tick = () =>
      setRemaining(
        Math.max(0, Math.floor((payment.lockExpiresAt - Date.now()) / 1000))
      );
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [payment]);

  // Poll is-booked every 10s
  useEffect(() => {
    if (!slotId) return;
    const poll = async () => {
      try {
        const booked = await bookingService.isBooked(slotId);
        if (booked && !done.current) {
          done.current = true;
          try {
            const info = await bookingService.getAppointment(slotId);
            if (info.queueNumber != null) setQueueNumber(info.queueNumber);
          } catch {
            /* keep queue number from booking response */
          }
          router.push("/patient/appointments/booking/complete");
        }
      } catch {
        /* ignore transient errors, retry next tick */
      }
    };
    const t = setInterval(poll, POLL_INTERVAL_MS);
    return () => clearInterval(t);
  }, [slotId, router, setQueueNumber]);

  const mm =
    remaining != null
      ? String(Math.floor(remaining / 60)).padStart(2, "0")
      : "--";
  const ss =
    remaining != null ? String(remaining % 60).padStart(2, "0") : "--";

  return {
    router,
    slotId,
    payment,
    remaining,
    mm,
    ss,
    reset,
  };
}

