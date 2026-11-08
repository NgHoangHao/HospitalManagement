"use client";

import React from "react";
import { Save, CheckCircle2 } from "lucide-react";
import { usePatientProfile } from "@/features/patient/hooks/usePatientProfile";
import { ProfileHeaderBanner } from "@/features/patient/components/profile/ProfileHeaderBanner";
import { ProfileClinicalMetricsSection } from "@/features/patient/components/profile/ProfileClinicalMetricsSection";
import { ProfilePersonalInfoSection } from "@/features/patient/components/profile/ProfilePersonalInfoSection";

export default function PatientProfilePage() {
  const {
    profile,
    setProfile,
    loading,
    isSaving,
    saveSuccess,
    dobDate,
    displayAvatar,
    handleAvatarChange,
    handleSave,
  } = usePatientProfile();

  if (loading) {
    return (
      <div className="py-20 text-center space-y-3">
        <div className="w-10 h-10 border-4 border-teal-600 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-sm text-slate-500">
          Loading patient profile details...
        </p>
      </div>
    );
  }

  if (!profile) return null;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Personal & Medical Profile
          </h1>
          <p className="text-xs text-slate-500">
            Manage your personal information and vital clinical metrics
          </p>
        </div>

        {saveSuccess && (
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold animate-in fade-in">
            <CheckCircle2 className="w-4 h-4" />
            <span>Profile updated successfully!</span>
          </div>
        )}
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <ProfileHeaderBanner
          profile={profile}
          dobDate={dobDate}
          displayAvatar={displayAvatar}
          onAvatarChange={handleAvatarChange}
        />

        <ProfileClinicalMetricsSection profile={profile} />

        <ProfilePersonalInfoSection
          profile={profile}
          dobDate={dobDate}
          onChangeProfile={setProfile}
        />

        {/* Submit Button */}
        <div className="flex items-center justify-end gap-4">
          {saveSuccess && (
            <div className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold animate-in fade-in">
              <CheckCircle2 className="w-4 h-4" />
              <span>Profile updated successfully!</span>
            </div>
          )}
          <button
            type="submit"
            disabled={isSaving}
            className="px-8 py-3.5 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-sm shadow-md shadow-teal-600/20 flex items-center gap-2 transition-all active:scale-95 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>
              {isSaving ? "Saving changes..." : "Save Profile Changes"}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}
