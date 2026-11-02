"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Clock } from "lucide-react";
import { bookingService } from "@/features/patient/booking/service";
import { useBookingStore } from "@/features/patient/booking/store";
import { formatVnd, outlineBtn } from "@/features/patient/booking/utils";

const POLL_INTERVAL_MS = 10_000;

export default function BookingPaymentPage() {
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
      setRemaining(Math.max(0, Math.floor((payment.lockExpiresAt - Date.now()) / 1000)));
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

  if (!payment) return null;

  const mm = remaining != null ? String(Math.floor(remaining / 60)).padStart(2, "0") : "--";
  const ss = remaining != null ? String(remaining % 60).padStart(2, "0") : "--";

  return (
    <div>
      <h1 className="text-lg font-bold text-slate-900">Payment</h1>
      <p className="text-xs text-slate-500 mb-5">Scan the QR code to pay and receive your queue number.</p>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 max-w-lg mx-auto text-center">
        <p className="text-xs font-bold text-slate-900 mb-4">Scan QR to Pay</p>
        {payment.qrCodeUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={payment.qrCodeUrl}
            alt="VietQR"
            className="w-full max-w-[420px] aspect-square mx-auto object-contain rounded-xl border border-slate-100"
          />
        ) : (
          <p className="text-sm text-rose-600">QR code unavailable.</p>
        )}

        <div className="mt-4 space-y-1 text-xs">
          {payment.transferContent && (
            <p className="text-slate-500">
              Transfer content:{" "}
              <span className="font-bold text-slate-900">{payment.transferContent}</span>
            </p>
          )}
          {payment.amount != null && (
            <p className="text-slate-500">
              Amount:{" "}
              <span className="font-bold text-teal-600">{formatVnd(payment.amount)}</span>
            </p>
          )}
        </div>

        <p className="mt-4 text-[11px] text-slate-500">Payment time remaining:</p>
        <p className="flex items-center justify-center gap-1.5 text-2xl font-bold text-rose-500">
          <Clock className="w-5 h-5" />
          {mm}:{ss}
        </p>
      </div>

      <div className="flex justify-start mt-8">
        <button
          className={outlineBtn}
          onClick={() => {
            reset();
            router.push("/patient/appointments");
          }}
        >
          Cancel Transaction
        </button>
      </div>
    </div>
  );
}

