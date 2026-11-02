"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Calendar, Check, Clock, Loader2, User } from "lucide-react";
import { bookingService } from "@/features/patient/booking/service";
import { useBookingStore } from "@/features/patient/booking/store";
import { BookingDoctor } from "@/features/patient/booking/types";
import {
  hhmm,
  outlineBtn,
  primaryBtn,
  resolveImageUrl,
} from "@/features/patient/booking/utils";

export default function BookingDoctorPage() {
  const router = useRouter();
  const { departmentId, departmentName, startTime, endTime, slotId, setDoctor } =
    useBookingStore();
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

  return (
    <div>
      <h1 className="text-lg font-bold text-slate-900">Select Doctor</h1>
      <p className="text-xs text-slate-500 mb-3">Showing availability for your chosen slot.</p>
      {startTime && (
        <div className="flex flex-wrap items-center gap-2 mb-5 text-[11px] font-medium">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 text-teal-700">
            <Calendar className="w-3 h-3" />
            {new Date(startTime).toLocaleDateString("en-US", {
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 text-teal-700">
            <Clock className="w-3 h-3" />
            {hhmm(startTime)}
          </span>
          <span className="text-slate-700">{departmentName}</span>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="w-6 h-6 animate-spin text-teal-500" />
        </div>
      ) : error ? (
        <p className="text-sm text-rose-600">{error}</p>
      ) : doctors.length === 0 ? (
        <p className="text-sm text-slate-500">No doctors available for this slot.</p>
      ) : (
        <div className="space-y-3">
          {doctors.map((d) => {
            const active = d.slotId === selectedSlot;
            const img = resolveImageUrl(d.avatar);
            return (
              <button
                key={d.slotId}
                onClick={() => setSelectedSlot(d.slotId)}
                className={`w-full flex items-center gap-4 p-3 rounded-xl border text-left transition ${
                  active
                    ? "border-teal-500 bg-teal-50/40 ring-1 ring-teal-500"
                    : "border-slate-200 bg-white hover:border-teal-300"
                }`}
              >
                <div className="relative w-12 h-12 shrink-0">
                  {img ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={img} alt={d.fullName} className="w-12 h-12 rounded-lg object-cover" />
                  ) : (
                    <div className="w-12 h-12 rounded-lg bg-slate-100 flex items-center justify-center">
                      <User className="w-5 h-5 text-slate-400" />
                    </div>
                  )}
                  <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-slate-900 truncate">{d.fullName}</span>
                    {active && (
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-100 text-emerald-700">
                        Selected
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500">
                    {d.specialty || d.departmentName}
                    {d.experienceYears != null && ` · ${d.experienceYears} yrs experience`}
                  </p>
                </div>
                {active && (
                  <span className="w-5 h-5 rounded-full bg-teal-500 text-white flex items-center justify-center">
                    <Check className="w-3 h-3" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      <div className="flex justify-between mt-8">
        <button className={outlineBtn} onClick={() => router.push("/patient/appointments/booking/time")}>
          Back
        </button>
        <button
          className={primaryBtn}
          disabled={!selected}
          onClick={() => {
            if (!selected) return;
            setDoctor(selected.slotId, selected.fullName);
            router.push("/patient/appointments/booking/review");
          }}
        >
          Next
        </button>
      </div>
    </div>
  );
}

