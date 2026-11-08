"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { bookingService } from "../services/booking.service";
import { useBookingStore } from "./useBookingStore";
import { BookingSlot, SlotsByDate } from "../types";
import { hhmm, toDateKey } from "../data/booking";

const RANGE_DAYS = 60;

export function useBookingTime() {
  const router = useRouter();
  const { departmentId, departmentName, startTime, setTime } =
    useBookingStore();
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
    const total = new Date(
      month.getFullYear(),
      month.getMonth() + 1,
      0
    ).getDate();
    const arr: (number | null)[] = Array(first.getDay()).fill(null);
    for (let d = 1; d <= total; d++) arr.push(d);
    return arr;
  }, [month]);

  const daySlots = (dateKey ? slots[dateKey] : []) ?? [];
  const sorted = [...daySlots].sort((a, b) =>
    a.startTime.localeCompare(b.startTime)
  );
  const groups = [
    {
      label: "Morning",
      items: sorted.filter((s) => +hhmm(s.startTime).slice(0, 2) < 12),
    },
    {
      label: "Afternoon",
      items: sorted.filter((s) => {
        const h = +hhmm(s.startTime).slice(0, 2);
        return h >= 12 && h < 17;
      }),
    },
    {
      label: "Evening",
      items: sorted.filter((s) => +hhmm(s.startTime).slice(0, 2) >= 17),
    },
  ];

  const keyOf = (day: number) =>
    toDateKey(new Date(month.getFullYear(), month.getMonth(), day));

  return {
    router,
    departmentId,
    departmentName,
    startTime,
    setTime,
    slots,
    loading,
    error,
    month,
    setMonth,
    dateKey,
    setDateKey,
    selected,
    setSelected,
    cells,
    sorted,
    groups,
    keyOf,
  };
}

