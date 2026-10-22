"use client";

import React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { PatientListItem } from "@/features/department-manager/types/patient";
import { PatientStatusBadge } from "./PatientStatusBadge";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

interface PatientsTableProps {
  patients: PatientListItem[];
  selectedIds: string[];
  onToggleSelect: (id: string) => void;
  onToggleSelectAll: () => void;
}

export function PatientsTable({
  patients,
  selectedIds,
  onToggleSelect,
  onToggleSelectAll,
}: PatientsTableProps) {
  const allSelected = patients.length > 0 && selectedIds.length === patients.length;

  if (patients.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-card p-12 text-center shadow-sm">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted text-muted-foreground mb-3">
          ðŸ”
        </div>
        <h3 className="text-base font-semibold text-foreground">No patients found</h3>
        <p className="text-xs text-muted-foreground mt-1 max-w-sm">
          No patient records matched your active search or filter criteria. Try resetting your filters.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead>
            <tr className="border-b border-border bg-muted/30 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              <th className="px-4 py-3.5 w-10">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={onToggleSelectAll}
                  className="rounded border-border text-primary focus:ring-primary h-4 w-4 cursor-pointer"
                  aria-label="Select all patients"
                />
              </th>
              <th className="px-4 py-3.5">Name / ID</th>
              <th className="px-4 py-3.5">Gender / Age</th>
              <th className="px-4 py-3.5">Condition</th>
              <th className="px-4 py-3.5">Doctor / Dept</th>
              <th className="px-4 py-3.5">Type</th>
              <th className="px-4 py-3.5 hidden md:table-cell">Admission Date</th>
              <th className="px-4 py-3.5 hidden lg:table-cell">Location</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5 w-10 text-center"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {patients.map((patient) => {
              const isSelected = selectedIds.includes(patient.id);
              return (
                <tr
                  key={patient.id}
                  className={cn(
                    "hover:bg-muted/30 transition-colors group cursor-pointer",
                    isSelected && "bg-secondary/40"
                  )}
                >
                  <td className="px-4 py-3.5" onClick={(e) => e.stopPropagation()}>
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => onToggleSelect(patient.id)}
                      className="rounded border-border text-primary focus:ring-primary h-4 w-4 cursor-pointer"
                      aria-label={`Select ${patient.name}`}
                    />
                  </td>

                  {/* Name & ID */}
                  <td className="px-4 py-3.5">
                    <Link
                      href={`/department-manager/patient-management/${patient.id}`}
                      className="flex items-center gap-3 group-hover:text-primary transition-colors"
                    >
                      <Avatar>
                        <AvatarFallback className="bg-secondary text-secondary-foreground text-xs font-bold">
                          {(() => {
                            const words = patient.name.trim().split(" ");
                            const firstLetter = words[0]?.[0] || "";
                            const lastLetter = words.length > 1 ? words[words.length - 1]?.[0] : "";
                            return (firstLetter + lastLetter).toUpperCase();
                          })()}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-semibold text-foreground group-hover:text-primary transition-colors leading-tight">
                          {patient.name}
                        </p>
                        <p className="text-xs text-muted-foreground font-mono mt-0.5">
                          #{patient.id}
                        </p>
                      </div>
                    </Link>
                  </td>

                  {/* Gender / Age */}
                  <td className="px-4 py-3.5 text-foreground font-medium">
                    <span className="inline-flex items-center gap-1">
                      <span>{patient.genderSymbol}</span>
                      <span>{patient.age}</span>
                    </span>
                  </td>

                  {/* Condition */}
                  <td className="px-4 py-3.5">
                    <span className="font-medium text-foreground">
                      {patient.condition}
                    </span>
                  </td>

                  {/* Doctor / Dept */}
                  <td className="px-4 py-3.5">
                    <div>
                      <p className="font-medium text-foreground leading-tight">
                        {patient.doctorName}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {patient.department}
                      </p>
                    </div>
                  </td>

                  {/* Patient Type */}
                  <td className="px-4 py-3.5 text-foreground font-medium text-xs">
                    {patient.patientType}
                  </td>

                  {/* Admission Date */}
                  <td className="px-4 py-3.5 hidden md:table-cell text-muted-foreground text-xs">
                    {patient.admissionDate || "â€”"}
                  </td>

                  {/* Location */}
                  <td className="px-4 py-3.5 hidden lg:table-cell text-muted-foreground text-xs max-w-[160px] truncate">
                    {patient.location || "â€”"}
                  </td>

                  {/* Status */}
                  <td className="px-4 py-3.5">
                    <PatientStatusBadge status={patient.status} />
                  </td>

                  {/* Arrow Action */}
                  <td className="px-4 py-3.5 text-center">
                    <Link
                      href={`/department-manager/patient-management/${patient.id}`}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                      aria-label={`View details for ${patient.name}`}
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
