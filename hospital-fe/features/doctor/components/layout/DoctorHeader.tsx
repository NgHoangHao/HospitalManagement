'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Bell,
  Search,
  MapPin,
  Stethoscope,
  ChevronDown,
  User,
  ShieldCheck,
  PhoneCall,
  CheckCircle2,
} from 'lucide-react';
import { DoctorProfile } from '@/features/doctor/types';
import { resolveAvatarOrDefault } from '@/lib/avatar';

interface DoctorHeaderProps {
  profile: DoctorProfile;
}

export const DoctorHeader: React.FC<DoctorHeaderProps> = ({ profile }) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  return (
    <header className="h-16 border-b border-border bg-card/80 backdrop-blur-md sticky top-0 z-20 flex items-center justify-between px-6">
      {/* Left: Location & Quick Room Info */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-primary/10 border border-primary/20 text-xs font-semibold text-primary">
          <MapPin className="w-3.5 h-3.5" />
          <span>{profile.room}</span>
        </div>
        <div className="hidden md:flex items-center gap-2 text-xs text-muted-foreground">
          <Stethoscope className="w-3.5 h-3.5 text-muted-foreground" />
          <span>{profile.specialty}</span>
        </div>
      </div>

      {/* Right: Actions, Notifications & Profile */}
      <div className="flex items-center gap-4">
        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="w-9 h-9 rounded-xl border border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors relative"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-card" />
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-card border border-border rounded-2xl shadow-xl p-4 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
              <div className="flex items-center justify-between pb-3 border-b border-border mb-3">
                <h4 className="font-semibold text-sm text-foreground">Clinical Alerts</h4>
                <span className="text-[11px] text-primary font-medium cursor-pointer hover:underline">
                  Mark all read
                </span>
              </div>
              <div className="space-y-2.5">
                <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs">
                  <p className="font-semibold text-amber-700 dark:text-amber-400">
                    Emergency Ticket E-004 Arrived
                  </p>
                  <p className="text-muted-foreground text-[11px] mt-0.5">
                    BP spike 185/110 mmHg on triage. Waiting in queue.
                  </p>
                </div>
                <div className="p-2.5 rounded-xl bg-muted text-xs">
                  <p className="font-semibold text-foreground">Lab Results Ready (CBC-01)</p>
                  <p className="text-muted-foreground text-[11px] mt-0.5">
                    Patient Nguyen Van An (Ticket A-038)
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Doctor Profile Pill */}
        <div className="relative">
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center gap-3 pl-2 pr-3 py-1.5 rounded-xl border border-border hover:bg-muted/60 transition-colors"
          >
            <img
              src={resolveAvatarOrDefault(profile.avatarUrl)}
              alt={profile.name}
              className="w-8 h-8 rounded-lg object-cover ring-1 ring-border"
            />
            <div className="text-left hidden sm:block">
              <div className="text-xs font-semibold text-foreground flex items-center gap-1">
                {profile.name}
                <ShieldCheck className="w-3.5 h-3.5 text-primary" />
              </div>
              <div className="text-[11px] text-muted-foreground">{profile.licenseNumber}</div>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />
          </button>

          {showUserMenu && (
            <div className="absolute right-0 mt-2 w-56 bg-card border border-border rounded-2xl shadow-xl p-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
              <div className="px-3 py-2 border-b border-border mb-1">
                <p className="text-xs font-semibold text-foreground">{profile.name}</p>
                <p className="text-[11px] text-muted-foreground">{profile.email}</p>
              </div>
              <Link
                href="/doctor/profile"
                onClick={() => setShowUserMenu(false)}
                className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              >
                <User className="w-3.5 h-3.5" />
                <span>Doctor Profile & Settings</span>
              </Link>
              <Link
                href="/patient/dashboard"
                onClick={() => setShowUserMenu(false)}
                className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              >
                <Stethoscope className="w-3.5 h-3.5 text-primary" />
                <span>Switch to Patient Portal</span>
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
