"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { bookingService } from "@/features/patient/booking/service";
import { useBookingStore } from "@/features/patient/booking/store";
import { AppointmentInfo } from "@/features/patient/booking/types";
import { outlineBtn, primaryBtn } from "@/features/patient/booking/utils";

export default function BookingReviewPage() {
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
        (e as { response?: { data?: { message?: string } } })?.response?.data?.message ||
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

  return (
    <div>
      <h1 className="text-lg font-bold text-slate-900">Review Appointment</h1>
      <p className="text-xs text-slate-500 mb-5">Check your details before proceeding to payment.</p>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="w-6 h-6 animate-spin text-teal-500" />
        </div>
      ) : error ? (
        <p className="text-sm text-rose-600">{error}</p>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 px-6 py-2">
          {rows
            .filter(([, v]) => v)
            .map(([k, v]) => (
              <div
                key={k}
                className="flex justify-between py-4 text-xs border-b border-slate-100 last:border-0"
              >
                <span className="text-slate-500">{k}</span>
                <span className="font-bold text-slate-900">{v}</span>
              </div>
            ))}
        </div>
      )}

      <div className="flex justify-between mt-8">
        <button
          className={outlineBtn}
          disabled={submitting}
          onClick={() => router.push("/patient/appointments/booking/doctor")}
        >
          Back
        </button>
        <button className={primaryBtn} disabled={!info || submitting} onClick={confirm}>
          {submitting ? "Processing..." : "Confirm"}
        </button>
      </div>
    </div>
  );
}

