"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { bookingService } from "../services/booking.service";
import { useBookingStore } from "./useBookingStore";
import { BookingSlot, SlotsByDate } from "../types";
import { hhmm, toDateKey } from "../data/booking";

const RANGE_DAYS = 60;

function isFutureSlot(startTime: string | undefined, nowMs: number): boolean {
  if (!startTime) return false;
  const parsed = new Date(startTime).getTime();
  return !Number.isNaN(parsed) && parsed > nowMs;
}

export function useBookingTime() {
  const router = useRouter();
  const { departmentId, departmentName, startTime, setTime } =
    useBookingStore();
  const [rawSlots, setRawSlots] = useState<SlotsByDate>({});
  const [nowMs, setNowMs] = useState(() => Date.now());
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

  // Periodically advance current time so past slots drop off if the tab stays open
  useEffect(() => {
    const t = setInterval(() => setNowMs(Date.now()), 30_000);
    return () => clearInterval(t);
  }, []);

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
        const now = Date.now();
        setNowMs(now);
        // Regroup by the slot's own startTime date and drop slots already in the past
        const grouped: SlotsByDate = {};
        Object.values(data ?? {})
          .flat()
          .forEach((s) => {
            if (!isFutureSlot(s?.startTime, now)) return;
            const k = s.startTime.slice(0, 10);
            (grouped[k] ||= []).push(s);
          });
        setRawSlots(grouped);
        const keys = Object.keys(grouped).sort();
        if ((!dateKey || !grouped[dateKey]?.length) && keys.length) {
          setDateKey(keys[0]);
          const [y, m] = keys[0].split("-").map(Number);
          if (y && m) setMonth(new Date(y, m - 1, 1));
        }
      })
      .catch(() => setError("Failed to load time slots."))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [departmentId]);

  const slots = useMemo<SlotsByDate>(() => {
    const next: SlotsByDate = {};
    for (const [k, list] of Object.entries(rawSlots)) {
      const future = list.filter((s) => isFutureSlot(s.startTime, nowMs));
      if (future.length > 0) next[k] = future;
    }
    return next;
  }, [rawSlots, nowMs]);

  // Clear selection if the chosen slot has passed while staying on this page
  useEffect(() => {
    if (selected && !isFutureSlot(selected.startTime, nowMs)) {
      setSelected(null);
    }
  }, [selected, nowMs]);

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

