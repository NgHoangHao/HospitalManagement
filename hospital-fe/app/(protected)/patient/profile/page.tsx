"use client";

import React, { useState, useEffect } from "react";
import {
  User,
  ShieldCheck,
  Phone,
  Mail,
  Heart,
  Save,
  CheckCircle2,
  Camera,
  Activity,
  Scale,
  Thermometer,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/axios";
import { ApiResponse } from "@/components/types/ApiResponse";
import { resolveImageUrl } from "@/features/patient/booking/utils";

interface PatientMeResponse {
  userId: string;
  fullName: string | null;
  email: string | null;
  phone: string | null;
  dateOfBirth: string | null;
  gender: "MALE" | "FEMALE" | "OTHER" | null;
  address: string | null;
  avatar: string | null;
  bloodType: string | null;
  citizenId: string | null;
  bloodSugar: number | null;
  weight: number | null;
  temperature: number | null;
  roles?: string[];
}

export default function PatientProfilePage() {
  const [profile, setProfile] = useState<PatientMeResponse | null>(null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    api
      .get<ApiResponse<PatientMeResponse>>("/user/getme")
      .then((res) => {
        setProfile(res.data.data);
      })
      .catch(() => {
        toast.error("Failed to load patient profile.");
      })
      .finally(() => setLoading(false));
  }, []);

  const dobDate = profile?.dateOfBirth ? profile.dateOfBirth.slice(0, 10) : "";

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;

    setIsSaving(true);
    try {
      const formData = new FormData();
      formData.append("fullName", profile.fullName || "");
      formData.append("phone", profile.phone || "");
      if (dobDate) {
        formData.append("dateOfBirth", `${dobDate}T00:00:00`);
      }
      formData.append("gender", profile.gender || "OTHER");
      formData.append("address", profile.address || "");
      if (avatarFile) {
        formData.append("avatar", avatarFile);
      }

      const res = await api.put<ApiResponse<PatientMeResponse>>(
        "/user/profile",
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );
      setProfile(res.data.data);
      setAvatarFile(null);
      setSaveSuccess(true);
      toast.success("Profile updated successfully!");
      window.dispatchEvent(
        new CustomEvent("patient-profile-updated", { detail: res.data.data })
      );
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch {
      toast.error("Failed to update profile.");
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center space-y-3">
        <div className="w-10 h-10 border-4 border-teal-600 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-sm text-slate-500">Loading patient profile details...</p>
      </div>
    );
  }

  if (!profile) return null;

  const displayAvatar = avatarPreview || resolveImageUrl(profile.avatar);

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
        {/* Profile Card Top Banner */}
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
              onChange={handleAvatarChange}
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

        {/* 1. Citizen Identity & Clinical Vitals */}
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
                value={
                  profile.bloodSugar != null ? `${profile.bloodSugar}` : "—"
                }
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

        {/* 2. Personal Information */}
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
                  setProfile({ ...profile, fullName: e.target.value })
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
                  setProfile({ ...profile, phone: e.target.value })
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
                  setProfile({ ...profile, dateOfBirth: e.target.value })
                }
                className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-teal-500 focus:outline-hidden"
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-bold text-slate-700">Gender:</label>
              <select
                value={profile.gender || "OTHER"}
                onChange={(e) =>
                  setProfile({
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
              <label className="font-bold text-slate-700">
                Permanent Address:
              </label>
              <input
                type="text"
                value={profile.address || ""}
                onChange={(e) =>
                  setProfile({ ...profile, address: e.target.value })
                }
                className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-teal-500 focus:outline-hidden"
              />
            </div>
          </div>
        </div>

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
