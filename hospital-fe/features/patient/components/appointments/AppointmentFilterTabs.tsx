"use client";

import React from "react";
import { AppointmentTabFilter } from "../../types";

interface AppointmentFilterTabsProps {
  activeTab: AppointmentTabFilter;
  onTabChange: (tab: AppointmentTabFilter) => void;
}

const TABS: { key: AppointmentTabFilter; label: string }[] = [
  { key: "ALL", label: "All" },
  { key: "UPCOMING", label: "Upcoming" },
  { key: "COMPLETED", label: "Completed" },
];

export function AppointmentFilterTabs({
  activeTab,
  onTabChange,
}: AppointmentFilterTabsProps) {
  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-slate-200">
      {TABS.map((tab) => (
        <button
          key={tab.key}
          type="button"
          onClick={() => onTabChange(tab.key)}
          className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
            activeTab === tab.key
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

