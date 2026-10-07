"use client";

import React, { useState } from "react";
import { Search, SlidersHorizontal, Check, RotateCcw } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { StaffFilterOption } from "@/features/admin/hooks/useDepartments";
import { cn } from "@/lib/utils";

interface DepartmentToolbarProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  staffFilter: StaffFilterOption;
  onStaffFilterChange: (f: StaffFilterOption) => void;
  locationFilter: string;
  onLocationFilterChange: (loc: string) => void;
  onReset: () => void;
  totalCount: number;
}

export function DepartmentToolbar({
  searchQuery,
  onSearchChange,
  staffFilter,
  onStaffFilterChange,
  locationFilter,
  onLocationFilterChange,
  onReset,
  totalCount,
}: DepartmentToolbarProps) {
  const [popoverOpen, setPopoverOpen] = useState(false);

  const hasActiveFilters =
    staffFilter !== "all" || locationFilter !== "all" || searchQuery.trim() !== "";

  return (
    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 my-2">
      {/* Search Input */}
      <div className="relative flex-1 max-w-md">
        <Search
          className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
          aria-hidden="true"
        />
        <Input
          placeholder="Search Departments..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-10 h-10 rounded-xl bg-white border-gray-200/90 text-xs shadow-xs focus-visible:ring-teal-500 placeholder:text-gray-400"
        />
      </div>

      {/* Filter Button Popover & Status Summary */}
      <div className="flex items-center gap-2 self-end sm:self-auto">
        <span className="text-xs font-medium text-gray-500 mr-1 hidden md:inline">
          Showing <strong className="text-gray-900 font-bold">{totalCount}</strong> departments
        </span>

        <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
          <PopoverTrigger render={<Button
            variant="outline"
            className={cn(
              "h-10 px-4 text-xs font-semibold rounded-xl border-gray-200 bg-white text-gray-700 hover:bg-gray-50 shadow-xs flex items-center gap-2",
              hasActiveFilters && "border-teal-500 text-teal-700 bg-teal-50/40"
            )}
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-teal-600" />
            <span>Filter</span>
            {hasActiveFilters && (
              <span className="flex h-2 w-2 rounded-full bg-teal-600" />
            )}
          </Button>}>

          </PopoverTrigger>
          <PopoverContent
            align="end"
            className="w-64 p-4 rounded-2xl border-gray-200 shadow-md space-y-4"
          >
            <div className="flex items-center justify-between border-b border-gray-100 pb-2.5">
              <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider">
                Filter Departments
              </h4>
              {hasActiveFilters && (
                <button
                  onClick={onReset}
                  className="text-[11px] text-teal-600 hover:text-teal-800 font-medium flex items-center gap-1"
                >
                  <RotateCcw className="h-3 w-3" />
                  Reset
                </button>
              )}
            </div>

            {/* Staff Count Filter */}
            <div>
              <p className="text-xs font-semibold text-gray-700 mb-2">
                Staff Count
              </p>
              <div className="space-y-1">
                {[
                  { label: "All Staff Sizes", value: "all" },
                  { label: "Less than 20", value: "under20" },
                  { label: "20–24 Staff", value: "20-24" },
                  { label: "25+ Staff", value: "25plus" },
                ].map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() =>
                      onStaffFilterChange(opt.value as StaffFilterOption)
                    }
                    className={cn(
                      "w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition-colors text-left",
                      staffFilter === opt.value
                        ? "bg-teal-50 text-teal-700 font-semibold"
                        : "text-gray-600 hover:bg-gray-50"
                    )}
                  >
                    <span>{opt.label}</span>
                    {staffFilter === opt.value && (
                      <Check className="h-3.5 w-3.5 text-teal-600" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Location Filter */}
            <div className="pt-2 border-t border-gray-100">
              <p className="text-xs font-semibold text-gray-700 mb-2">
                Building Location
              </p>
              <div className="space-y-1">
                {[
                  { label: "All Locations", value: "all" },
                  { label: "Main Building", value: "Main Building" },
                  { label: "Children's Wing", value: "Children's Wing" },
                  { label: "Heart Center", value: "Heart Center" },
                  { label: "Surgical Block", value: "Surgical Block" },
                  { label: "Maternity Tower", value: "Maternity Tower" },
                ].map((loc) => (
                  <button
                    key={loc.value}
                    onClick={() => onLocationFilterChange(loc.value)}
                    className={cn(
                      "w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition-colors text-left",
                      locationFilter === loc.value
                        ? "bg-teal-50 text-teal-700 font-semibold"
                        : "text-gray-600 hover:bg-gray-50"
                    )}
                  >
                    <span>{loc.label}</span>
                    {locationFilter === loc.value && (
                      <Check className="h-3.5 w-3.5 text-teal-600" />
                    )}
                  </button>
                ))}
              </div>
            </div>
          </PopoverContent>
        </Popover>
      </div>
    </div>
  );
}
