"use client";

import React, { useState } from "react";
import { Search, SlidersHorizontal, Check, RotateCcw, Plus } from "lucide-react";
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
  onAddDepartment: () => void;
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
  onAddDepartment,
}: DepartmentToolbarProps) {
  const [popoverOpen, setPopoverOpen] = useState(false);

  const hasActiveFilters =
    staffFilter !== "all" || locationFilter !== "all" || searchQuery.trim() !== "";

  return (
    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 my-2">
      {/* Left: Search */}
      <div className="relative flex-1 max-w-md">
        <Search
          className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
          aria-hidden="true"
        />
        <Input
          placeholder="Search departments…"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-10 h-10 rounded-xl bg-white border-gray-200/90 text-xs shadow-xs focus-visible:ring-teal-500 placeholder:text-gray-400"
        />
      </div>

      {/* Right: Count + Filter + Add */}
      <div className="flex items-center gap-2 self-end sm:self-auto">
        <span className="text-xs font-medium text-gray-500 mr-1 hidden md:inline">
          Showing <strong className="text-gray-900 font-bold">{totalCount}</strong> departments
        </span>

        {/* Filter Popover */}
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
            className="w-60 p-4 rounded-2xl border-gray-200 shadow-md space-y-4"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-gray-100 pb-2.5">
              <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider">
                Filter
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

            {/* Status Filter */}
            <div>
              <p className="text-xs font-semibold text-gray-700 mb-2">Status</p>
              <div className="space-y-1">
                {[
                  { label: "All", value: "all" },
                  { label: "Active only", value: "ACTIVE" },
                  { label: "Inactive only", value: "INACTIVE" },
                ].map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => onStaffFilterChange(opt.value as StaffFilterOption)}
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
          </PopoverContent>
        </Popover>

        {/* Add Department Button */}
        <Button
          onClick={onAddDepartment}
          className="h-10 px-4 text-xs font-semibold rounded-xl bg-teal-600 hover:bg-teal-700 text-white shadow-xs flex items-center gap-2 transition-colors"
        >
          <Plus className="h-4 w-4" />
          <span className="hidden sm:inline">Add Department</span>
          <span className="sm:hidden">Add</span>
        </Button>
      </div>
    </div>
  );
}
