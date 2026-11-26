"use client";

import React from "react";
import {
  ShieldCheck,
  Heart,
  Activity,
  Scale,
  Thermometer,
} from "lucide-react";
import { PatientMeResponse } from "../../types";

interface ProfileClinicalMetricsSectionProps {
  profile: PatientMeResponse;
}

export function ProfileClinicalMetricsSection({
  profile,
}: ProfileClinicalMetricsSectionProps) {
  return (
    <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4 shadow-xs">
      <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2 pb-2 border-b border-slate-100">
        <ShieldCheck className="w-4 h-4 text-teal-600" />
        <span>1. Citizen Identification & Clinical Metrics</span>
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
        <div className="space-y-1.5">
          <label className="font-bold text-slate-700">
            Citizen ID Card Number (CCCD):
          </label>
          <input
            type="text"
            readOnly
            value={profile.citizenId || "—"}
            className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50 font-mono font-bold text-slate-800 focus:outline-hidden"
          />
        </div>

        <div className="space-y-1.5">
          <label className="font-bold text-slate-700 flex items-center gap-1.5">
            <Heart className="w-3.5 h-3.5 text-rose-500" />
            <span>Blood Type:</span>
          </label>
          <input
            type="text"
            readOnly
            value={profile.bloodType || "—"}
            className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50 font-bold text-teal-800 focus:outline-hidden"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs pt-2">
        <div className="space-y-1.5">
          <label className="font-bold text-slate-700 flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-teal-600" />
            <span>Blood Sugar:</span>
          </label>
          <input
            type="text"
            readOnly
            value={profile.bloodSugar != null ? `${profile.bloodSugar}` : "—"}
            className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50 font-bold text-slate-800 focus:outline-hidden"
          />
        </div>

        <div className="space-y-1.5">
          <label className="font-bold text-slate-700 flex items-center gap-1.5">
            <Scale className="w-3.5 h-3.5 text-teal-600" />
            <span>Weight (kg):</span>
          </label>
          <input
            type="text"
            readOnly
            value={profile.weight != null ? `${profile.weight} kg` : "—"}
            className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50 font-bold text-slate-800 focus:outline-hidden"
          />
        </div>

        <div className="space-y-1.5">
          <label className="font-bold text-slate-700 flex items-center gap-1.5">
            <Thermometer className="w-3.5 h-3.5 text-amber-500" />
            <span>Temperature (°C):</span>
          </label>
          <input
            type="text"
            readOnly
            value={
              profile.temperature != null ? `${profile.temperature} °C` : "—"
            }
            className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50 font-bold text-slate-800 focus:outline-hidden"
          />
        </div>
      </div>
    </div>
  );
}

