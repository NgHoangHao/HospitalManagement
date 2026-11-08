"use client";

import React, { useRef, useState } from "react";
import { toast } from "sonner";
import {
  BadgeCheck,
  Calendar,
  Camera,
  CheckCircle2,
  IdCard,
  Loader2,
  Mail,
  MapPin,
  Phone,
  RotateCcw,
  Save,
  ShieldCheck,
  User,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AdminPageShell } from "@/features/admin/components/layout/AdminPageShell";
import {
  useAdminProfile,
  useUpdateAdminProfile,
} from "@/features/admin/hooks/useAdminProfile";
import {
  AdminGender,
  AdminProfile,
} from "@/features/admin/types/profile";
import { resolveAvatar } from "@/lib/avatar";
import { cn } from "@/lib/utils";

const GENDER_OPTIONS: Array<{ value: AdminGender; label: string }> = [
  { value: "MALE", label: "Male" },
  { value: "FEMALE", label: "Female" },
  { value: "OTHER", label: "Other" },
];

function toDateInput(value: string | null): string {
  return value ? value.slice(0, 10) : "";
}

function formatDate(value: string | null): string {
  if (!value) return "(Not updated)";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${day}/${month}/${date.getFullYear()}`;
}

function formatGender(value: AdminGender | null): string {
  return GENDER_OPTIONS.find((option) => option.value === value)?.label ?? "(Not updated)";
}

function getInitials(fullName: string | null): string {
  return (fullName ?? "")
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function ProfileField({
  icon: Icon,
  label,
  children,
  hint,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  children: React.ReactNode;
  hint?: string;
}) {
  return (
    <div className="space-y-1.5">
      <label className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
        <Icon className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
        {label}
      </label>
      {children}
      {hint ? <p className="text-[11px] text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

function AdminProfileContent({ profile }: { profile: AdminProfile }) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { mutate: updateProfile, isPending } = useUpdateAdminProfile();

  const [fullName, setFullName] = useState(profile.fullName ?? "");
  const [phone, setPhone] = useState(profile.phone ?? "");
  const [dateOfBirth, setDateOfBirth] = useState(toDateInput(profile.dateOfBirth));
  const [gender, setGender] = useState<AdminGender>(profile.gender ?? "OTHER");
  const [address, setAddress] = useState(profile.address ?? "");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const avatarSrc =
    avatarPreview || resolveAvatar(profile.avatar) || undefined;
  const initials = getInitials(profile.fullName);

  const resetForm = () => {
    setFullName(profile.fullName ?? "");
    setPhone(profile.phone ?? "");
    setDateOfBirth(toDateInput(profile.dateOfBirth));
    setGender(profile.gender ?? "OTHER");
    setAddress(profile.address ?? "");
    setAvatarFile(null);
    setAvatarPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleAvatarChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setAvatarFile(file);
    const reader = new FileReader();
    reader.onload = () => setAvatarPreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!fullName.trim() || !phone.trim() || !dateOfBirth || !address.trim()) {
      toast.error("Full name, phone, date of birth and address are required.");
      return;
    }

    updateProfile(
      {
        fullName,
        phone,
        dateOfBirth,
        gender,
        address,
        avatar: avatarFile,
      },
      {
        onSuccess: () => {
          setAvatarFile(null);
          setAvatarPreview(null);
          if (fileInputRef.current) fileInputRef.current.value = "";
          setSaved(true);
          setTimeout(() => setSaved(false), 2500);
        },
      }
    );
  };

  return (
    <div className="space-y-5">
      {/* Page heading */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-1 flex items-center gap-2 text-xs text-muted-foreground">
            <span>Dashboard</span>
            <span>/</span>
            <span className="font-semibold text-primary">Profile</span>
          </div>
          <h1 className="flex items-center gap-2.5 text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
            <IdCard className="h-6 w-6 text-primary" aria-hidden="true" />
            My Profile
          </h1>
          <p className="mt-1 text-xs text-muted-foreground">
            View and update the personal information on your administrator account.
          </p>
        </div>

        {saved ? (
          <div className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            Profile saved
          </div>
        ) : null}
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Identity card */}
        <div className="space-y-6 lg:col-span-4">
          <div className="rounded-2xl border border-border bg-card p-6 text-center shadow-xs">
            <div className="relative mx-auto mb-4 h-24 w-24">
              {avatarSrc ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={avatarSrc}
                  alt={profile.fullName ?? "Administrator"}
                  className="h-24 w-24 rounded-full border-4 border-card object-cover ring-2 ring-primary/20"
                />
              ) : (
                <div className="flex h-24 w-24 items-center justify-center rounded-full border-4 border-card bg-secondary text-2xl font-extrabold text-primary ring-2 ring-primary/20">
                  {initials || "AD"}
                </div>
              )}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md transition hover:opacity-90"
                aria-label="Change profile photo"
              >
                <Camera className="h-4 w-4" aria-hidden="true" />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                className="hidden"
              />
            </div>

            <h2 className="text-lg font-bold text-foreground">
              {profile.fullName || "Administrator"}
            </h2>
            <p className="mt-0.5 break-all text-xs text-muted-foreground">
              {profile.email || "(Not updated)"}
            </p>

            <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-[11px] font-semibold text-primary">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              {profile.roles?.join(", ") || "ADMIN"}
            </div>

            <div className="mt-5 space-y-2 border-t border-border/60 pt-4 text-left">
              <div className="flex items-start gap-2.5">
                <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                <div>
                  <p className="text-[11px] font-medium text-muted-foreground">User ID</p>
                  <p className="break-all font-mono text-xs font-semibold text-foreground">
                    {profile.userId}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                <div>
                  <p className="text-[11px] font-medium text-muted-foreground">Date of birth</p>
                  <p className="text-xs font-semibold text-foreground">
                    {formatDate(profile.dateOfBirth)}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <User className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                <div>
                  <p className="text-[11px] font-medium text-muted-foreground">Gender</p>
                  <p className="text-xs font-semibold text-foreground">
                    {formatGender(profile.gender)}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                <div>
                  <p className="text-[11px] font-medium text-muted-foreground">Address</p>
                  <p className="text-xs font-semibold text-foreground">
                    {profile.address || "(Not updated)"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-4 shadow-xs">
            <p className="text-xs text-muted-foreground">
              Your email address and role are managed by the system and cannot be
              changed from this page.
            </p>
          </div>
        </div>

        {/* Editable details */}
        <div className="space-y-6 lg:col-span-8">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-xs">
            <h3 className="mb-5 flex items-center gap-2 text-sm font-bold text-foreground">
              <BadgeCheck className="h-4 w-4 text-primary" aria-hidden="true" />
              Account information
            </h3>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <ProfileField icon={User} label="Full name">
                <Input
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  placeholder="Your full name"
                  required
                />
              </ProfileField>

              <ProfileField icon={Phone} label="Phone number">
                <Input
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  placeholder="e.g. 0901234567"
                  inputMode="tel"
                  required
                />
              </ProfileField>

              <ProfileField icon={Mail} label="Email" hint="Contact a system owner to change your email.">
                <Input value={profile.email ?? ""} readOnly disabled className="bg-muted/60" />
              </ProfileField>

              <ProfileField icon={Calendar} label="Date of birth">
                <Input
                  type="date"
                  value={dateOfBirth}
                  onChange={(event) => setDateOfBirth(event.target.value)}
                  required
                />
              </ProfileField>

              <ProfileField icon={User} label="Gender">
                <select
                  value={gender}
                  onChange={(event) => setGender(event.target.value as AdminGender)}
                  className={cn(
                    "flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs transition-colors",
                    "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                  )}
                >
                  {GENDER_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </ProfileField>

              <div className="sm:col-span-2">
                <ProfileField icon={MapPin} label="Address">
                  <textarea
                    value={address}
                    onChange={(event) => setAddress(event.target.value)}
                    placeholder="Your current address"
                    rows={3}
                    required
                    className={cn(
                      "flex min-h-[80px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs transition-colors",
                      "placeholder:text-muted-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                    )}
                  />
                </ProfileField>
              </div>
            </div>
          </div>

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={resetForm}
              disabled={isPending}
              className="gap-2"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Reset
            </Button>
            <Button type="submit" disabled={isPending} className="gap-2">
              {isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Save className="h-4 w-4" aria-hidden="true" />
              )}
              {isPending ? "Saving..." : "Save changes"}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}

export function AdminProfilePage() {
  const { data: profile, isLoading, isError } = useAdminProfile();

  return (
    <AdminPageShell>
      {isLoading ? (
        <div className="flex min-h-[320px] flex-col items-center justify-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" aria-hidden="true" />
          <p className="text-sm text-muted-foreground">Loading your profile...</p>
        </div>
      ) : isError || !profile ? (
        <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-6 text-sm text-destructive">
          We could not load your profile. Please refresh the page and try again.
        </div>
      ) : (
        <AdminProfileContent profile={profile} />
      )}
    </AdminPageShell>
  );
}
