'use client';

import React, { useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  User,
  ShieldCheck,
  Phone,
  Mail,
  Save,
  MapPin,
  Loader2,
  CalendarDays,
} from 'lucide-react';
import { useDoctorMe } from '@/features/doctor/hooks/useDoctorData';
import { doctorKeys } from '@/features/doctor/hooks/useDoctorData';
import { doctorApiService, DoctorMeResponse } from '@/features/doctor/services/doctorApiService';

interface FormState {
  fullName: string;
  phone: string;
  dateOfBirth: string;
  gender: string;
  address: string;
  avatar: File | null;
}

function toFormState(me: DoctorMeResponse | undefined): FormState {
  return {
    fullName: me?.fullName ?? '',
    phone: me?.phone ?? '',
    dateOfBirth: me?.dateOfBirth ? me.dateOfBirth.slice(0, 10) : '',
    gender: (me?.gender ?? 'MALE').toUpperCase(),
    address: me?.address ?? '',
    avatar: null,
  };
}

export default function DoctorProfilePage() {
  const queryClient = useQueryClient();
  const { data: me, isLoading, isError } = useDoctorMe();
  const [saving, setSaving] = useState(false);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [edits, setEdits] = useState<Partial<FormState>>({});

  const form = useMemo(
    () => ({ ...toFormState(me?.raw), ...edits, avatar: avatarFile }),
    [me?.raw, edits, avatarFile]
  );

  const setForm = (next: FormState) => {
    const { avatar, ...fields } = next;
    setEdits(fields);
    setAvatarFile(avatar);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.fullName.trim() || !form.phone.trim() || !form.dateOfBirth || !form.address.trim()) {
      toast.error('Full name, phone, date of birth and address are required.');
      return;
    }

    const body = new FormData();
    body.append('fullName', form.fullName.trim());
    body.append('phone', form.phone.trim());
    body.append('dateOfBirth', `${form.dateOfBirth}T00:00:00`);
    body.append('gender', form.gender);
    body.append('address', form.address.trim());
    if (form.avatar) body.append('avatar', form.avatar);

    setSaving(true);
    try {
      await doctorApiService.updateProfile(body);
      await queryClient.invalidateQueries({ queryKey: doctorKeys.me });
      toast.success('Profile updated successfully.');
      setAvatarFile(null);
      setEdits({});
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not update your profile');
    } finally {
      setSaving(false);
    }
  };

  const profile = me?.profile;

  return (
    <div className="space-y-6 animate-in fade-in duration-300 max-w-4xl pb-12">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground flex items-center gap-2.5">
          <User className="w-7 h-7 text-primary" />
          Doctor Profile
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Manage your personal contact details and profile photo.
        </p>
      </div>

      {isError && (
        <div className="p-4 rounded-2xl bg-destructive/10 border border-destructive/30 text-destructive text-xs font-medium">
          Could not load your profile from the server.
        </div>
      )}

      {/* Main Profile Form */}
      <form onSubmit={handleSave} className="rounded-2xl sm:rounded-3xl bg-card border border-border p-4 sm:p-8 shadow-sm space-y-5 sm:space-y-6">
        {/* Avatar & License Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6 pb-5 sm:pb-6 border-b border-border">
          {profile?.avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={profile.avatarUrl}
              alt={profile.name}
              className="w-20 h-20 rounded-3xl object-cover ring-4 ring-primary/20 shadow-md"
            />
          ) : (
            <div className="w-20 h-20 rounded-3xl bg-primary/10 text-primary flex items-center justify-center font-bold text-2xl ring-4 ring-primary/20">
              {(profile?.name ?? 'D').charAt(0).toUpperCase()}
            </div>
          )}

          <div className="space-y-1 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-bold text-foreground">
                {isLoading ? 'Loading...' : profile?.name || 'Doctor'}
              </h2>
              {profile?.specialty && (
                <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-primary/10 text-primary border border-primary/20">
                  {profile.specialty}
                </span>
              )}
            </div>
            <p className="text-xs text-muted-foreground">{profile?.email}</p>
            <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-primary" />
                License:{' '}
                <span className="font-mono font-semibold text-foreground">
                  {profile?.licenseNumber || '—'}
                </span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                Experience: <span className="font-semibold text-foreground">{profile?.experienceYears ?? 0} yrs</span>
              </span>
            </div>

            <label className="inline-flex items-center gap-2 mt-2 text-[11px] font-semibold text-primary cursor-pointer hover:underline">
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => setForm({ ...form, avatar: e.target.files?.[0] ?? null })}
              />
              {form.avatar ? `Selected: ${form.avatar.name}` : 'Change profile photo'}
            </label>
          </div>
        </div>

        {/* Input Fields Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-muted-foreground">Full Name</label>
            <div className="relative mt-1.5">
              <User className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className="w-full pl-9 pr-3.5 py-2.5 text-xs rounded-xl bg-background border border-border text-foreground"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-muted-foreground">Phone</label>
            <div className="relative mt-1.5">
              <Phone className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full pl-9 pr-3.5 py-2.5 text-xs rounded-xl bg-background border border-border text-foreground"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-muted-foreground">Email (read-only)</label>
            <div className="relative mt-1.5">
              <Mail className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                value={profile?.email ?? ''}
                readOnly
                disabled
                className="w-full pl-9 pr-3.5 py-2.5 text-xs rounded-xl bg-muted/50 border border-border text-muted-foreground"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-muted-foreground">Date of Birth</label>
            <div className="relative mt-1.5">
              <CalendarDays className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="date"
                value={form.dateOfBirth}
                onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })}
                className="w-full pl-9 pr-3.5 py-2.5 text-xs rounded-xl bg-background border border-border text-foreground"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-muted-foreground">Gender</label>
            <select
              value={form.gender}
              onChange={(e) => setForm({ ...form, gender: e.target.value })}
              className="w-full mt-1.5 px-3.5 py-2.5 text-xs rounded-xl bg-background border border-border text-foreground"
            >
              <option value="MALE">Male</option>
              <option value="FEMALE">Female</option>
              <option value="OTHER">Other</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-muted-foreground">Address</label>
            <div className="relative mt-1.5">
              <MapPin className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="w-full pl-9 pr-3.5 py-2.5 text-xs rounded-xl bg-background border border-border text-foreground"
              />
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div className="pt-4 border-t border-border flex justify-end">
          <button
            type="submit"
            disabled={saving || isLoading}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold text-xs shadow-md shadow-primary/20 hover:bg-primary/90 transition-all active:scale-95 disabled:opacity-50"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>{saving ? 'Saving...' : 'Save Profile Changes'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
