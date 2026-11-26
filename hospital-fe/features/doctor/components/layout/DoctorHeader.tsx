'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Bell,
  MapPin,
  Stethoscope,
  ChevronDown,
  User,
  ShieldCheck,
  LogOut,
} from 'lucide-react';
import { DoctorProfile } from '@/features/doctor/types';
import { resolveAvatarOrDefault } from '@/lib/avatar';
import { useLogout } from '@/features/auth/hooks/useAuth';
import { LogoutConfirmDialog } from '@/components/auth/LogoutConfirmDialog';

export interface DoctorHeaderAlert {
  id: string;
  title: string;
  detail: string;
  urgent?: boolean;
}

interface DoctorHeaderProps {
  profile: DoctorProfile;
  alerts?: DoctorHeaderAlert[];
}

export const DoctorHeader: React.FC<DoctorHeaderProps> = ({ profile, alerts = [] }) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const { mutate: logout, isPending: isLoggingOut } = useLogout();

  return (
    <header className="h-16 border-b border-border bg-card/80 backdrop-blur-md sticky top-0 z-20 flex items-center justify-between px-6">
      {/* Left: Location & Quick Room Info */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-primary/10 border border-primary/20 text-xs font-semibold text-primary">
          <MapPin className="w-3.5 h-3.5" />
          <span>{profile.room || profile.department || 'Doctor Workspace'}</span>
        </div>
        <div className="hidden md:flex items-center gap-2 text-xs text-muted-foreground">
          <Stethoscope className="w-3.5 h-3.5 text-muted-foreground" />
          <span>{profile.specialty || profile.department || 'General Practice'}</span>
        </div>
      </div>

      {/* Right: Actions, Notifications & Profile */}
      <div className="flex items-center gap-4">
        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowUserMenu(false);
            }}
            className="w-9 h-9 rounded-xl border border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors relative"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" />
            {alerts.length > 0 && (
              <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-card" />
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-card border border-border rounded-2xl shadow-xl p-4 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
              <div className="flex items-center justify-between pb-3 border-b border-border mb-3">
                <h4 className="font-semibold text-sm text-foreground">Clinical Alerts</h4>
                <span className="text-[11px] text-muted-foreground font-medium">
                  {alerts.length} active
                </span>
              </div>
              {alerts.length === 0 ? (
                <p className="text-xs text-muted-foreground py-3 text-center">
                  No urgent alerts in today&apos;s queue.
                </p>
              ) : (
                <div className="space-y-2.5 max-h-64 overflow-y-auto">
                  {alerts.map((alert) => (
                    <div
                      key={alert.id}
                      className={`p-2.5 rounded-xl border text-xs ${
                        alert.urgent
                          ? 'bg-amber-500/10 border-amber-500/20'
                          : 'bg-muted border-border'
                      }`}
                    >
                      <p
                        className={`font-semibold ${
                          alert.urgent ? 'text-amber-700 dark:text-amber-400' : 'text-foreground'
                        }`}
                      >
                        {alert.title}
                      </p>
                      <p className="text-muted-foreground text-[11px] mt-0.5">{alert.detail}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Doctor Profile Pill */}
        <div className="relative">
          <button
            onClick={() => {
              setShowUserMenu(!showUserMenu);
              setShowNotifications(false);
            }}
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
              <div className="text-[11px] text-muted-foreground">
                {profile.licenseNumber || 'Doctor'}
              </div>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />
          </button>

          {showUserMenu && (
            <div className="absolute right-0 mt-2 w-56 bg-card border border-border rounded-2xl shadow-xl p-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
              <div className="px-3 py-2 border-b border-border mb-1">
                <p className="text-xs font-semibold text-foreground">{profile.name}</p>
                <p className="text-[11px] text-muted-foreground truncate">{profile.email}</p>
              </div>
              <Link
                href="/doctor/profile"
                onClick={() => setShowUserMenu(false)}
                className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              >
                <User className="w-3.5 h-3.5" />
                <span>Doctor Profile & Settings</span>
              </Link>
              <div className="my-1 border-t border-border" />
              <button
                type="button"
                onClick={() => {
                  setShowUserMenu(false);
                  setShowLogoutConfirm(true);
                }}
                disabled={isLoggingOut}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold rounded-lg text-rose-600 hover:bg-rose-500/10 transition-colors cursor-pointer disabled:opacity-60"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Logout</span>
              </button>
            </div>
          )}
        </div>
      </div>

      <LogoutConfirmDialog
        open={showLogoutConfirm}
        onClose={() => setShowLogoutConfirm(false)}
        onConfirm={() => {
          setShowLogoutConfirm(false);
          logout();
        }}
        isLoading={isLoggingOut}
      />
    </header>
  );
};
