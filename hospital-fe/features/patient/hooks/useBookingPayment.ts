"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AxiosError } from "axios";
import { bookingService } from "../services/booking.service";
import { useBookingStore } from "./useBookingStore";

export function useBookingPayment() {
  const router = useRouter();
  const { slotId, payment, setQueueNumber, reset } = useBookingStore();
  const [remaining, setRemaining] = useState<number | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [confirmError, setConfirmError] = useState<string | null>(null);
  const done = useRef(false);

  const completeBooking = useCallback(
    async (queueNumber?: string | number | null) => {
      if (done.current || !slotId) return;
      done.current = true;
      if (queueNumber != null) {
        setQueueNumber(queueNumber);
      } else {
        try {
          const info = await bookingService.getAppointment(slotId);
          if (info.queueNumber != null) setQueueNumber(info.queueNumber);
        } catch {
          /* keep queue number from booking response */
        }
      }
      router.push("/patient/appointments/booking/complete");
    },
    [slotId, router, setQueueNumber]
  );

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

  // Listen for realtime payment confirmation pushed by backend when PayOS webhook arrives
  useEffect(() => {
    if (!slotId) return;
    return bookingService.subscribePaymentStream(slotId, (payload) => {
      void completeBooking(payload.queueNumber);
    });
  }, [slotId, completeBooking]);

  // Fallback manual confirmation (e.g. local dev without public PayOS webhook URL)
  const handleConfirmPayment = useCallback(async () => {
    if (!slotId || confirming || done.current) return;
    setConfirming(true);
    setConfirmError(null);
    try {
      const result = await bookingService.confirmPayment(slotId);
      await completeBooking(result?.queueNumber);
    } catch (err) {
      const axiosErr = err as AxiosError<{ message?: string }>;
      setConfirmError(
        axiosErr?.response?.data?.message ||
          "Payment has not been received yet. Please try again in a few seconds."
      );
    } finally {
      setConfirming(false);
    }
  }, [slotId, confirming, completeBooking]);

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
    confirming,
    confirmError,
    handleConfirmPayment,
    reset,
  };
}

