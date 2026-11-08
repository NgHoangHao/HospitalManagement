"use client";

import React, { useState, useEffect } from "react";
import { toast } from "sonner";
import { profileService } from "../services/profile.service";
import { PatientMeResponse } from "../types";
import { resolveImageUrl } from "../data/booking";

export function usePatientProfile() {
  const [profile, setProfile] = useState<PatientMeResponse | null>(null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    profileService
      .getMe()
      .then((data) => {
        setProfile(data);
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

      const updated = await profileService.updateProfile(formData);
      setProfile(updated);
      setAvatarFile(null);
      setSaveSuccess(true);
      toast.success("Profile updated successfully!");
      window.dispatchEvent(
        new CustomEvent("patient-profile-updated", { detail: updated })
      );
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch {
      toast.error("Failed to update profile.");
    } finally {
      setIsSaving(false);
    }
  };

  const displayAvatar = avatarPreview || resolveImageUrl(profile?.avatar);

  return {
    profile,
    setProfile,
    avatarFile,
    avatarPreview,
    loading,
    isSaving,
    saveSuccess,
    dobDate,
    displayAvatar,
    handleAvatarChange,
    handleSave,
  };
}

