"use client";

import React, { useState } from "react";
import { Check, ChevronDown, FileUp, Filter, Plus, Search, X } from "lucide-react";

interface UserToolbarProps {
  activeCount: number;
  inactiveCount: number;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  statusFilter: string;
  onStatusFilterChange: (value: string) => void;
  genderFilter: string;
  onGenderFilterChange: (value: string) => void;
  sortDirection: "ASC" | "DESC";
  onSortDirectionChange: (value: "ASC" | "DESC") => void;
  onOpenImport: () => void;
  onOpenAddDoctor: () => void;
}

const STATUS_OPTIONS = [
  { value: "ALL", label: "All Status" },
  { value: "ACTIVE", label: "Active" },
  { value: "INACTIVE", label: "Inactive" },
  { value: "FORGOT_PASS", label: "Pending" },
  { value: "DELETED", label: "Deleted" },
];

const GENDER_OPTIONS = [
  { value: "ALL", label: "All Genders" },
  { value: "MALE", label: "Male" },
  { value: "FEMALE", label: "Female" },
  { value: "OTHER", label: "Other" },
];

export function UserToolbar({
  activeCount,
  inactiveCount,
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  genderFilter,
  onGenderFilterChange,
  sortDirection,
  onSortDirectionChange,
  onOpenImport,
  onOpenAddDoctor,
}: UserToolbarProps) {
  const [filterOpen, setFilterOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);

  const activeFilterCount =
    (genderFilter !== "ALL" ? 1 : 0) + (sortDirection !== "DESC" ? 1 : 0);

  const currentStatusLabel =
    STATUS_OPTIONS.find((opt) => opt.value === statusFilter)?.label ?? "All Status";

  return (
    <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
      {/* Status Summary Pills + Search */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1 min-w-0">
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="flex items-center gap-2 rounded-xl bg-status-available px-3.5 py-2 text-xs font-semibold shadow-xs">
            <span className="h-2 w-2 rounded-full bg-[#00BBA7] animate-pulse" />
            <span>{activeCount} Active</span>
          </div>
          <div className="flex items-center gap-2 rounded-xl bg-status-unavailable px-3.5 py-2 text-xs font-semibold shadow-xs">
            <span className="h-2 w-2 rounded-full bg-[#E05252]" />
            <span>{inactiveCount} Inactive</span>
          </div>
        </div>

        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search name, email, or phone..."
            className="w-full h-9 rounded-xl border border-border bg-card pl-9 pr-8 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-hidden"
            aria-label="Search users"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Right Toolbar Controls */}
      <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 shrink-0">
        {/* Filter Popover (Gender + Sort) */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setFilterOpen((prev) => !prev);
              setStatusOpen(false);
            }}
            className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all duration-150 cursor-pointer ${
              filterOpen || activeFilterCount > 0
                ? "border-primary bg-secondary text-primary"
                : "border-border bg-card text-foreground hover:bg-muted/50"
            }`}
            aria-expanded={filterOpen}
            aria-label="Filter users"
          >
            <Filter className="h-4 w-4" />
            <span>Filter</span>
            {activeFilterCount > 0 && (
              <span className="ml-0.5 rounded-full bg-primary px-1.5 py-0.5 text-[10px] text-white leading-none">
                {activeFilterCount}
              </span>
            )}
          </button>

          {filterOpen && (
            <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-border bg-card p-3 shadow-lg z-30 space-y-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground px-2 mb-1.5">
                  Gender
                </p>
                <div className="space-y-0.5">
                  {GENDER_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => onGenderFilterChange(opt.value)}
                      className={`w-full flex items-center justify-between rounded-xl px-2.5 py-1.5 text-xs text-left cursor-pointer transition-colors ${
                        genderFilter === opt.value
                          ? "bg-secondary text-primary font-semibold"
                          : "hover:bg-muted text-foreground"
                      }`}
                    >
                      <span>{opt.label}</span>
                      {genderFilter === opt.value && <Check className="h-3.5 w-3.5" />}
                    </button>
                  ))}
                </div>
              </div>

              <div className="border-t border-border/60 pt-2.5">
                <p className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground px-2 mb-1.5">
                  Sort by Created Date
                </p>
                <div className="space-y-0.5">
                  {(
                    [
                      { value: "DESC", label: "Newest first" },
                      { value: "ASC", label: "Oldest first" },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => {
                        onSortDirectionChange(opt.value);
                        setFilterOpen(false);
                      }}
                      className={`w-full flex items-center justify-between rounded-xl px-2.5 py-1.5 text-xs text-left cursor-pointer transition-colors ${
                        sortDirection === opt.value
                          ? "bg-secondary text-primary font-semibold"
                          : "hover:bg-muted text-foreground"
                      }`}
                    >
                      <span>{opt.label}</span>
                      {sortDirection === opt.value && <Check className="h-3.5 w-3.5" />}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Status Dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setStatusOpen((prev) => !prev);
              setFilterOpen(false);
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-3.5 py-2 text-xs font-semibold text-foreground hover:bg-muted/50 transition-all cursor-pointer min-w-[120px] justify-between"
            aria-expanded={statusOpen}
            aria-label="Filter by status"
          >
            <span>{currentStatusLabel}</span>
            <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
          </button>

          {statusOpen && (
            <div className="absolute right-0 mt-2 w-44 rounded-2xl border border-border bg-card p-1.5 shadow-lg z-30 space-y-0.5">
              {STATUS_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    onStatusFilterChange(opt.value);
                    setStatusOpen(false);
                  }}
                  className={`w-full flex items-center justify-between rounded-xl px-3 py-2 text-xs text-left cursor-pointer transition-colors ${
                    statusFilter === opt.value
                      ? "bg-secondary text-primary font-medium"
                      : "hover:bg-muted text-foreground"
                  }`}
                >
                  <span>{opt.label}</span>
                  {statusFilter === opt.value && <Check className="h-3.5 w-3.5" />}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Import Excel (opens role selector modal) */}
        <button
          type="button"
          onClick={onOpenImport}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 py-2 text-xs font-semibold text-foreground hover:bg-muted/50 transition-all cursor-pointer"
        >
          <FileUp className="h-4 w-4 text-primary" />
          <span>Import Excel</span>
        </button>

        {/* Add New Doctor */}
        <button
          type="button"
          onClick={onOpenAddDoctor}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-xs hover:bg-primary/90 transition-all cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Add Doctor</span>
        </button>
      </div>
    </div>
  );
}
