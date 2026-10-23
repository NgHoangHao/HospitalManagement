"use client";

import React from "react";
import { Search, RotateCcw } from "lucide-react";

interface PatientsTableToolbarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  statusFilter: string;
  onStatusFilterChange: (value: string) => void;
  genderFilter: string;
  onGenderFilterChange: (value: string) => void;
  ageFilter: string;
  onAgeFilterChange: (value: string) => void;
  onResetFilters: () => void;
}

export function PatientsTableToolbar({
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  genderFilter,
  onGenderFilterChange,
  ageFilter,
  onAgeFilterChange,
  onResetFilters,
}: PatientsTableToolbarProps) {
  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 sm:p-5 shadow-sm">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        {/* Search input */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <input
            type="text"
            placeholder="Search by patient name, keyword..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full rounded-xl border border-border bg-muted/50 pl-10 pr-4 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
          />
        </div>

        {/* Filter controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Status dropdown */}
          <div className="flex items-center gap-1 text-xs">
            <select
              value={statusFilter}
              onChange={(e) => onStatusFilterChange(e.target.value)}
              className="rounded-xl border border-border bg-muted/50 px-3 py-2 text-xs font-medium text-foreground outline-none focus:ring-2 focus:ring-primary transition-colors cursor-pointer"
            >
              <option value="All">Status: All</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
              <option value="DELETED">Deleted</option>
              <option value="FORGOT_PASS">Forgot Pass</option>
            </select>
          </div>

          {/* Gender dropdown */}
          <div className="flex items-center gap-1 text-xs">
            <select
              value={genderFilter}
              onChange={(e) => onGenderFilterChange(e.target.value)}
              className="rounded-xl border border-border bg-muted/50 px-3 py-2 text-xs font-medium text-foreground outline-none focus:ring-2 focus:ring-primary transition-colors cursor-pointer"
            >
              <option value="All">Gender: All</option>
              <option value="MALE">Male</option>
              <option value="FEMALE">Female</option>
              <option value="OTHER">Other</option>
            </select>
          </div>

          {/* Age filter input & preset */}
          <div className="flex items-center gap-1 text-xs">
            <input
              type="text"
              placeholder="Age: 18 or 18-25"
              value={ageFilter}
              onChange={(e) => onAgeFilterChange(e.target.value)}
              className="w-36 rounded-xl border border-border bg-muted/50 px-3 py-2 text-xs font-medium text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary transition-colors"
              title="Filter by exact age (e.g. 18) or age range (e.g. 18-25)"
            />
            <select
              value={["18", "18-25", "26-35", "36-50", "51-65"].includes(ageFilter) ? ageFilter : ""}
              onChange={(e) => {
                if (e.target.value) {
                  onAgeFilterChange(e.target.value);
                }
              }}
              className="rounded-xl border border-border bg-muted/50 px-2 py-2 text-xs font-medium text-foreground outline-none focus:ring-2 focus:ring-primary transition-colors cursor-pointer"
              title="Age presets"
            >
              <option value="">Preset</option>
              <option value="18">18 yrs</option>
              <option value="18-25">18–25 yrs</option>
              <option value="26-35">26–35 yrs</option>
              <option value="36-50">36–50 yrs</option>
              <option value="51-65">51–65 yrs</option>
            </select>
          </div>

          {/* Reset button */}
          <button
            onClick={onResetFilters}
            className="flex items-center gap-1.5 rounded-xl border border-border bg-muted/40 px-3 py-2 text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
            title="Reset Filters"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>
    </div>
  );
}

