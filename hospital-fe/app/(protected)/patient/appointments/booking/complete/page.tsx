"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { useBookingStore } from "@/features/patient/booking/store";
import { primaryBtn } from "@/features/patient/booking/utils";

export default function BookingCompletePage() {
  const router = useRouter();
  const { slotId, queueNumber, departmentName, doctorName, reset } = useBookingStore();

  useEffect(() => {
    if (!slotId) router.replace("/patient/appointments/booking");
  }, [slotId, router]);

  if (!slotId) return null;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center max-w-md mx-auto">
      <CheckCircle2 className="w-14 h-14 text-teal-500 mx-auto mb-3" />
      <h1 className="text-lg font-bold text-slate-900">Payment Successful</h1>
      <p className="text-xs text-slate-500 mb-6">Your appointment has been confirmed.</p>

      <p className="text-[11px] uppercase tracking-wider text-slate-500">Your queue number</p>
      <p className="text-6xl font-black text-teal-600 my-2">{queueNumber ?? "--"}</p>

      <p className="text-xs text-slate-600">
        {departmentName}
        {doctorName && ` · ${doctorName}`}
      </p>

      <button
        className={`${primaryBtn} mt-8`}
        onClick={() => {
          reset();
          router.push("/patient/appointments");
        }}
      >
        Back to Appointments
      </button>
    </div>
  );
}

