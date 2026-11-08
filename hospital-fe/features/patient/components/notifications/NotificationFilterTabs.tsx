"use client";

import React from "react";

interface NotificationFilterTabsProps {
  activeFilter: string;
  onFilterChange: (filter: string) => void;
}

const CATEGORIES = [
  { key: "ALL", label: "All" },
  { key: "QUEUE", label: "Live Queue" },
  { key: "BILLING", label: "Billing & Payments" },
  { key: "APPOINTMENT", label: "Appointments" },
  { key: "RECORD", label: "Clinical Records" },
];

export function NotificationFilterTabs({
  activeFilter,
  onFilterChange,
}: NotificationFilterTabsProps) {
  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-slate-200">
      {CATEGORIES.map((t) => (
        <button
          key={t.key}
          type="button"
          onClick={() => onFilterChange(t.key)}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
            activeFilter === t.key
              ? "bg-teal-600 text-white shadow-xs"
              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
          }`}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}

