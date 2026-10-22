"use client";

import React from "react";
import { Activity, AlertCircle } from "lucide-react";
import { PatientDetail } from "@/features/department-manager/types/patient";

interface MedicalInfoSectionProps {
  conditions: PatientDetail["conditions"];
  allergies: PatientDetail["allergies"];
}

export function MedicalInfoSection({ conditions, allergies }: MedicalInfoSectionProps) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-sm space-y-5">
      {/* Conditions */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <Activity className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-semibold text-foreground">Medical Conditions</h3>
        </div>

        <div className="space-y-2.5">
          {conditions.map((item) => (
            <div
              key={item.name}
              className="flex items-start justify-between gap-3 p-3 rounded-xl bg-muted/40 border border-border/60"
            >
              <div>
                <p className="text-sm font-semibold text-foreground">{item.name}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{item.note}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Allergies */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <AlertCircle className="h-4 w-4 text-amber-500" />
          <h3 className="text-sm font-semibold text-foreground">Known Allergies</h3>
        </div>

        <div className="flex flex-wrap gap-2">
          {allergies.map((allergy) => (
            <span
              key={allergy}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800 border border-amber-200/60 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-900/50"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
              {allergy}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
