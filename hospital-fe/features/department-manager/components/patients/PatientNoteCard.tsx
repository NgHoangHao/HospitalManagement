"use client";

import React from "react";
import { FileEdit } from "lucide-react";
import { PatientDetail } from "@/features/department-manager/types/patient";

interface PatientNoteCardProps {
  doctorNote: PatientDetail["doctorNote"];
}

export function PatientNoteCard({ doctorNote }: PatientNoteCardProps) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-sm space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FileEdit className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-semibold text-foreground">Patient Note</h3>
        </div>
        <span className="text-xs text-muted-foreground">{doctorNote.date}</span>
      </div>

      <div className="rounded-xl bg-muted/40 p-4 border border-border/60">
        <p className="text-xs font-semibold text-foreground mb-1">
          {doctorNote.doctorName}
        </p>
        <p className="text-xs text-foreground/80 leading-relaxed">
          {doctorNote.content}
        </p>
      </div>
    </div>
  );
}
