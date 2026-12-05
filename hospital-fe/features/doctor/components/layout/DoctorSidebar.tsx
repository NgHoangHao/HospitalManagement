'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  Stethoscope,
  Calendar,
  FolderHeart,
  FileText,
  FlaskConical,
  MessageSquare,
  User,
  HeartPulse,
  Activity,
  LogOut,
  Radio,
  CalendarDays,
  X,
} from 'lucide-react';
import { DoctorStatus } from '@/features/doctor/types';
import { useLogout } from '@/features/auth/hooks/useAuth';
import { LogoutConfirmDialog } from '@/components/auth/LogoutConfirmDialog';

interface DoctorSidebarProps {
  status: DoctorStatus;
  onStatusChange: (status: DoctorStatus) => void;
  waitingCount: number;
  mobileOpen?: boolean;
  onMobileClose?: () => void;
}

const navItems = [
  {
    label: 'Dashboard',
    href: '/doctor',
    icon: LayoutDashboard,
    badge: null,
  },
  {
    label: 'Live Queue',
    href: '/doctor/queue',
    icon: Users,
    badge: 'live',
  },
  {
    label: 'Clinical Desk',
    href: '/doctor/consultation',
    icon: Stethoscope,
    badge: null,
  },
  {
    label: 'Appointments',
    href: '/doctor/appointments',
    icon: Calendar,
    badge: null,
  },
  {
    label: 'Schedule',
    href: '/doctor/schedule',
    icon: CalendarDays,
    badge: null,
  },
  {
    label: 'Patient Records',
    href: '/doctor/patients',
    icon: FolderHeart,
    badge: null,
  },
  {
    label: 'Medical Records',
    href: '/doctor/medical-records',
    icon: FileText,
    badge: null,
  },
  {
    label: 'Service Queue',
    href: '/doctor/service-queue',
    icon: FlaskConical,
    badge: null,
  },
  {
    label: 'Consultation Chat',
    href: '/doctor/chat',
    icon: MessageSquare,
    badge: null,
  },
  {
    label: 'Doctor Profile',
    href: '/doctor/profile',
    icon: User,
    badge: null,
  },
];

export const DoctorSidebar: React.FC<DoctorSidebarProps> = ({
  status,
  onStatusChange,
  waitingCount,
  mobileOpen = false,
  onMobileClose,
}) => {
  const pathname = usePathname();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const { mutate: logout, isPending: isLoggingOut } = useLogout();

  // Close mobile drawer on Escape key and lock background scroll while open.
  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onMobileClose?.();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen, onMobileClose]);

  const handleNavClick = () => {
    onMobileClose?.();
  };

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-[2px] lg:hidden animate-in fade-in duration-150"
          onClick={() => onMobileClose?.()}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] lg:w-64 lg:static lg:sticky lg:top-0 lg:z-30 h-dvh lg:h-screen border-r border-border bg-card flex flex-col select-none shadow-2xl lg:shadow-none transition-transform duration-200 ease-out ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
        aria-label="Doctor sidebar navigation"
      >
        {/* Brand Header */}
        <div className="p-4 lg:p-5 border-b border-border flex items-center justify-between gap-2">
          <Link href="/doctor" onClick={handleNavClick} className="flex items-center gap-3 group min-w-0">
            <div className="w-10 h-10 shrink-0 rounded-xl bg-primary text-primary-foreground flex items-center justify-center font-bold shadow-md shadow-primary/20 group-hover:scale-105 transition-transform">
              <HeartPulse className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-base text-foreground tracking-tight truncate">SMARTCARE</span>
                <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-primary/10 text-primary border border-primary/20 shrink-0">
                  Doctor
                </span>
              </div>
              <p className="text-xs text-muted-foreground font-medium truncate">Clinical Workspace</p>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => onMobileClose?.()}
            className="lg:hidden p-2 rounded-xl border border-border text-muted-foreground hover:text-foreground hover:bg-muted transition-colors shrink-0"
            aria-label="Close navigation menu"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

      {/* Shift Status Switcher */}
      <div className="p-4 border-b border-border bg-muted/30">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-primary" /> Shift Status
          </span>
          <span
            className={`w-2 h-2 rounded-full ${
              status === 'on_duty'
                ? 'bg-emerald-500 animate-pulse'
                : status === 'on_break'
                ? 'bg-amber-500'
                : 'bg-muted-foreground'
            }`}
          />
        </div>
        <div className="grid grid-cols-3 gap-1 p-1 bg-background rounded-lg border border-border">
          <button
            onClick={() => onStatusChange('on_duty')}
            className={`text-xs py-1.5 px-2 rounded-md font-medium transition-all ${
              status === 'on_duty'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
            }`}
          >
            Active
          </button>
          <button
            onClick={() => onStatusChange('on_break')}
            className={`text-xs py-1.5 px-2 rounded-md font-medium transition-all ${
              status === 'on_break'
                ? 'bg-amber-500 text-white shadow-sm'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
            }`}
          >
            Break
          </button>
          <button
            onClick={() => onStatusChange('off_duty')}
            className={`text-xs py-1.5 px-2 rounded-md font-medium transition-all ${
              status === 'off_duty'
                ? 'bg-muted text-foreground font-semibold shadow-sm'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
            }`}
          >
            Off
          </button>
        </div>
      </div>

      {/* Navigation Links */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1.5">
        <div className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          Clinical Navigation
        </div>
        {navItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== '/doctor' && pathname.startsWith(item.href));
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={handleNavClick}
              className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all group ${
                isActive
                  ? 'bg-primary text-primary-foreground shadow-md shadow-primary/20'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted/60'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon
                  className={`w-4 h-4 transition-transform group-hover:scale-110 ${
                    isActive ? 'text-primary-foreground' : 'text-muted-foreground group-hover:text-primary'
                  }`}
                />
                <span>{item.label}</span>
              </div>

              {item.badge === 'live' && waitingCount > 0 && (
                <span
                  className={`text-[11px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 ${
                    isActive
                      ? 'bg-primary-foreground/20 text-primary-foreground'
                      : 'bg-emerald-500/15 text-emerald-600 border border-emerald-500/30'
                  }`}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping inline-block" />
                  {waitingCount} waiting
                </span>
              )}
            </Link>
          );
        })}
      </div>

      {/* Footer Info & Logout */}
      <div className="p-4 border-t border-border bg-muted/20 space-y-3">
        <button
          type="button"
          onClick={() => {
            onMobileClose?.();
            setShowLogoutConfirm(true);
          }}
          disabled={isLoggingOut}
          className="flex w-full items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-500/10 transition-colors cursor-pointer disabled:opacity-60"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout</span>
        </button>
        <div className="flex items-center justify-between text-xs text-muted-foreground pt-1 border-t border-border/60">
          <span className="flex items-center gap-1">
            <Radio className="w-3 h-3 text-emerald-500 animate-pulse" />
            Clinic Online
          </span>
          <span className="font-mono text-[10px]">v2.4.0</span>
        </div>
      </div>
      </aside>

      <LogoutConfirmDialog
        open={showLogoutConfirm}
        onClose={() => setShowLogoutConfirm(false)}
        onConfirm={() => {
          setShowLogoutConfirm(false);
          logout();
        }}
        isLoading={isLoggingOut}
      />
    </>
  );
};
