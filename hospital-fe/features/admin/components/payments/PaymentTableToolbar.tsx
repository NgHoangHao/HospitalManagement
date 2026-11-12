"use client";

import React from "react";
import { Search, Download, ChevronDown } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { StatusTabOption } from "@/features/admin/hooks/usePayments";
import { cn } from "@/lib/utils";

interface PaymentTableToolbarProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  activeStatusTab: StatusTabOption;
  onStatusTabChange: (tab: StatusTabOption) => void;
  categoryFilter: string;
  onCategoryFilterChange: (cat: string) => void;
  onExport: () => void;
}

const STATUS_TABS: StatusTabOption[] = [
  "All",
  "Paid",
  "Pending",
  "Partial",
  "Awaiting Cash",
  "Failed",
];

const METHOD_FILTERS = [
  "All",
  "QR Pay",
  "Internet Banking",
  "Bank Card",
  "E-Wallet",
];

export function PaymentTableToolbar({
  searchQuery,
  onSearchChange,
  activeStatusTab,
  onStatusTabChange,
  categoryFilter,
  onCategoryFilterChange,
  onExport,
}: PaymentTableToolbarProps) {
  return (
    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-5">
      {/* Title & Status Segmented Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <h2 className="text-lg font-bold text-gray-900 tracking-tight shrink-0">
          All Transactions
        </h2>

        {/* Segmented Filter Tabs */}
        <div className="flex items-center p-1 bg-gray-100/80 rounded-xl overflow-x-auto">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => onStatusTabChange(tab)}
              className={cn(
                "px-3 py-1.5 text-xs font-semibold rounded-lg transition-all whitespace-nowrap",
                activeStatusTab === tab
                  ? "bg-[#00BBA7] text-white shadow-xs"
                  : "text-gray-600 hover:text-gray-900"
              )}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Right Controls: Search, Category Dropdown, Export */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Search Input */}
        <div className="relative flex-1 sm:w-56">
          <Search
            className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
            aria-hidden="true"
          />
          <Input
            placeholder="Patient name or Invoice..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-10 h-9 text-xs rounded-xl bg-gray-50/80 border-gray-200 focus-visible:ring-teal-500"
          />
        </div>

        {/* Method Filter Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button
            variant="outline"
            className="h-9 px-3 rounded-xl border-gray-200 bg-white text-xs font-semibold text-gray-700 shadow-xs flex items-center gap-1.5"
          >
            <span>Method: {categoryFilter}</span>
            <ChevronDown className="h-3.5 w-3.5 text-gray-400" />
          </Button>}>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44 rounded-xl border-gray-200">
            {METHOD_FILTERS.map((cat) => (
              <DropdownMenuItem
                key={cat}
                onClick={() => onCategoryFilterChange(cat)}
                className={cn(
                  "text-xs font-medium focus:bg-teal-50 focus:text-teal-900 cursor-pointer",
                  cat === categoryFilter && "bg-teal-50 text-teal-800 font-bold"
                )}
              >
                {cat}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Export Action Button */}
        <Button
          variant="outline"
          onClick={onExport}
          className="h-9 px-3.5 rounded-xl border-gray-200 bg-white hover:bg-gray-50 text-xs font-semibold text-gray-700 shadow-xs flex items-center gap-1.5"
        >
          <Download className="h-3.5 w-3.5 text-teal-600" />
          <span>Export</span>
        </Button>
      </div>
    </div>
  );
}
