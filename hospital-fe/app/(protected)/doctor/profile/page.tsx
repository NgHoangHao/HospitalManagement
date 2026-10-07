'use client';

import React, { useState, useEffect } from 'react';
import {
  User,
  ShieldCheck,
  Stethoscope,
  Building,
  Phone,
  Mail,
  Clock,
  DollarSign,
  Save,
  CheckCircle2,
  MapPin,
  Sparkles,
} from 'lucide-react';
import { doctorService } from '@/features/doctor/services/doctorService';
import { DoctorProfile } from '@/features/doctor/types';

export default function DoctorProfilePage() {
  const [profile, setProfile] = useState<DoctorProfile>(doctorService.getProfile());
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    setProfile(doctorService.getProfile());
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const updated = doctorService.updateProfile(profile);
    setProfile(updated);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 4000);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300 max-w-4xl pb-12">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground flex items-center gap-2.5">
          <User className="w-7 h-7 text-primary" />
          Doctor Clinical Profile & Settings
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Manage your credentials, clinic room assignment, working shift hours, and consultation fee.
        </p>
      </div>

      {savedSuccess && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-medium flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          <span>Profile and clinic settings updated successfully.</span>
        </div>
      )}

      {/* Main Profile Form */}
      <form onSubmit={handleSave} className="rounded-3xl bg-card border border-border p-6 sm:p-8 shadow-sm space-y-6">
        {/* Avatar & License Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-6 pb-6 border-b border-border">
          <img
            src={profile.avatarUrl}
            alt={profile.name}
            className="w-20 h-20 rounded-3xl object-cover ring-4 ring-primary/20 shadow-md"
          />
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-foreground">{profile.name}</h2>
              <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-primary/10 text-primary border border-primary/20">
                {profile.title}
              </span>
            </div>
            <p className="text-xs text-muted-foreground">{profile.specialty} • {profile.department}</p>
            <div className="flex items-center gap-2 pt-1 text-xs text-muted-foreground">
              <ShieldCheck className="w-4 h-4 text-primary" />
              <span>License No: <span className="font-mono font-semibold text-foreground">{profile.licenseNumber}</span></span>
            </div>
          </div>
        </div>

        {/* Input Fields Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-muted-foreground">Full Name with Title</label>
            <input
              type="text"
              value={profile.name}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              className="w-full mt-1.5 px-3.5 py-2.5 text-xs rounded-xl bg-background border border-border text-foreground"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-muted-foreground">Academic Degrees / Credentials</label>
            <input
              type="text"
              value={profile.title}
              onChange={(e) => setProfile({ ...profile, title: e.target.value })}
              className="w-full mt-1.5 px-3.5 py-2.5 text-xs rounded-xl bg-background border border-border text-foreground"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-muted-foreground">Clinical Specialty</label>
            <input
              type="text"
              value={profile.specialty}
              onChange={(e) => setProfile({ ...profile, specialty: e.target.value })}
              className="w-full mt-1.5 px-3.5 py-2.5 text-xs rounded-xl bg-background border border-border text-foreground"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-muted-foreground">Department</label>
            <input
              type="text"
              value={profile.department}
              onChange={(e) => setProfile({ ...profile, department: e.target.value })}
              className="w-full mt-1.5 px-3.5 py-2.5 text-xs rounded-xl bg-background border border-border text-foreground"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-muted-foreground">Assigned Consultation Room</label>
            <input
              type="text"
              value={profile.room}
              onChange={(e) => setProfile({ ...profile, room: e.target.value })}
              className="w-full mt-1.5 px-3.5 py-2.5 text-xs rounded-xl bg-background border border-border text-foreground"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-muted-foreground">Years of Clinical Experience</label>
            <input
              type="number"
              value={profile.experienceYears}
              onChange={(e) => setProfile({ ...profile, experienceYears: Number(e.target.value) })}
              className="w-full mt-1.5 px-3.5 py-2.5 text-xs rounded-xl bg-background border border-border text-foreground"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-muted-foreground">Official Email</label>
            <input
              type="email"
              value={profile.email}
              onChange={(e) => setProfile({ ...profile, email: e.target.value })}
              className="w-full mt-1.5 px-3.5 py-2.5 text-xs rounded-xl bg-background border border-border text-foreground"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-muted-foreground">Contact Phone</label>
            <input
              type="text"
              value={profile.phone}
              onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
              className="w-full mt-1.5 px-3.5 py-2.5 text-xs rounded-xl bg-background border border-border text-foreground"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-muted-foreground">Outpatient Consultation Fee ($ USD)</label>
            <input
              type="number"
              value={profile.consultationFee}
              onChange={(e) => setProfile({ ...profile, consultationFee: Number(e.target.value) })}
              className="w-full mt-1.5 px-3.5 py-2.5 text-xs rounded-xl bg-background border border-border text-foreground"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-muted-foreground">Medical License Number</label>
            <input
              type="text"
              value={profile.licenseNumber}
              onChange={(e) => setProfile({ ...profile, licenseNumber: e.target.value })}
              className="w-full mt-1.5 px-3.5 py-2.5 text-xs rounded-xl bg-background border border-border text-foreground"
            />
          </div>
        </div>

        {/* Action Button */}
        <div className="pt-4 border-t border-border flex justify-end">
          <button
            type="submit"
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold text-xs shadow-md shadow-primary/20 hover:bg-primary/90 transition-all active:scale-95"
          >
            <Save className="w-4 h-4" />
            <span>Save Profile Changes</span>
          </button>
        </div>
      </form>
    </div>
  );
}
