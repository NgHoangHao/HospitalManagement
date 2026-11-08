"use client";

import React from "react";
import { User } from "lucide-react";
import { PatientMeResponse } from "../../types";

interface ProfilePersonalInfoSectionProps {
  profile: PatientMeResponse;
  dobDate: string;
  onChangeProfile: (updated: PatientMeResponse) => void;
}

export function ProfilePersonalInfoSection({
  profile,
  dobDate,
  onChangeProfile,
}: ProfilePersonalInfoSectionProps) {
  return (
    <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4 shadow-xs">
      <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2 pb-2 border-b border-slate-100">
        <User className="w-4 h-4 text-teal-600" />
        <span>2. Personal Information & Residence</span>
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
        <div className="space-y-1.5">
          <label className="font-bold text-slate-700">Full Name:</label>
          <input
            type="text"
            value={profile.fullName || ""}
            onChange={(e) =>
              onChangeProfile({ ...profile, fullName: e.target.value })
            }
            className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-teal-500 focus:outline-hidden"
          />
        </div>

        <div className="space-y-1.5">
          <label className="font-bold text-slate-700">Phone Number:</label>
          <input
            type="text"
            value={profile.phone || ""}
            onChange={(e) =>
              onChangeProfile({ ...profile, phone: e.target.value })
            }
            className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-teal-500 focus:outline-hidden"
          />
        </div>

        <div className="space-y-1.5">
          <label className="font-bold text-slate-700">Date of Birth:</label>
          <input
            type="date"
            value={dobDate}
            onChange={(e) =>
              onChangeProfile({ ...profile, dateOfBirth: e.target.value })
            }
            className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-teal-500 focus:outline-hidden"
          />
        </div>

        <div className="space-y-1.5">
          <label className="font-bold text-slate-700">Gender:</label>
          <select
            value={profile.gender || "OTHER"}
            onChange={(e) =>
              onChangeProfile({
                ...profile,
                gender: e.target.value as PatientMeResponse["gender"],
              })
            }
            className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-teal-500 focus:outline-hidden bg-white"
          >
            <option value="MALE">Male</option>
            <option value="FEMALE">Female</option>
            <option value="OTHER">Other</option>
          </select>
        </div>

        <div className="sm:col-span-2 space-y-1.5">
          <label className="font-bold text-slate-700">Permanent Address:</label>
          <input
            type="text"
            value={profile.address || ""}
            onChange={(e) =>
              onChangeProfile({ ...profile, address: e.target.value })
            }
            className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-teal-500 focus:outline-hidden"
          />
        </div>
      </div>
    </div>
  );
}

