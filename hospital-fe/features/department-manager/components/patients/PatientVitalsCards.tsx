"use client";

import React from "react";
import { Droplet, Scale, Thermometer } from "lucide-react";
import { PatientDetail } from "@/features/department-manager/types/patient";

interface PatientVitalsCardsProps {
  vitals: PatientDetail["vitals"];
}

export function PatientVitalsCards({ vitals }: PatientVitalsCardsProps) {
  const vitalsList = [
    {
      title: "Blood Sugar",
      value: vitals.bloodSugar,
      icon: Droplet,
      color: "text-rose-500",
      bgColor: "bg-rose-50 dark:bg-rose-950/30",
    },
    {
      title: "Body Weight",
      value: vitals.bodyWeight,
      icon: Scale,
      color: "text-blue-500",
      bgColor: "bg-blue-50 dark:bg-blue-950/30",
    },
    {
      title: "Temperature",
      value: vitals.temperature,
      icon: Thermometer,
      color: "text-amber-500",
      bgColor: "bg-amber-50 dark:bg-amber-950/30",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {vitalsList.map((item) => (
        <div
          key={item.title}
          className="flex items-center gap-4 rounded-2xl border border-border bg-card p-4 sm:p-5 shadow-sm"
        >
          <div
            className={`flex h-12 w-12 items-center justify-center rounded-xl ${item.bgColor} ${item.color} flex-shrink-0`}
          >
            <item.icon className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-medium text-muted-foreground">{item.title}</p>
            <p className="text-xl font-bold text-foreground tracking-tight mt-0.5">
              {item.value}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
