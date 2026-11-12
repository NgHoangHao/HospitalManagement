"use client";

import React from "react";
import {
  FileText,
  ArrowUpDown,
  Search,
} from "lucide-react";
import { Appointment } from "@/features/admin/types/appointment";
import { AppointmentStatusBadge } from "./AppointmentStatusBadge";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SortField } from "@/features/admin/hooks/useAppointments";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

interface AppointmentsTableProps {
  appointments: Appointment[];
  totalCount: number;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedPeriod: string;
  onPeriodChange: (p: string) => void;
  sortField: SortField;
  sortOrder: "asc" | "desc";
  onSort: (field: SortField) => void;
  selectedIds: string[];
  onToggleSelectAll: () => void;
  onToggleSelectRow: (id: string) => void;
}

export function AppointmentsTable({
  appointments,
  totalCount,
  searchQuery,
  onSearchChange,
  selectedPeriod,
  onPeriodChange,
  sortField,
  sortOrder,
  onSort,
  selectedIds,
  onToggleSelectAll,
  onToggleSelectRow,
}: AppointmentsTableProps) {
  const isAllSelected =
    appointments.length > 0 && selectedIds.length === appointments.length;
  const sortTitle = (field: SortField) =>
    sortField === field ? `Sorted ${sortOrder === "asc" ? "ascending" : "descending"}` : "Sort";

  return (
    <div className="rounded-2xl border border-gray-200/80 bg-white p-5 lg:p-6 shadow-xs w-full">
      {/* Table Header Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-lg font-bold text-gray-900 tracking-tight">
            Appointments
          </h2>
          <p className="text-xs text-gray-500 font-medium mt-0.5">
            Manage scheduled patient visits and clinical consultations
          </p>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          {/* Search input */}
          <div className="relative flex-1 sm:w-64">
            <Search
              className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
              aria-hidden="true"
            />
            <Input
              placeholder="Search patients, doctors..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="pl-9 h-9 text-xs rounded-xl bg-gray-50/80 border-gray-200 focus-visible:ring-teal-500"
            />
          </div>

          {/* Period selector */}
          <Select value={selectedPeriod} onValueChange={(val) => onPeriodChange(val ?? "All")}>
            <SelectTrigger className="w-[125px] h-9 text-xs font-medium rounded-xl border-gray-200 bg-gray-50/80 text-gray-700 focus:ring-teal-500 shrink-0">
              <SelectValue placeholder="Period" />
            </SelectTrigger>
            <SelectContent className="rounded-xl border-gray-200">
              <SelectItem value="All" className="text-xs">All Time</SelectItem>
              <SelectItem value="Today" className="text-xs">Today</SelectItem>
              <SelectItem value="This Week" className="text-xs">This Week</SelectItem>
              <SelectItem value="This Month" className="text-xs">This Month</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Table Container */}
      <div className="overflow-x-auto border border-gray-100 rounded-xl">
        <table className="w-full text-left text-xs">
          {/* Table Header */}
          <thead className="bg-gray-50/80 border-b border-gray-100 text-gray-500 uppercase tracking-wider font-semibold">
            <tr>
              <th className="py-3.5 px-4 w-10">
                <Checkbox
                  checked={isAllSelected}
                  onCheckedChange={onToggleSelectAll}
                  aria-label="Select all appointments"
                  className="rounded-md border-gray-300 data-[state=checked]:bg-teal-600 data-[state=checked]:border-teal-600"
                />
              </th>
              <th className="py-3.5 px-4">
                <button
                  className="flex items-center gap-1.5 font-semibold hover:text-gray-900 transition-colors uppercase"
                  onClick={() => onSort("patientName")}
                  title={sortTitle("patientName")}
                >
                  Appointment
                  <ArrowUpDown className="h-3 w-3 text-gray-400" />
                </button>
              </th>
              <th className="py-3.5 px-4">
                <button
                  className="flex items-center gap-1.5 font-semibold hover:text-gray-900 transition-colors uppercase"
                  onClick={() => onSort("phone")}
                >
                  Room
                  <ArrowUpDown className="h-3 w-3 text-gray-400" />
                </button>
              </th>
              <th className="py-3.5 px-4">
                <button
                  className="flex items-center gap-1.5 font-semibold hover:text-gray-900 transition-colors uppercase"
                  onClick={() => onSort("doctor")}
                >
                  Doctor
                  <ArrowUpDown className="h-3 w-3 text-gray-400" />
                </button>
              </th>
              <th className="py-3.5 px-4">Appointment Type</th>
              <th className="py-3.5 px-4">Notes</th>
              <th className="py-3.5 px-4">
                <button
                  className="flex items-center gap-1.5 font-semibold hover:text-gray-900 transition-colors uppercase"
                  onClick={() => onSort("date")}
                >
                  Date
                  <ArrowUpDown className="h-3 w-3 text-gray-400" />
                </button>
              </th>
              <th className="py-3.5 px-4">
                <button
                  className="flex items-center gap-1.5 font-semibold hover:text-gray-900 transition-colors uppercase"
                  onClick={() => onSort("status")}
                >
                  Status
                  <ArrowUpDown className="h-3 w-3 text-gray-400" />
                </button>
              </th>
              <th className="py-3.5 px-4 text-right">Ticket</th>
            </tr>
          </thead>

          {/* Table Body */}
          <tbody className="divide-y divide-gray-100 bg-white font-normal text-gray-800">
            {appointments.length === 0 ? (
              <tr>
                <td colSpan={9} className="py-10 text-center text-gray-400">
                  No appointments found matching your search.
                </td>
              </tr>
            ) : (
              appointments.map((item) => {
                const isSelected = selectedIds.includes(item.id);
                return (
                  <tr
                    key={item.id}
                    className={`transition-colors hover:bg-teal-50/30 ${isSelected ? "bg-teal-50/50" : ""
                      }`}
                  >
                    {/* Checkbox */}
                    <td className="py-3.5 px-4">
                      <Checkbox
                        checked={isSelected}
                        onCheckedChange={() => onToggleSelectRow(item.id)}
                        aria-label={`Select appointment for ${item.patientName}`}
                        className="rounded-md border-gray-300 data-[state=checked]:bg-teal-600 data-[state=checked]:border-teal-600"
                      />
                    </td>

                    {/* Patient Cell */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <Avatar>
                          <AvatarFallback className="bg-secondary text-secondary-foreground text-xs font-bold">
                            {item.initials}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-semibold text-gray-900 text-xs">
                            {item.patientName}
                          </p>
                          <p className="text-[11px] text-gray-400 font-medium">
                            #{item.id}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Phone */}
                    <td className="py-3.5 px-4 font-medium text-gray-700">
                      {item.phone}
                    </td>

                    {/* Doctor Cell */}
                    <td className="py-3.5 px-4">
                      <div>
                        <p className="font-medium text-gray-900">{item.doctor}</p>
                        <p className="text-[11px] text-gray-400 font-medium">
                          {item.specialty}
                        </p>
                      </div>
                    </td>

                    {/* Type */}
                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-gray-100 text-gray-700 font-medium text-[11px]">
                        {item.type}
                      </span>
                    </td>

                    {/* Notes */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1.5 text-gray-600">
                        <FileText className="h-3.5 w-3.5 text-gray-400 shrink-0" />
                        <span className="truncate max-w-[140px]" title={item.notes}>
                          {item.notes}
                        </span>
                      </div>
                    </td>

                    {/* Date */}
                    <td className="py-3.5 px-4">
                      <div>
                        <p className="font-medium text-gray-900">{item.date}</p>
                        <p className="text-[11px] text-gray-400 font-medium">
                          {item.time}
                        </p>
                      </div>
                    </td>

                    {/* Status Badge */}
                    <td className="py-3.5 px-4">
                      <AppointmentStatusBadge status={item.status} />
                    </td>

                    <td className="py-3.5 px-4 text-right text-[11px] font-mono text-gray-400">
                      {item.id.slice(0, 8)}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination / Item Count Summary */}
      <div className="flex items-center justify-between mt-4 text-xs text-gray-500 font-medium">
        <div>
          Showing <span className="font-bold text-gray-800">{appointments.length}</span> of{" "}
          <span className="font-bold text-gray-800">{totalCount}</span> appointments
          {selectedIds.length > 0 && (
            <span className="ml-2 text-teal-700 font-semibold">
              ({selectedIds.length} selected)
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
