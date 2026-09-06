"use client";

import React, { useState } from "react";
import { Check, ChevronDown, MoreHorizontal, ChevronUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Appointment } from "@/types";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const statusStyles = {
  completed: "bg-emerald-50 text-emerald-700 border-emerald-200/80 font-semibold",
  scheduled: "bg-denim-50 text-denim-700 border-denim-200 font-semibold",
  cancelled: "bg-rose-50 text-rose-700 border-rose-200/80 font-semibold",
};

export function AppointmentTable({ appointments }: { appointments: Appointment[] }) {
  const [selection, setSelection] = useState<string[]>([]);
  const [filter, setFilter] = useState("This Week");
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: "asc" | "desc" } | null>(null);

  // Base UI Select uses onValueChange(value: T | null, eventDetails) - null when cleared
  const handleFilterChange = (value: string | null) => {
    if (value) setFilter(value);
  };

  const handleSelectAll = () => {
    if (selection.length === appointments.length) {
      setSelection([]);
    } else {
      setSelection(appointments.map((a) => a.id));
    }
  };

  const handleSelect = (id: string) => {
    setSelection((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  const handleSort = (key: string) => {
    setSortConfig((prev) => {
      if (prev?.key === key && prev.direction === "asc") {
        return { key, direction: "desc" };
      }
      return { key, direction: "asc" };
    });
  };

  const sortedAppointments = [...appointments].sort((a, b) => {
    if (!sortConfig) return 0;
    const aVal = a[sortConfig.key as keyof Appointment];
    const bVal = b[sortConfig.key as keyof Appointment];
    if (aVal < bVal) return sortConfig.direction === "asc" ? -1 : 1;
    if (aVal > bVal) return sortConfig.direction === "asc" ? 1 : -1;
    return 0;
  });

  return (
    <Card className="border border-denim-200 bg-white shadow-xs rounded-2xl overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between pb-3 pt-5 px-5 border-b border-denim-100">
        <CardTitle className="text-base font-bold text-denim-950">Patient Appointment</CardTitle>
        <Select value={filter} onValueChange={handleFilterChange}>
          <SelectTrigger className="w-[120px] h-8 text-xs font-medium border-denim-200 bg-denim-50/50 text-denim-950 rounded-lg">
            <SelectValue placeholder="This Week" />
          </SelectTrigger>
          <SelectContent className="rounded-xl border-denim-200">
            <SelectItem value="This Week">This Week</SelectItem>
            <SelectItem value="Last Week">Last Week</SelectItem>
            <SelectItem value="This Month">This Month</SelectItem>
          </SelectContent>
        </Select>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-b border-denim-200 bg-denim-50/70 hover:bg-denim-50/70">
                <TableHead className="w-12 pl-4">
                  {/* Custom checkbox using native input for Base UI compatibility */}
                  <input
                    type="checkbox"
                    checked={selection.length === appointments.length && appointments.length > 0}
                    onChange={handleSelectAll}
                    className="h-4 w-4 rounded border-denim-300 text-denim-500 accent-[#297dce]"
                    aria-label="Select all"
                  />
                </TableHead>
                <TableHead className="cursor-pointer hover:text-denim-950 text-xs font-bold text-denim-800 tracking-wider" onClick={() => handleSort("patientName")}>
                  <div className="flex items-center gap-1">
                    NAME
                    {sortConfig?.key === "patientName" && (
                      sortConfig.direction === "asc" ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />
                    )}
                  </div>
                </TableHead>
                <TableHead className="cursor-pointer hover:text-denim-950 text-xs font-bold text-denim-800 tracking-wider" onClick={() => handleSort("doctorName")}>
                  <div className="flex items-center gap-1">
                    DOCTOR
                    {sortConfig?.key === "doctorName" && (
                      sortConfig.direction === "asc" ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />
                    )}
                  </div>
                </TableHead>
                <TableHead className="text-xs font-bold text-denim-800 tracking-wider">APPOINTMENT TYPE</TableHead>
                <TableHead className="cursor-pointer hover:text-denim-950 text-xs font-bold text-denim-800 tracking-wider" onClick={() => handleSort("date")}>
                  <div className="flex items-center gap-1">
                    DATE & TIME
                    {sortConfig?.key === "date" && (
                      sortConfig.direction === "asc" ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />
                    )}
                  </div>
                </TableHead>
                <TableHead className="text-xs font-bold text-denim-800 tracking-wider">STATUS</TableHead>
                <TableHead className="w-12 pr-4"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedAppointments.map((appointment) => (
                <TableRow
                  key={appointment.id}
                  className="hover:bg-denim-50/50 transition-colors border-b border-denim-100/70"
                  onClick={() => handleSelect(appointment.id)}
                >
                  <TableCell className="p-3.5 pl-4">
                    <input
                      type="checkbox"
                      checked={selection.includes(appointment.id)}
                      onChange={() => handleSelect(appointment.id)}
                      onClick={(e) => e.stopPropagation()}
                      className="h-4 w-4 rounded border-denim-300 text-denim-500 accent-[#297dce]"
                      aria-label={`Select ${appointment.patientName}`}
                    />
                  </TableCell>
                  <TableCell className="font-semibold text-denim-950 text-sm">{appointment.patientName}</TableCell>
                  <TableCell>
                    <div>
                      <p className="font-semibold text-denim-950 text-xs">{appointment.doctorName}</p>
                      <p className="text-[11px] text-denim-800/70 font-medium">{appointment.specialty}</p>
                    </div>
                  </TableCell>
                  <TableCell className="text-xs font-medium text-denim-800/90">{appointment.appointmentType}</TableCell>
                  <TableCell>
                    <div>
                      <p className="font-semibold text-denim-950 text-xs">{appointment.date}</p>
                      <p className="text-[11px] text-muted-foreground font-medium">{appointment.time}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={cn(
                        "capitalize text-[11px] px-2.5 py-0.5 rounded-full border shadow-none",
                        statusStyles[appointment.status as keyof typeof statusStyles]
                      )}
                    >
                      {appointment.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="pr-4 text-right">
                    {/* Base UI DropdownMenuTrigger: renders its own button, no asChild */}
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        className="p-1 hover:bg-denim-100 rounded-lg transition-colors inline-flex items-center justify-center outline-none"
                        aria-label="More actions"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <MoreHorizontal className="h-4 w-4 text-denim-800/70" aria-hidden="true" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="rounded-xl border-denim-200">
                        <DropdownMenuItem className="focus:bg-denim-50 focus:text-denim-950">View Details</DropdownMenuItem>
                        <DropdownMenuItem className="focus:bg-denim-50 focus:text-denim-950">Edit Appointment</DropdownMenuItem>
                        <DropdownMenuItem className="focus:bg-denim-50 focus:text-denim-950">Reschedule</DropdownMenuItem>
                        <DropdownMenuSeparator className="bg-denim-100" />
                        <DropdownMenuItem className="text-rose-600 focus:bg-rose-50 focus:text-rose-700">Cancel</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}