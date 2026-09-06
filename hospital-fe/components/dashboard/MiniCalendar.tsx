"use client";

import React, { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function MiniCalendar() {
  const [currentDate, setCurrentDate] = useState(new Date(2035, 2, 1)); // March 2035
  const selectedDay = 8;
  const highlightedDay = 20;

  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const daysInMonth = getDaysInMonth(currentDate);
  const firstDayIndex = getFirstDayOfMonth(currentDate);
  const prevMonthDays = getDaysInMonth(new Date(currentDate.getFullYear(), currentDate.getMonth(), 0));

  const prevMonth = () => {
    setCurrentDate((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  };

  const renderDays = () => {
    const days = [];

    // Previous month days
    for (let i = firstDayIndex - 1; i >= 0; i--) {
      days.push(
        <button
          key={`prev-${i}`}
          className="h-8 w-8 text-xs text-muted-foreground/40 rounded-full transition-colors disabled:cursor-not-allowed"
          disabled
        >
          {prevMonthDays - i}
        </button>
      );
    }

    // Current month days
    for (let day = 1; day <= daysInMonth; day++) {
      const isSelected = day === selectedDay;
      const isHighlighted = day === highlightedDay;
      days.push(
        <button
          key={`curr-${day}`}
          className={cn(
            "h-8 w-8 text-xs rounded-full transition-all flex items-center justify-center mx-auto font-medium",
            isSelected && "bg-denim-500 text-white font-bold shadow-xs",
            isHighlighted && !isSelected && "bg-denim-100 text-denim-700 font-bold",
            !isSelected && !isHighlighted && "text-denim-950 hover:bg-denim-50"
          )}
          disabled={isSelected || isHighlighted}
        >
          {day}
        </button>
      );
    }

    // Next month days to fill the grid (6 rows * 7 days = 42 cells)
    const totalCells = 42;
    const remainingCells = totalCells - days.length;
    for (let i = 1; i <= remainingCells; i++) {
      days.push(
        <button
          key={`next-${i}`}
          className="h-8 w-8 text-xs text-muted-foreground/40 rounded-full transition-colors disabled:cursor-not-allowed"
          disabled
        >
          {i}
        </button>
      );
    }

    return days;
  };

  return (
    <Card className="border border-denim-200 bg-white shadow-xs rounded-2xl">
      <CardHeader className="pb-2 pt-5 px-5">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-bold text-denim-950">
            {MONTHS[currentDate.getMonth()]} {currentDate.getFullYear()}
          </CardTitle>
          <div className="flex items-center gap-1">
            <button
              onClick={prevMonth}
              className="p-1 hover:bg-denim-50 rounded-lg text-denim-800 transition-colors"
              aria-label="Previous month"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              onClick={nextMonth}
              className="p-1 hover:bg-denim-50 rounded-lg text-denim-800 transition-colors"
              aria-label="Next month"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-0 pt-2">
        <div className="grid grid-cols-7 gap-1 px-4 pb-4 text-center">
          {DAYS.map((day) => (
            <div key={day} className="text-[11px] font-bold text-denim-800/70 py-1 uppercase tracking-wider">
              {day}
            </div>
          ))}
          {renderDays()}
        </div>
      </CardContent>
    </Card>
  );
}