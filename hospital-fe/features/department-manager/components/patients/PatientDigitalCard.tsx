"use client";

import React from "react";
import { ShieldCheck, Award } from "lucide-react";
import { PatientDetail } from "@/features/department-manager/types/patient";

interface PatientDigitalCardProps {
  memberCard: PatientDetail["memberCard"];
  patientName: string;
}

export function PatientDigitalCard({ memberCard, patientName }: PatientDigitalCardProps) {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary via-teal-600 to-teal-800 p-5 text-white shadow-md flex flex-col justify-between h-[190px]">
      {/* Background Decorative Pattern */}
      <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/10 blur-xl pointer-events-none" />
      <div className="absolute -left-8 -bottom-8 h-32 w-32 rounded-full bg-black/10 blur-xl pointer-events-none" />

      {/* Top Header */}
      <div className="flex items-center justify-between z-10">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/20 backdrop-blur-xs font-bold text-xs">
            M
          </div>
          <span className="font-bold tracking-wider text-xs uppercase text-white/90">
            MEDLINK HEALTH
          </span>
        </div>
        <div className="flex items-center gap-1.5 rounded-full bg-amber-400/20 px-2.5 py-0.5 text-xs font-semibold text-amber-300 border border-amber-400/30">
          <Award className="h-3.5 w-3.5" />
          <span>{memberCard.tier} Member</span>
        </div>
      </div>

      {/* Center Card Number */}
      <div className="my-auto z-10">
        <p className="font-mono text-lg font-semibold tracking-widest text-white/95 drop-shadow-xs">
          {memberCard.cardNumber}
        </p>
      </div>

      {/* Bottom Info */}
      <div className="flex items-end justify-between z-10 pt-2 border-t border-white/15 text-xs">
        <div>
          <p className="text-[10px] text-white/70 uppercase tracking-wider">Card Holder</p>
          <p className="font-semibold text-white truncate max-w-[150px]">{patientName}</p>
        </div>
        <div className="text-right">
          <p className="text-[10px] text-white/70 uppercase tracking-wider">Expires</p>
          <p className="font-semibold text-white font-mono">{memberCard.expiryDate}</p>
        </div>
      </div>
    </div>
  );
}
