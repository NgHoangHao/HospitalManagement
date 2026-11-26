"use client";

import React from "react";
import { User, Phone, Mail, Camera } from "lucide-react";
import { PatientMeResponse } from "../../types";

interface ProfileHeaderBannerProps {
  profile: PatientMeResponse;
  dobDate: string;
  displayAvatar: string | null;
  onAvatarChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export function ProfileHeaderBanner({
  profile,
  dobDate,
  displayAvatar,
  onAvatarChange,
}: ProfileHeaderBannerProps) {
  return (
    <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs flex flex-col sm:flex-row items-center gap-6">
      <label className="relative cursor-pointer group shrink-0">
        {displayAvatar ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={displayAvatar}
            alt={profile.fullName || "Avatar"}
            className="w-24 h-24 rounded-3xl object-cover border-4 border-teal-100 shadow-md"
          />
        ) : (
          <div className="w-24 h-24 rounded-3xl bg-teal-50 border-4 border-teal-100 shadow-md flex items-center justify-center">
            <User className="w-10 h-10 text-teal-600" />
          </div>
        )}
        <span className="absolute bottom-1 right-1 w-7 h-7 rounded-full bg-teal-600 text-white flex items-center justify-center shadow">
          <Camera className="w-3.5 h-3.5" />
        </span>
        <input
          type="file"
          accept="image/*"
          onChange={onAvatarChange}
          className="hidden"
        />
      </label>

      <div className="space-y-1 text-center sm:text-left flex-1">
        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
          <h2 className="text-xl font-bold text-slate-900">
            {profile.fullName || "—"}
          </h2>
          <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-700 border border-teal-200">
            ID: {profile.userId}
          </span>
        </div>
        <p className="text-xs text-slate-500">
          Primary Patient • Date of Birth: {dobDate || "—"}
        </p>
        <div className="pt-2 flex flex-wrap items-center justify-center sm:justify-start gap-4 text-xs text-slate-600">
          <span className="flex items-center gap-1">
            <Phone className="w-3.5 h-3.5 text-teal-600" />
            {profile.phone || "—"}
          </span>
          <span className="flex items-center gap-1">
            <Mail className="w-3.5 h-3.5 text-teal-600" />
            {profile.email || "—"}
          </span>
        </div>
      </div>
    </div>
  );
}

