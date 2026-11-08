"use client";

import React from "react";
import { BillingStatusTab } from "../../types";

interface BillingFilterTabsProps {
  statusFilter: BillingStatusTab;
  onTabChange: (tab: BillingStatusTab) => void;
}

const TABS: { key: BillingStatusTab; label: string }[] = [
  { key: "ALL", label: "All" },
  { key: "PAID", label: "Paid" },
  { key: "UNPAID", label: "Unpaid" },
];

export function BillingFilterTabs({
  statusFilter,
  onTabChange,
}: BillingFilterTabsProps) {
  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-2">
      {TABS.map((tab) => (
        <button
          key={tab.key}
          type="button"
          onClick={() => onTabChange(tab.key)}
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

