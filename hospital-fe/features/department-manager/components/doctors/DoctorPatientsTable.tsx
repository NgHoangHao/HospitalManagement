"use client";

import React, { useState, useMemo } from "react";
import { DoctorAssignedPatient } from "@/features/department-manager/types/doctor";
import { Search, ArrowUpDown, ChevronRight } from "lucide-react";

interface DoctorPatientsTableProps {
  patients: DoctorAssignedPatient[];
}

export function DoctorPatientsTable({ patients }: DoctorPatientsTableProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [sortOrder, setSortOrder] = useState<"Latest" | "Oldest">("Latest");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Filter & Sort patients
  const processedPatients = useMemo(() => {
    let result = patients.filter((p) => {
      const q = searchQuery.toLowerCase().trim();
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.patientId.toLowerCase().includes(q) ||
        p.condition.toLowerCase().includes(q) ||
        p.treatment.toLowerCase().includes(q)
      );
    });

    if (sortOrder === "Oldest") {
      result = [...result].reverse();
    }
    return result;
  }, [patients, searchQuery, sortOrder]);

  const allSelected =
    processedPatients.length > 0 &&
    processedPatients.every((p) => selectedIds.includes(p.id));

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(processedPatients.map((p) => p.id));
    }
  };

  const toggleSelectRow = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((item) => item !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-xs space-y-4">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h3 className="font-bold text-base text-foreground tracking-tight">Assigned Patients</h3>

        <div className="flex flex-wrap items-center gap-2">
          {/* Search Box */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search patients..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 pr-3 py-1.5 rounded-xl border border-border bg-background text-xs text-foreground focus:border-primary focus:outline-hidden w-40 sm:w-48"
            />
          </div>

          {/* Sort Dropdown */}
          <button
            onClick={() => setSortOrder(sortOrder === "Latest" ? "Oldest" : "Latest")}
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-muted transition-colors cursor-pointer"
          >
            <ArrowUpDown className="h-3.5 w-3.5 text-muted-foreground" />
            <span>Sort: {sortOrder}</span>
          </button>
        </div>
      </div>

      {/* Table Container */}
      <div className="overflow-x-auto rounded-xl border border-border/60">
        <table className="w-full text-left text-xs">
          <thead className="bg-muted/50 text-muted-foreground font-semibold border-b border-border/60">
            <tr>
              <th className="py-3 px-4 w-10 text-center">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={toggleSelectAll}
                  className="rounded-md border-border text-primary focus:ring-primary h-4 w-4 cursor-pointer"
                  aria-label="Select all patients"
                />
              </th>
              <th className="py-3 px-4">NAME</th>
              <th className="py-3 px-4">CHECK-IN DATE</th>
              <th className="py-3 px-4">CONDITION</th>
              <th className="py-3 px-4">TREATMENT</th>
              <th className="py-3 px-4 w-10"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/40 font-medium">
            {processedPatients.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-muted-foreground text-xs">
                  No patient records found matching your search.
                </td>
              </tr>
            ) : (
              processedPatients.map((patient) => {
                const isSelected = selectedIds.includes(patient.id);
                return (
                  <tr
                    key={patient.id}
                    className={`transition-colors hover:bg-muted/30 ${
                      isSelected ? "bg-secondary/40" : ""
                    }`}
                  >
                    <td className="py-3 px-4 text-center">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleSelectRow(patient.id)}
                        className="rounded-md border-border text-primary focus:ring-primary h-4 w-4 cursor-pointer"
                        aria-label={`Select ${patient.name}`}
                      />
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2.5">
                        <div className="h-8 w-8 rounded-full bg-secondary text-primary font-bold text-xs flex items-center justify-center border border-primary/20 shrink-0">
                          {patient.avatarInitial}
                        </div>
                        <div>
                          <div className="font-bold text-foreground">{patient.name}</div>
                          <div className="text-[10px] text-muted-foreground">{patient.patientId}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-muted-foreground whitespace-nowrap">
                      {patient.checkInDate}
                    </td>
                    <td className="py-3 px-4">
                      <span className="inline-flex rounded-lg bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
                        {patient.condition}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-foreground line-clamp-1 max-w-[200px]">
                      {patient.treatment}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => alert(`View details for ${patient.name}`)}
                        className="p-1 rounded-md text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
                        aria-label={`Details for ${patient.name}`}
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
