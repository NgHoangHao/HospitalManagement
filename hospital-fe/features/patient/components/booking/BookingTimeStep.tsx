"use client";

import React from "react";
import { ChevronLeft, ChevronRight, Loader2, Building2 } from "lucide-react";
import { BookingSlot, SlotsByDate } from "../../types";
import { hhmm, outlineBtn, primaryBtn } from "../../data/booking";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

interface BookingTimeStepProps {
  departmentName: string | null;
  loading: boolean;
  error: string | null;
  month: Date;
  onMonthChange: (d: Date) => void;
  cells: (number | null)[];
  slots: SlotsByDate;
  dateKey: string | null;
  onSelectDate: (k: string) => void;
  sorted: BookingSlot[];
  groups: { label: string; items: BookingSlot[] }[];
  selected: BookingSlot | null;
  onSelectSlot: (s: BookingSlot) => void;
  keyOf: (day: number) => string;
  onBack: () => void;
  onNext: () => void;
}

export function BookingTimeStep({
  departmentName,
  loading,
  error,
  month,
  onMonthChange,
  cells,
  slots,
  dateKey,
  onSelectDate,
  sorted,
  groups,
  selected,
  onSelectSlot,
  keyOf,
  onBack,
  onNext,
}: BookingTimeStepProps) {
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
                {month.toLocaleString("en-US", {
                  month: "long",
                  year: "numeric",
                })}
              </span>
              <div className="flex gap-3 text-slate-500">
                <button
                  onClick={() =>
                    onMonthChange(
                      new Date(month.getFullYear(), month.getMonth() - 1, 1)
                    )
                  }
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() =>
                    onMonthChange(
                      new Date(month.getFullYear(), month.getMonth() + 1, 1)
                    )
                  }
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="grid grid-cols-7 gap-y-1 text-center">
              {DAYS.map((d) => (
                <div key={d} className="text-[10px] text-slate-400 py-1">
                  {d}
                </div>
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
                    onClick={() => onSelectDate(k)}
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
              <p className="text-xs text-slate-500">
                No slots available on this day.
              </p>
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
                            onClick={() => onSelectSlot(s)}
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
        <button className={outlineBtn} onClick={onBack}>
          Back
        </button>
        <button className={primaryBtn} disabled={!selected} onClick={onNext}>
          Next
        </button>
      </div>
    </div>
  );
}

