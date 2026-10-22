"use client";

import React from "react";
import { Phone, Mail, MapPin, HeartHandshake, ShieldCheck } from "lucide-react";
import { PatientDetail } from "@/features/department-manager/types/patient";
import { PatientStatusBadge } from "./PatientStatusBadge";

interface PatientProfileHeaderProps {
  patient: PatientDetail;
}

export function PatientProfileHeader({ patient }: PatientProfileHeaderProps) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm">
      <div className="flex flex-col lg:flex-row items-start gap-6">
        {/* Patient Avatar */}
        <div className="flex-shrink-0">
          <div className="flex h-20 w-20 sm:h-24 sm:w-24 items-center justify-center rounded-2xl bg-secondary text-secondary-foreground font-bold text-2xl sm:text-3xl ring-1 ring-border shadow-sm">
            {patient.name
              .split(" ")
              .map((n) => n[0])
              .join("")
              .slice(0, 2)}
          </div>
        </div>

        {/* Patient Core Info */}
        <div className="flex-1 space-y-4 w-full">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-xl sm:text-2xl font-bold text-foreground tracking-tight">
                  {patient.name}
                </h1>
                <span className="inline-flex items-center rounded-lg bg-teal-50 px-2.5 py-1 text-xs font-mono font-semibold text-teal-700 dark:bg-teal-950/50 dark:text-teal-300">
                  #{patient.id}
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {patient.gender} â€¢ {patient.age} yrs â€¢ DOB: {patient.dob}
              </p>
            </div>

            <PatientStatusBadge status={patient.status} className="text-xs px-3 py-1" />
          </div>

          {/* Contact Details Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-1 border-t border-border/60 text-xs">
            <div className="flex items-center gap-2 text-foreground/80">
              <Phone className="h-3.5 w-3.5 text-primary flex-shrink-0" />
              <span className="truncate">{patient.phone}</span>
            </div>

            <div className="flex items-center gap-2 text-foreground/80">
              <Mail className="h-3.5 w-3.5 text-primary flex-shrink-0" />
              <span className="truncate">{patient.email}</span>
            </div>

            <div className="flex items-center gap-2 text-foreground/80 sm:col-span-2 lg:col-span-1">
              <MapPin className="h-3.5 w-3.5 text-primary flex-shrink-0" />
              <span className="truncate">{patient.address}</span>
            </div>

            <div className="flex items-center gap-2 text-foreground/80">
              <HeartHandshake className="h-3.5 w-3.5 text-rose-500 flex-shrink-0" />
              <span className="truncate">{patient.emergencyContact}</span>
            </div>

            <div className="flex items-center gap-2 text-foreground/80">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 flex-shrink-0" />
              <span className="truncate">{patient.insurance}</span>
            </div>
          </div>

          {/* Quick Metadata Tokens */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <div className="rounded-xl bg-muted/60 px-3 py-1.5 text-xs">
              <span className="text-muted-foreground">Blood Type: </span>
              <span className="font-semibold text-foreground">{patient.bloodType}</span>
            </div>
            <div className="rounded-xl bg-muted/60 px-3 py-1.5 text-xs">
              <span className="text-muted-foreground">Occupation: </span>
              <span className="font-semibold text-foreground">{patient.occupation}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
