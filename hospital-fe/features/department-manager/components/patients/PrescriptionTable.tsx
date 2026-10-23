"use client";

import React from "react";
import { Pill } from "lucide-react";
import { Medication } from "@/features/department-manager/types/patient";
import { PatientStatusBadge } from "./PatientStatusBadge";

interface PrescriptionTableProps {
  medications: Medication[];
}

export function PrescriptionTable({ medications }: PrescriptionTableProps) {
  return (
    <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
      <div className="flex items-center gap-2 p-4 sm:p-5 border-b border-border">
        <Pill className="h-4 w-4 text-primary" />
        <h3 className="text-sm font-semibold text-foreground">
          Prescriptions & Medications
        </h3>
      </div>

      {medications.length === 0 ? (
        <div className="p-6 text-center text-xs text-muted-foreground">
          No current prescriptions or medication records available.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-border bg-muted/30 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                <th className="px-4 py-3">Medication Name</th>
                <th className="px-4 py-3">Dosage</th>
                <th className="px-4 py-3 hidden sm:table-cell">Frequency</th>
                <th className="px-4 py-3 hidden md:table-cell">Duration</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {medications.map((med) => (
                <tr key={med.id} className="hover:bg-muted/20 transition-colors">
                  <td className="px-4 py-3.5 font-medium text-foreground">
                    {med.name}
                  </td>
                  <td className="px-4 py-3.5 text-foreground">{med.dosage}</td>
                  <td className="px-4 py-3.5 text-muted-foreground hidden sm:table-cell">
                    {med.frequency}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-muted-foreground hidden md:table-cell">
                    {med.startDate} - {med.endDate}
                  </td>
                  <td className="px-4 py-3.5">
                    <PatientStatusBadge status={med.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
