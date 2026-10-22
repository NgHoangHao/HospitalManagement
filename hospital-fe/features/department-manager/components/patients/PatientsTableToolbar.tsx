"use client";

import React from "react";
import { Search, Filter, RotateCcw } from "lucide-react";
import { Gender, PatientType } from "@/features/department-manager/types/patient";

interface PatientsTableToolbarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  genderFilter: Gender | "All";
  onGenderFilterChange: (value: Gender | "All") => void;
  ageFilter: string;
  onAgeFilterChange: (value: string) => void;
  patientTypeFilter: PatientType | "All";
  onPatientTypeFilterChange: (value: PatientType | "All") => void;
  conditionFilter: string;
  onConditionFilterChange: (value: string) => void;
  availableConditions: string[];
  onResetFilters: () => void;
}

export function PatientsTableToolbar({
  searchQuery,
  onSearchChange,
  genderFilter,
  onGenderFilterChange,
  ageFilter,
  onAgeFilterChange,
  patientTypeFilter,
  onPatientTypeFilterChange,
  conditionFilter,
  onConditionFilterChange,
  availableConditions,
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
            placeholder="Search by patient name, ID, doctor or condition..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full rounded-xl border border-border bg-muted/50 pl-10 pr-4 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
          />
        </div>

        {/* Filter selects */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Gender dropdown */}
          <div className="flex items-center gap-1 text-xs">
            <select
              value={genderFilter}
              onChange={(e) => onGenderFilterChange(e.target.value as Gender | "All")}
              className="rounded-xl border border-border bg-muted/50 px-3 py-2 text-xs font-medium text-foreground outline-none focus:ring-2 focus:ring-primary transition-colors cursor-pointer"
            >
              <option value="All">Gender: All</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
            </select>
          </div>

          {/* Age range dropdown */}
          <div className="flex items-center gap-1 text-xs">
            <select
              value={ageFilter}
              onChange={(e) => onAgeFilterChange(e.target.value)}
              className="rounded-xl border border-border bg-muted/50 px-3 py-2 text-xs font-medium text-foreground outline-none focus:ring-2 focus:ring-primary transition-colors cursor-pointer"
            >
              <option value="All">Age: All</option>
              <option value="0-17">0â€“17 yrs</option>
              <option value="18-30">18â€“30 yrs</option>
              <option value="31-45">31â€“45 yrs</option>
              <option value="46-60">46â€“60 yrs</option>
              <option value="61+">61+ yrs</option>
            </select>
          </div>

          {/* Patient Type dropdown */}
          <div className="flex items-center gap-1 text-xs">
            <select
              value={patientTypeFilter}
              onChange={(e) => onPatientTypeFilterChange(e.target.value as PatientType | "All")}
              className="rounded-xl border border-border bg-muted/50 px-3 py-2 text-xs font-medium text-foreground outline-none focus:ring-2 focus:ring-primary transition-colors cursor-pointer"
            >
              <option value="All">Type: All</option>
              <option value="Inpatient">Inpatient</option>
              <option value="Outpatient">Outpatient</option>
            </select>
          </div>

          {/* Condition dropdown */}
          <div className="flex items-center gap-1 text-xs">
            <select
              value={conditionFilter}
              onChange={(e) => onConditionFilterChange(e.target.value)}
              className="rounded-xl border border-border bg-muted/50 px-3 py-2 text-xs font-medium text-foreground outline-none focus:ring-2 focus:ring-primary transition-colors cursor-pointer max-w-[150px] truncate"
            >
              {availableConditions.map((cond) => (
                <option key={cond} value={cond}>
                  {cond === "All" ? "Condition: All" : cond}
                </option>
              ))}
            </select>
          </div>

          {/* Reset button */}
          <button
            onClick={onResetFilters}
            className="flex items-center gap-1.5 rounded-xl border border-border bg-muted/40 px-3 py-2 text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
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
