"use client";

import React from "react";
import { TimeSlot } from "@/features/patient/types";
import { Sun, Moon, Check, Calendar } from "lucide-react";

interface TimeSlotPickerProps {
  selectedDate: string;
  onSelectDate: (date: string) => void;
  slots: TimeSlot[];
  selectedSlot: string;
  onSelectSlot: (slot: string) => void;
}

export const TimeSlotPicker: React.FC<TimeSlotPickerProps> = ({
  selectedDate,
  onSelectDate,
  slots,
  selectedSlot,
  onSelectSlot,
}) => {
  // Generate next 7 days for quick selection
  const days = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    const dateStr = d.toISOString().split("T")[0];
    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const dayName = i === 0 ? "Today" : i === 1 ? "Tomorrow" : dayNames[d.getDay()];
    const displayDate = `${d.getDate()}/${d.getMonth() + 1}`;
    return { dateStr, dayName, displayDate };
  });

  const morningSlots = slots.filter((s) => s.period === "MORNING");
  const afternoonSlots = slots.filter((s) => s.period === "AFTERNOON");

  return (
    <div className="space-y-6">
      {/* Date Carousel */}
      <div className="space-y-2">
        <label className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
          <Calendar className="w-4 h-4 text-teal-600" />
          <span>1. Select Date</span>
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
          {days.map((d) => {
            const isSelected = selectedDate === d.dateStr;
            return (
              <button
                key={d.dateStr}
                type="button"
                onClick={() => onSelectDate(d.dateStr)}
                className={`py-3 px-2 rounded-2xl border text-center transition-all ${
                  isSelected
                    ? "border-teal-500 bg-teal-600 text-white shadow-md shadow-teal-600/20 font-bold"
                    : "border-slate-200 bg-white hover:border-teal-300 text-slate-700"
                }`}
              >
                <span className={`block text-xs ${isSelected ? "text-teal-100" : "text-slate-400"}`}>
                  {d.dayName}
                </span>
                <span className="block text-base font-extrabold mt-0.5">{d.displayDate}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Time Slots */}
      <div className="space-y-4">
        <label className="text-sm font-bold text-slate-800">
          2. Select Consultation Slot (30-min window)
        </label>

        {/* Morning */}
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-600">
            <Sun className="w-4 h-4" />
            <span>Morning (08:00 - 11:30)</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
            {morningSlots.map((slot) => {
              const isSelected = selectedSlot === slot.time;
              return (
                <button
                  key={slot.id}
                  type="button"
                  disabled={!slot.isAvailable}
                  onClick={() => onSelectSlot(slot.time)}
                  className={`py-2.5 px-3 rounded-xl border text-xs font-semibold transition-all relative flex items-center justify-center ${
                    !slot.isAvailable
                      ? "bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed line-through"
                      : isSelected
                      ? "bg-teal-600 border-teal-600 text-white shadow-sm font-bold"
                      : "bg-white border-slate-200 hover:border-teal-400 text-slate-700"
                  }`}
                >
                  <span>{slot.time.split(" - ")[0]}</span>
                  {isSelected && <Check className="w-3.5 h-3.5 ml-1 stroke-[3]" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Afternoon */}
        <div className="space-y-2 pt-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-indigo-600">
            <Moon className="w-4 h-4" />
            <span>Afternoon (13:30 - 16:30)</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
            {afternoonSlots.map((slot) => {
              const isSelected = selectedSlot === slot.time;
              return (
                <button
                  key={slot.id}
                  type="button"
                  disabled={!slot.isAvailable}
                  onClick={() => onSelectSlot(slot.time)}
                  className={`py-2.5 px-3 rounded-xl border text-xs font-semibold transition-all relative flex items-center justify-center ${
                    !slot.isAvailable
                      ? "bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed line-through"
                      : isSelected
                      ? "bg-teal-600 border-teal-600 text-white shadow-sm font-bold"
                      : "bg-white border-slate-200 hover:border-teal-400 text-slate-700"
                  }`}
                >
                  <span>{slot.time.split(" - ")[0]}</span>
                  {isSelected && <Check className="w-3.5 h-3.5 ml-1 stroke-[3]" />}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
