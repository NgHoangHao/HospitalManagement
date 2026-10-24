"use client";

import React from "react";
import { Search, RotateCcw } from "lucide-react";

interface PatientsTableToolbarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onSearch: () => void;
  statusFilter: string;
  onStatusFilterChange: (value: string) => void;
  genderFilter: string;
  onGenderFilterChange: (value: string) => void;
  sortDirection: "ASC" | "DESC";
  onSortDirectionChange: (value: "ASC" | "DESC") => void;
  onResetFilters: () => void;
}

export function PatientsTableToolbar({
  searchQuery,
  onSearchChange,
  onSearch,
  statusFilter,
  onStatusFilterChange,
  genderFilter,
  onGenderFilterChange,
  sortDirection,
  onSortDirectionChange,
  onResetFilters,
}: PatientsTableToolbarProps) {
  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 sm:p-5 shadow-sm">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        {/* Search input & Search button */}
        <div className="flex flex-1 max-w-md items-center gap-2">
          <div className="relative flex-1">
            <Search
              className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              type="text"
              placeholder="Search by patient name, keyword..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  onSearch();
                }
              }}
              className="w-full rounded-xl border border-border bg-muted/50 pl-10 pr-4 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
            />
          </div>
          <button
            type="button"
            onClick={onSearch}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-xs hover:bg-primary/90 transition-colors cursor-pointer shrink-0"
            title="Search patients"
          >
            <Search className="h-3.5 w-3.5" />
            <span>Search</span>
          </button>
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

          {/* Sort direction dropdown (replacing age filter) */}
          <div className="flex items-center gap-1 text-xs">
            <select
              value={sortDirection}
              onChange={(e) => onSortDirectionChange(e.target.value as "ASC" | "DESC")}
              className="rounded-xl border border-border bg-muted/50 px-3 py-2 text-xs font-medium text-foreground outline-none focus:ring-2 focus:ring-primary transition-colors cursor-pointer"
              title="Sort direction"
            >
              <option value="DESC">Sort: DESC (Newest)</option>
              <option value="ASC">Sort: ASC (Oldest)</option>
            </select>
          </div>

          {/* Reset button */}
          <button
            type="button"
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

