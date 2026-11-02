"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, Loader2, Building2 } from "lucide-react";
import { bookingService } from "@/features/patient/booking/service";
import { useBookingStore } from "@/features/patient/booking/store";
import { BookingSlot, SlotsByDate } from "@/features/patient/booking/types";
import {
  hhmm,
  outlineBtn,
  primaryBtn,
  toDateKey,
} from "@/features/patient/booking/utils";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const RANGE_DAYS = 60;

export default function BookingTimePage() {
  const router = useRouter();
  const { departmentId, departmentName, startTime, setTime } = useBookingStore();
  const [slots, setSlots] = useState<SlotsByDate>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [month, setMonth] = useState(() => {
    const n = new Date();
    return new Date(n.getFullYear(), n.getMonth(), 1);
  });
  const [dateKey, setDateKey] = useState<string | null>(
    startTime ? startTime.slice(0, 10) : null
  );
  const [selected, setSelected] = useState<BookingSlot | null>(null);

  useEffect(() => {
    if (!departmentId) {
      router.replace("/patient/appointments/booking");
      return;
    }
    const today = new Date();
    const end = new Date();
    end.setDate(end.getDate() + RANGE_DAYS);
    bookingService
      .getSlots(departmentId, toDateKey(today), toDateKey(end))
      .then((data) => {
        // Regroup by the slot's own startTime date (map keys may use another format)
        const grouped: SlotsByDate = {};
        Object.values(data ?? {})
          .flat()
          .forEach((s) => {
            if (!s?.startTime) return;
            const k = s.startTime.slice(0, 10);
            (grouped[k] ||= []).push(s);
          });
        setSlots(grouped);
        const keys = Object.keys(grouped).sort();
        if (!dateKey && keys.length) {
          setDateKey(keys[0]);
          const [y, m] = keys[0].split("-").map(Number);
          if (y && m) setMonth(new Date(y, m - 1, 1));
        }
      })
      .catch(() => setError("Failed to load time slots."))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [departmentId]);

  // restore previously selected slot
  useEffect(() => {
    if (startTime && dateKey) {
      const found = slots[dateKey]?.find((s) => s.startTime === startTime);
      if (found) setSelected(found);
    }
  }, [slots, startTime, dateKey]);

  const cells = useMemo(() => {
    const first = new Date(month.getFullYear(), month.getMonth(), 1);
    const total = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    const arr: (number | null)[] = Array(first.getDay()).fill(null);
    for (let d = 1; d <= total; d++) arr.push(d);
    return arr;
  }, [month]);

  const daySlots = (dateKey ? slots[dateKey] : []) ?? [];
  const sorted = [...daySlots].sort((a, b) => a.startTime.localeCompare(b.startTime));
  const groups = [
    { label: "Morning", items: sorted.filter((s) => +hhmm(s.startTime).slice(0, 2) < 12) },
    {
      label: "Afternoon",
      items: sorted.filter((s) => {
        const h = +hhmm(s.startTime).slice(0, 2);
        return h >= 12 && h < 17;
      }),
    },
    { label: "Evening", items: sorted.filter((s) => +hhmm(s.startTime).slice(0, 2) >= 17) },
  ];

  const keyOf = (day: number) =>
    toDateKey(new Date(month.getFullYear(), month.getMonth(), day));

  return (
    <div>
      <h1 className="text-lg font-bold text-slate-900">Select Date & Time</h1>
      <p className="text-xs text-slate-500 mb-3">
        Pick a slot — available doctors will be shown next.
      </p>
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 text-teal-700 text-[11px] font-medium mb-4">
        <Building2 className="w-3 h-3" />
        {departmentName}
      </span>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="w-6 h-6 animate-spin text-teal-500" />
        </div>
      ) : error ? (
        <p className="text-sm text-rose-600">{error}</p>
      ) : (
        <>
          <div className="bg-white rounded-2xl border border-slate-200 p-5">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold text-slate-800">
                {month.toLocaleString("en-US", { month: "long", year: "numeric" })}
              </span>
              <div className="flex gap-3 text-slate-500">
                <button onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}>
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="grid grid-cols-7 gap-y-1 text-center">
              {DAYS.map((d) => (
                <div key={d} className="text-[10px] text-slate-400 py-1">{d}</div>
              ))}
              {cells.map((day, i) => {
                if (day === null) return <div key={i} />;
                const k = keyOf(day);
                const available = !!slots[k]?.length;
                const active = k === dateKey;
                return (
                  <button
                    key={i}
                    disabled={!available}
                    onClick={() => {
                      setDateKey(k);
                      setSelected(null);
                    }}
                    className={`mx-auto w-full max-w-[72px] h-7 rounded-md text-xs transition ${
                      active
                        ? "bg-teal-500 text-white font-bold"
                        : available
                        ? "text-slate-800 font-medium hover:bg-teal-50"
                        : "text-slate-300 cursor-not-allowed"
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-5 space-y-4">
            {dateKey && sorted.length === 0 && (
              <p className="text-xs text-slate-500">No slots available on this day.</p>
            )}
            {groups.map(
              (g) =>
                g.items.length > 0 && (
                  <div key={g.label}>
                    <p className="text-[10px] font-semibold tracking-wider text-slate-500 uppercase mb-2">
                      {g.label}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {g.items.map((s) => {
                        const active = selected?.startTime === s.startTime;
                        return (
                          <button
                            key={s.startTime}
                            onClick={() => setSelected(s)}
                            className={`px-4 py-1.5 rounded-full border text-xs font-medium transition ${
                              active
                                ? "bg-teal-500 border-teal-500 text-white"
                                : "bg-white border-slate-200 text-slate-800 hover:border-teal-400"
                            }`}
                          >
                            {hhmm(s.startTime)}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )
            )}
          </div>
        </>
      )}

      <div className="flex justify-between mt-8">
        <button className={outlineBtn} onClick={() => router.push("/patient/appointments/booking")}>
          Back
        </button>
        <button
          className={primaryBtn}
          disabled={!selected}
          onClick={() => {
            if (!selected) return;
            setTime(selected.startTime, selected.endTime);
            router.push("/patient/appointments/booking/doctor");
          }}
        >
          Next
        </button>
      </div>
    </div>
  );
}
