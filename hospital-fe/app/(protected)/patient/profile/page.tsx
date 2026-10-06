"use client";

import React, { useState, useEffect } from "react";
import {
  User,
  ShieldCheck,
  CreditCard,
  Phone,
  Mail,
  MapPin,
  Calendar,
  AlertTriangle,
  Heart,
  Save,
  CheckCircle2,
  Plus,
  X,
} from "lucide-react";
import { patientService } from "@/features/patient/services/patientService";
import { PatientProfile } from "@/features/patient/types";

export default function PatientProfilePage() {
  const [profile, setProfile] = useState<PatientProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [newAllergy, setNewAllergy] = useState("");

  useEffect(() => {
    patientService.getProfile().then((data) => {
      setProfile(data);
      setLoading(false);
    });
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;

    setIsSaving(true);
    await patientService.updateProfile(profile);
    setIsSaving(false);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleAddAllergy = () => {
    if (!newAllergy.trim() || !profile) return;
    setProfile({
      ...profile,
      allergies: [...profile.allergies, newAllergy.trim()],
    });
    setNewAllergy("");
  };

  const handleRemoveAllergy = (index: number) => {
    if (!profile) return;
    setProfile({
      ...profile,
      allergies: profile.allergies.filter((_, i) => i !== index),
    });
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

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Personal & Medical Profile</h1>
          <p className="text-xs text-slate-500">
            Manage your citizen identification (National ID), health insurance credentials, and drug allergy history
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
          <img
            src={profile.avatar}
            alt={profile.fullName}
            className="w-24 h-24 rounded-3xl object-cover border-4 border-teal-100 shadow-md flex-shrink-0"
          />
          <div className="space-y-1 text-center sm:text-left flex-1">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <h2 className="text-xl font-bold text-slate-900">{profile.fullName}</h2>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-700 border border-teal-200">
                ID: {profile.id}
              </span>
            </div>
            <p className="text-xs text-slate-500">Primary Patient • Date of Birth: {profile.dateOfBirth}</p>
            <div className="pt-2 flex flex-wrap items-center justify-center sm:justify-start gap-4 text-xs text-slate-600">
              <span className="flex items-center gap-1">
                <Phone className="w-3.5 h-3.5 text-teal-600" />
                {profile.phone}
              </span>
              <span className="flex items-center gap-1">
                <Mail className="w-3.5 h-3.5 text-teal-600" />
                {profile.email}
              </span>
            </div>
          </div>
        </div>

        {/* 1. Citizen Identity & Health Insurance Section */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4 shadow-xs">
          <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2 pb-2 border-b border-slate-100">
            <ShieldCheck className="w-4 h-4 text-teal-600" />
            <span>1. Citizen Identification & Health Insurance</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="space-y-1.5">
              <label className="font-bold text-slate-700">National / Citizen ID Card Number:</label>
              <input
                type="text"
                value={profile.identityCardNumber}
                onChange={(e) => setProfile({ ...profile, identityCardNumber: e.target.value })}
                className="w-full p-3 rounded-xl border border-slate-200 font-mono font-bold text-slate-800 focus:ring-2 focus:ring-teal-500 focus:outline-hidden"
              />
              <span className="text-[11px] text-slate-400">Used for automated check-in and hospital admission verification</span>
            </div>

            <div className="space-y-1.5">
              <label className="font-bold text-slate-700">Health Insurance Card Number (BHYT):</label>
              <input
                type="text"
                value={profile.healthInsuranceNumber}
                onChange={(e) => setProfile({ ...profile, healthInsuranceNumber: e.target.value })}
                className="w-full p-3 rounded-xl border border-slate-200 font-mono font-bold text-slate-800 focus:ring-2 focus:ring-teal-500 focus:outline-hidden"
              />
              <span className="text-[11px] text-slate-400">Used for statutory medical fee reduction and coverage</span>
            </div>
          </div>
        </div>

        {/* 2. Personal Information */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4 shadow-xs">
          <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2 pb-2 border-b border-slate-100">
            <User className="w-4 h-4 text-teal-600" />
            <span>2. Personal Information & Residence</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="space-y-1.5">
              <label className="font-bold text-slate-700">Full Name:</label>
              <input
                type="text"
                value={profile.fullName}
                onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
                className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-teal-500 focus:outline-hidden"
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-bold text-slate-700">Date of Birth:</label>
              <input
                type="date"
                value={profile.dateOfBirth}
                onChange={(e) => setProfile({ ...profile, dateOfBirth: e.target.value })}
                className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-teal-500 focus:outline-hidden"
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-bold text-slate-700">Gender:</label>
              <select
                value={profile.gender}
                onChange={(e) => setProfile({ ...profile, gender: e.target.value as any })}
                className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-teal-500 focus:outline-hidden bg-white"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="sm:col-span-3 space-y-1.5">
              <label className="font-bold text-slate-700">Permanent Address:</label>
              <input
                type="text"
                value={profile.address}
                onChange={(e) => setProfile({ ...profile, address: e.target.value })}
                className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-teal-500 focus:outline-hidden"
              />
            </div>
          </div>
        </div>

        {/* 3. Clinical & Allergies Section */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4 shadow-xs">
          <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2 pb-2 border-b border-slate-100">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            <span>3. Drug Allergies & Clinical Profile</span>
          </h3>

          <div className="space-y-3 text-xs">
            <div className="flex items-center gap-4">
              <span className="font-bold text-slate-700">Blood Group:</span>
              <span className="px-3 py-1 bg-teal-100 text-teal-800 rounded-full font-bold">
                {profile.bloodGroup}
              </span>
            </div>

            {/* Allergies list */}
            <div className="space-y-2">
              <label className="font-bold text-slate-700 block">
                Known Drug & Food Allergies (Critical for prescription safety):
              </label>

              <div className="flex flex-wrap items-center gap-2">
                {profile.allergies.map((allergy, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200 font-medium"
                  >
                    <span>{allergy}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveAllergy(idx)}
                      className="hover:text-rose-900"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="text"
                  value={newAllergy}
                  onChange={(e) => setNewAllergy(e.target.value)}
                  placeholder="Add allergy (e.g., Penicillin, Aspirin...)"
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs w-64 focus:ring-2 focus:ring-teal-500 focus:outline-hidden"
                />
                <button
                  type="button"
                  onClick={handleAddAllergy}
                  className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add</span>
                </button>
              </div>
            </div>

            {/* Emergency Contact */}
            <div className="pt-3 border-t border-slate-100">
              <span className="font-bold text-slate-700 block mb-2">Emergency Contact Person:</span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  value={profile.emergencyContact.name}
                  onChange={(e) =>
                    setProfile({
                      ...profile,
                      emergencyContact: { ...profile.emergencyContact, name: e.target.value },
                    })
                  }
                  placeholder="Contact Full Name"
                  className="p-2.5 rounded-xl border border-slate-200 text-xs"
                />
                <input
                  type="text"
                  value={profile.emergencyContact.relationship}
                  onChange={(e) =>
                    setProfile({
                      ...profile,
                      emergencyContact: { ...profile.emergencyContact, relationship: e.target.value },
                    })
                  }
                  placeholder="Relationship (Spouse, Parent, Sibling...)"
                  className="p-2.5 rounded-xl border border-slate-200 text-xs"
                />
                <input
                  type="text"
                  value={profile.emergencyContact.phone}
                  onChange={(e) =>
                    setProfile({
                      ...profile,
                      emergencyContact: { ...profile.emergencyContact, phone: e.target.value },
                    })
                  }
                  placeholder="Emergency Phone Number"
                  className="p-2.5 rounded-xl border border-slate-200 text-xs"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isSaving}
            className="px-8 py-3.5 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-sm shadow-md shadow-teal-600/20 flex items-center gap-2 transition-all active:scale-95 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? "Saving changes..." : "Save Profile Changes"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
