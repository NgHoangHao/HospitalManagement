"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Building2, Loader2 } from "lucide-react";
import { bookingService } from "@/features/patient/booking/service";
import { useBookingStore } from "@/features/patient/booking/store";
import { BookingDepartment } from "@/features/patient/booking/types";
import {
  outlineBtn,
  primaryBtn,
  resolveImageUrl,
} from "@/features/patient/booking/utils";

export default function BookingDepartmentPage() {
  const router = useRouter();
  const { departmentId, setDepartment, reset } = useBookingStore();
  const [departments, setDepartments] = useState<BookingDepartment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    bookingService
      .getDepartments()
      .then((list) =>
        setDepartments(list.filter((d) => !d.status || d.status === "ACTIVE"))
      )
      .catch(() => setError("Failed to load departments."))
      .finally(() => setLoading(false));
  }, []);

  const selected = departments.find((d) => d.departmentId === departmentId);

  return (
    <div>
      <h1 className="text-lg font-bold text-slate-900">Select Department</h1>
      <p className="text-xs text-slate-500 mb-5">
        Choose the department you want to visit.
      </p>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="w-6 h-6 animate-spin text-teal-500" />
        </div>
      ) : error ? (
        <p className="text-sm text-rose-600">{error}</p>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {departments.map((d) => {
            const img = resolveImageUrl(d.imageUrl);
            const active = d.departmentId === departmentId;
            return (
              <button
                key={d.departmentId}
                onClick={() => setDepartment(d)}
                className={`h-full overflow-hidden rounded-xl border bg-white flex flex-col text-xs font-semibold text-slate-800 transition hover:shadow-md ${
                  active
                    ? "border-teal-500 ring-2 ring-teal-500 bg-teal-50/50"
                    : "border-slate-200"
                }`}
              >
                <div className="relative w-full aspect-[4/3] shrink-0 overflow-hidden bg-slate-100 flex items-center justify-center">
                  {img ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={img} alt={d.departmentName} className="absolute inset-0 w-full h-full object-cover" />
                  ) : (
                    <Building2 className="w-8 h-8 text-blue-500" />
                  )}
                </div>
                <span className="flex-1 flex items-center justify-center px-3 py-3 text-center text-sm line-clamp-2">{d.departmentName}</span>
              </button>
            );
          })}
        </div>
      )}

      <div className="flex justify-between mt-8">
        <button
          className={outlineBtn}
          onClick={() => {
            reset();
            router.push("/patient/appointments");
          }}
        >
          Cancel
        </button>
        <button
          className={primaryBtn}
          disabled={!selected}
          onClick={() => router.push("/patient/appointments/booking/time")}
        >
          Next
        </button>
      </div>
    </div>
  );
}
