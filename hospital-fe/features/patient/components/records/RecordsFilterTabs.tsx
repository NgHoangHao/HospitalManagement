"use client";

import React from "react";
import { RecordFilterTab } from "../../types";

export function formatRecordDateTime(
  value: string | null | undefined
): string {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
}

interface RecordsFilterTabsProps {
  statusFilter: RecordFilterTab;
  onFilterChange: (tab: RecordFilterTab) => void;
}

const FILTER_TABS: { key: RecordFilterTab; label: string }[] = [
  { key: "ALL", label: "ALL" },
  { key: "DRAFT", label: "DRAFT" },
  { key: "CONFIRMED", label: "CONFIRMED" },
  { key: "CANCELLED", label: "CANCELLED" },
];

export function RecordsFilterTabs({
  statusFilter,
  onFilterChange,
}: RecordsFilterTabsProps) {
  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-2">
      {FILTER_TABS.map((tab) => (
        <button
          key={tab.key}
          type="button"
          onClick={() => onFilterChange(tab.key)}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            statusFilter === tab.key
              ? "bg-teal-600 text-white shadow-xs"
              : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

