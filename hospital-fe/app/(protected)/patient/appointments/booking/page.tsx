"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Building2, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { bookingService } from "@/features/patient/booking/service";
import { useBookingStore } from "@/features/patient/booking/store";
import { BookingDepartment } from "@/features/patient/booking/types";
import {
  outlineBtn,
  primaryBtn,
  resolveImageUrl,
} from "@/features/patient/booking/utils";

const PAGE_SIZE = 6;

export default function BookingDepartmentPage() {
  const router = useRouter();
  const { departmentId, searchQuery, setDepartment, reset } = useBookingStore();
  const [departments, setDepartments] = useState<BookingDepartment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(0);

  useEffect(() => {
    bookingService
      .getDepartments()
      .then((list) =>
        setDepartments(list.filter((d) => !d.status || d.status === "ACTIVE"))
      )
      .catch(() => setError("Failed to load departments."))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const q = (searchQuery || "").trim().toLowerCase();
    if (!q) return departments;
    return departments.filter((d) =>
      d.departmentName.toLowerCase().includes(q)
    );
  }, [departments, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages - 1);

  useEffect(() => {
    setPage(0);
  }, [searchQuery]);

  const pageItems = filtered.slice(
    currentPage * PAGE_SIZE,
    (currentPage + 1) * PAGE_SIZE
  );

  const selected = departments.find((d) => d.departmentId === departmentId);

  return (
    <div>
      <div className="flex items-end justify-between mb-5">
        <div>
          <h1 className="text-lg font-bold text-slate-900">Select Department</h1>
          <p className="text-xs text-slate-500">
            Choose the department you want to visit.
          </p>
        </div>

        {!loading && !error && filtered.length > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-500">
              {currentPage + 1} / {totalPages}
            </span>
            <button
              type="button"
              disabled={currentPage === 0}
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              aria-label="Previous departments"
              className="w-8 h-8 rounded-lg border border-slate-200 bg-white flex items-center justify-center text-slate-700 hover:bg-slate-50 transition disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={currentPage >= totalPages - 1}
              onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
              aria-label="Next departments"
              className="w-8 h-8 rounded-lg border border-slate-200 bg-white flex items-center justify-center text-slate-700 hover:bg-slate-50 transition disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="w-6 h-6 animate-spin text-teal-500" />
        </div>
      ) : error ? (
        <p className="text-sm text-rose-600">{error}</p>
      ) : pageItems.length === 0 ? (
        <p className="text-sm text-slate-500 py-12 text-center">
          No departments match &ldquo;{searchQuery}&rdquo;.
        </p>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {pageItems.map((d) => {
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
                    <img
                      src={img}
                      alt={d.departmentName}
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                  ) : (
                    <Building2 className="w-8 h-8 text-blue-500" />
                  )}
                </div>
                <span className="flex-1 flex items-center justify-center px-3 py-3 text-center text-sm line-clamp-2">
                  {d.departmentName}
                </span>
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
