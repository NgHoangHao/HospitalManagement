"use client";

import React, { useState } from "react";
import { Filter, Plus, ChevronDown, Check, FileUp } from "lucide-react";
import { DoctorAvailabilityStatus } from "@/features/department-manager/types/doctor";

interface DoctorToolbarProps {
  availableCount: number;
  unavailableCount: number;
  statusFilter: "All Status" | DoctorAvailabilityStatus;
  onStatusFilterChange: (status: "All Status" | DoctorAvailabilityStatus) => void;
  selectedDepartment: string;
  onDepartmentChange: (dept: string) => void;
  departments: string[];
  onOpenAddModal: () => void;
  onOpenImport?: () => void;
  /** False when the current user has no department to create doctors in. */
  canAddDoctor?: boolean;
}

export function DoctorToolbar({
  availableCount,
  unavailableCount,
  statusFilter,
  onStatusFilterChange,
  selectedDepartment,
  onDepartmentChange,
  departments,
  onOpenAddModal,
  onOpenImport,
  canAddDoctor = true,
}: DoctorToolbarProps) {
  const [filterPopoverOpen, setFilterPopoverOpen] = useState(false);
  const [statusDropdownOpen, setStatusDropdownOpen] = useState(false);

  const statusOptions: Array<"All Status" | DoctorAvailabilityStatus> = [
    "All Status",
    "Available",
    "Unavailable",
  ];

  return (
    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
      {/* Dynamic Status Summary Pills */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 rounded-xl bg-status-available px-3.5 py-2 text-xs font-semibold shadow-xs">
          <span className="h-2 w-2 rounded-full bg-[#00BBA7] animate-pulse" />
          <span>{availableCount} Available</span>
        </div>

        <div className="flex items-center gap-2 rounded-xl bg-status-unavailable px-3.5 py-2 text-xs font-semibold shadow-xs">
          <span className="h-2 w-2 rounded-full bg-[#E05252]" />
          <span>{unavailableCount} Unavailable</span>
        </div>
      </div>

      {/* Toolbar Controls */}
      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
        {/* Filter Popover Button */}
        <div className="relative">
          <button
            onClick={() => setFilterPopoverOpen(!filterPopoverOpen)}
            className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all duration-150 cursor-pointer ${
              filterPopoverOpen || selectedDepartment !== "All"
                ? "border-primary bg-secondary text-primary"
                : "border-border bg-card text-foreground hover:bg-muted/50"
            }`}
            aria-expanded={filterPopoverOpen}
            aria-label="Filter doctors by department or status"
          >
            <Filter className="h-4 w-4" />
            <span>Filter</span>
            {selectedDepartment !== "All" && (
              <span className="ml-1 rounded-full bg-primary px-1.5 py-0.5 text-[10px] text-white">
                1
              </span>
            )}
          </button>

          {filterPopoverOpen && (
            <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-border bg-card p-3 shadow-lg z-30 space-y-2">
              <div className="text-xs font-bold text-foreground px-2 py-1">
                Filter by Department
              </div>
              <div className="max-h-48 overflow-y-auto space-y-1">
                {departments.map((dept) => (
                  <button
                    key={dept}
                    onClick={() => {
                      onDepartmentChange(dept);
                      setFilterPopoverOpen(false);
                    }}
                    className={`w-full flex items-center justify-between rounded-xl px-2.5 py-1.5 text-xs text-left cursor-pointer transition-colors ${
                      selectedDepartment === dept
                        ? "bg-secondary text-primary font-medium"
                        : "hover:bg-muted text-foreground"
                    }`}
                  >
                    <span>{dept}</span>
                    {selectedDepartment === dept && <Check className="h-3.5 w-3.5" />}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Status Select Dropdown */}
        <div className="relative">
          <button
            onClick={() => setStatusDropdownOpen(!statusDropdownOpen)}
            className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-3.5 py-2 text-xs font-semibold text-foreground hover:bg-muted/50 transition-all cursor-pointer min-w-[120px] justify-between"
            aria-expanded={statusDropdownOpen}
            aria-label="Filter by availability status"
          >
            <span>{statusFilter}</span>
            <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
          </button>

          {statusDropdownOpen && (
            <div className="absolute right-0 mt-2 w-44 rounded-2xl border border-border bg-card p-1.5 shadow-lg z-30 space-y-0.5">
              {statusOptions.map((option) => (
                <button
                  key={option}
                  onClick={() => {
                    onStatusFilterChange(option);
                    setStatusDropdownOpen(false);
                  }}
                  className={`w-full flex items-center justify-between rounded-xl px-3 py-2 text-xs text-left cursor-pointer transition-colors ${
                    statusFilter === option
                      ? "bg-secondary text-primary font-medium"
                      : "hover:bg-muted text-foreground"
                  }`}
                >
                  <span>{option}</span>
                  {statusFilter === option && <Check className="h-3.5 w-3.5" />}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Import from Excel */}
        {onOpenImport && (
          <button
            type="button"
            onClick={onOpenImport}
            disabled={!canAddDoctor}
            title={canAddDoctor ? undefined : "Your account is not assigned to any department"}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 py-2 text-xs font-semibold text-foreground hover:bg-muted/50 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <FileUp className="h-4 w-4" />
            <span>Import Excel</span>
          </button>
        )}

        {/* Add New Doctor Button */}
        <button
          onClick={onOpenAddModal}
          disabled={!canAddDoctor}
          title={canAddDoctor ? undefined : "Your account is not assigned to any department"}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-xs hover:bg-primary/90 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Plus className="h-4 w-4" />
          <span>Add New Doctor</span>
        </button>
      </div>
    </div>
  );
}
