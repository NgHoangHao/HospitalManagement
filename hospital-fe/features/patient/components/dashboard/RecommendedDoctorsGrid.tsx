"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Star } from "lucide-react";
import { Doctor } from "../../types";

interface RecommendedDoctorsGridProps {
  doctors: Doctor[];
}

export function RecommendedDoctorsGrid({
  doctors,
}: RecommendedDoctorsGridProps) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-xs space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-foreground">
          Medical Specialists Team
        </h2>
        <Link
          href="/patient/appointments/booking"
          className="text-xs text-primary font-semibold hover:underline flex items-center gap-1"
        >
          <span>View all available slots</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {doctors.map((doc) => (
          <div
            key={doc.id}
            className="rounded-xl border border-border bg-card p-3.5 hover:border-primary/50 transition-all flex items-start gap-3 justify-between"
          >
            <img
              src={doc.avatar}
              alt={doc.name}
              className="w-12 h-12 rounded-xl object-cover border border-border flex-shrink-0"
            />
            <div className="space-y-0.5 flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-primary bg-secondary px-1.5 py-0.2 rounded">
                  {doc.departmentName}
                </span>
                <div className="flex items-center gap-1 text-[11px] font-bold text-amber-500">
                  <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                  <span>{doc.rating}</span>
                </div>
              </div>
              <h4 className="font-bold text-foreground text-xs truncate">
                {doc.title} {doc.name}
              </h4>
              <p className="text-[11px] text-muted-foreground">
                {doc.roomNumber} • Fee:{" "}
                {doc.consultationFee.toLocaleString("en-US")} VND
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

