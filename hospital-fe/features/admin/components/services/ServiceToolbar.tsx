"use client";

import React from "react";
import {
  Search,
  Plus,
  LayoutGrid,
  Table as TableIcon,
  RotateCcw,
  ArrowUpDown,
  Filter,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  ServiceStatusFilter,
  ServiceSortOption,
} from "@/features/admin/types/service";
import { Department } from "@/features/admin/types/department";
import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface ServiceToolbarProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  statusFilter: ServiceStatusFilter;
  onStatusFilterChange: (status: ServiceStatusFilter) => void;
  selectedDepartmentId: string;
  onDepartmentChange: (deptId: string) => void;
  departments: Department[];
  sortOption: ServiceSortOption;
  onSortChange: (sort: ServiceSortOption) => void;
  viewMode: "table" | "card";
  onViewModeChange: (mode: "table" | "card") => void;
  filteredCount: number;
  totalCount: number;
  onResetFilters: () => void;
  onAddService: () => void;
}

export function ServiceToolbar({
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  selectedDepartmentId,
  onDepartmentChange,
  departments,
  sortOption,
  onSortChange,
  viewMode,
  onViewModeChange,
  filteredCount,
  totalCount,
  onResetFilters,
  onAddService,
}: ServiceToolbarProps) {
  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    statusFilter !== "ALL" ||
    selectedDepartmentId !== "ALL" ||
    sortOption !== "price_desc";

  return (
    <div className="flex flex-col gap-3 my-2">
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        {/* Left: Search input */}
        <div className="relative flex-1 max-w-md">
          <Search
            className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
            aria-hidden="true"
          />
          <Input
            placeholder="Search by service name, code, description..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-10 pr-4 h-10 rounded-xl bg-white border-gray-200 text-xs shadow-xs focus-visible:ring-teal-500 placeholder:text-gray-400"
          />
          {searchQuery && (
            <button
              onClick={() => onSearchChange("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xs font-semibold"
            >
              ×
            </button>
          )}
        </div>

        {/* Right Controls: Filters, Sort, View Toggle, CTA */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Department Select Filter */}
          <Select
            value={selectedDepartmentId}
            onValueChange={(val) => {
              if (val) onDepartmentChange(val);
            }}
          >
            <SelectTrigger className="h-10 min-w-[170px] text-xs font-medium rounded-xl border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 focus:ring-teal-500 shadow-xs">
              {/* <div className="flex items-center gap-1.5 truncate"> */}
              <Filter className="h-3.5 w-3.5 text-gray-400 shrink-0" />
              <SelectValue placeholder="All Departments">
                {selectedDepartmentId === "ALL"
                  ? "All Departments"
                  : departments.find(
                    (dept) =>
                      String(dept.departmentId) === selectedDepartmentId
                  )?.departmentName ?? "Select department"}
              </SelectValue>
              {/* </div> */}
            </SelectTrigger>
            <SelectContent className="rounded-xl border-gray-200">
              <SelectItem value="ALL" className="text-xs">
                All Departments
              </SelectItem>
              {departments.map((dept) => (
                <SelectItem
                  key={dept.departmentId}
                  value={dept.departmentId}
                  className="text-xs"
                >
                  {dept.departmentName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Status Segmented Buttons */}
          <div className="flex items-center rounded-xl border border-gray-200 bg-gray-50 p-0.5 shadow-xs">
            {(
              [
                { label: "All", value: "ALL" },
                { label: "Active", value: "ACTIVE" },
                { label: "Inactive", value: "INACTIVE" },
              ] as const
            ).map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => onStatusFilterChange(item.value)}
                className={cn(
                  "px-3 py-1.5 text-xs font-semibold rounded-lg transition-all",
                  statusFilter === item.value
                    ? "bg-white text-teal-700 shadow-xs"
                    : "text-gray-600 hover:text-gray-900"
                )}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Sort Select */}
          <Select
            value={sortOption}
            onValueChange={(val) => {
              if (val) onSortChange(val as ServiceSortOption);
            }}
          >
            <SelectTrigger className="h-10 min-w-[180px] text-xs font-medium rounded-xl border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 focus:ring-teal-500 shadow-xs">
              {/* <div className="flex items-center gap-1.5 truncate"> */}
              <ArrowUpDown className="h-3.5 w-3.5 text-gray-400 shrink-0" />
              <SelectValue placeholder="Sort services">
                {{
                  price_desc: "Price: Highest first",
                  price_asc: "Price: Lowest first",
                  name_asc: "Name: A to Z",
                  dept_asc: "Department: A to Z",
                  updated_desc: "Recently updated",
                }[sortOption] ?? "Sort services"}
              </SelectValue>
              {/* </div> */}
            </SelectTrigger>
            <SelectContent className="rounded-xl border-gray-200">
              <SelectItem value="price_desc" className="text-xs">
                Price: Highest first
              </SelectItem>
              <SelectItem value="price_asc" className="text-xs">
                Price: Lowest first
              </SelectItem>
              <SelectItem value="name_asc" className="text-xs">
                Name: A to Z
              </SelectItem>
              <SelectItem value="dept_asc" className="text-xs">
                Department: A to Z
              </SelectItem>
              <SelectItem value="updated_desc" className="text-xs">
                Recently updated
              </SelectItem>
            </SelectContent>
          </Select>

          {/* View Mode Toggle */}
          <div className="flex items-center rounded-xl border border-gray-200 bg-gray-50 p-0.5 shadow-xs">
            <button
              type="button"
              onClick={() => onViewModeChange("table")}
              className={cn(
                "p-1.5 rounded-lg transition-all",
                viewMode === "table"
                  ? "bg-white text-teal-700 shadow-xs"
                  : "text-gray-500 hover:text-gray-900"
              )}
              title="Table view"
              aria-label="Table view"
            >
              <TableIcon className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onViewModeChange("card")}
              className={cn(
                "p-1.5 rounded-lg transition-all",
                viewMode === "card"
                  ? "bg-white text-teal-700 shadow-xs"
                  : "text-gray-500 hover:text-gray-900"
              )}
              title="Card view"
              aria-label="Card view"
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
          </div>

          {/* Reset Filters */}
          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onResetFilters}
              className="h-10 px-2.5 text-xs text-gray-500 hover:text-teal-700 hover:bg-teal-50 rounded-xl"
              title="Reset all filters"
            >
              <RotateCcw className="h-3.5 w-3.5 mr-1 text-teal-600" />
              Reset
            </Button>
          )}

          {/* Primary CTA: New Service */}
          <Button
            onClick={onAddService}
            className="h-10 px-4 text-xs font-bold rounded-xl bg-teal-600 hover:bg-teal-700 text-white shadow-xs flex items-center gap-1.5 transition-colors ml-auto lg:ml-0"
          >
            <Plus className="h-4 w-4" />
            <span>New Service</span>
          </Button>
        </div>
      </div>

      {/* Showing Count Information */}
      <div className="flex items-center justify-between text-xs text-gray-500 px-1">
        <span>
          Showing <strong className="text-gray-900 font-bold">{filteredCount}</strong> of{" "}
          <strong className="text-gray-900 font-bold">{totalCount}</strong> services
        </span>

        {hasActiveFilters && (
          <span className="text-[11px] text-teal-700 font-medium">
            Active filters applied
          </span>
        )}
      </div>
    </div>
  );
}
