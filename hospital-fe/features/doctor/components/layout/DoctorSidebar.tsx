'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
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
  Activity,
  LogOut,
  CalendarDays,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { ImageIcon } from '@/public/image';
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
          className="fixed inset-0 z-40 bg-foreground/40 backdrop-blur-xs lg:hidden transition-opacity"
          onClick={() => onMobileClose?.()}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          'fixed left-0 top-0 z-50 lg:z-40 h-screen w-64 border-r border-sidebar-border bg-sidebar text-sidebar-foreground flex flex-col select-none transition-transform duration-300 ease-in-out',
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
        aria-label="Doctor sidebar navigation"
      >
        {/* Brand Header */}
        <div className="flex h-16 shrink-0 items-center justify-between px-5 border-b border-sidebar-border">
          <Link href="/doctor" onClick={handleNavClick} className="flex items-center gap-3">
            <Image src={ImageIcon} alt="Logo" width={32} height={32} className="rounded-xl shrink-0" />
            <span className="font-bold text-xl text-sidebar-foreground tracking-tight">
              SMARTCARE
            </span>
          </Link>

          <button
            type="button"
            onClick={() => onMobileClose?.()}
            className="lg:hidden p-1.5 rounded-lg text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-colors shrink-0"
            aria-label="Close navigation menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Shift Status Switcher */}
        <div className="px-4 py-3 border-b border-sidebar-border bg-sidebar-accent/30 shrink-0">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-sidebar-primary" /> Shift Status
            </span>
            <span
              className={cn(
                'w-2 h-2 rounded-full',
                status === 'on_duty'
                  ? 'bg-emerald-500 animate-pulse'
                  : status === 'on_break'
                  ? 'bg-amber-500'
                  : 'bg-muted-foreground'
              )}
            />
          </div>
          <div className="grid grid-cols-3 gap-1 p-1 bg-background rounded-lg border border-sidebar-border">
            <button
              type="button"
              onClick={() => onStatusChange('on_duty')}
              className={cn(
                'text-xs py-1.5 px-2 rounded-md font-medium transition-all cursor-pointer',
                status === 'on_duty'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
              )}
            >
              Active
            </button>
            <button
              type="button"
              onClick={() => onStatusChange('on_break')}
              className={cn(
                'text-xs py-1.5 px-2 rounded-md font-medium transition-all cursor-pointer',
                status === 'on_break'
                  ? 'bg-amber-500 text-white shadow-sm'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
              )}
            >
              Break
            </button>
            <button
              type="button"
              onClick={() => onStatusChange('off_duty')}
              className={cn(
                'text-xs py-1.5 px-2 rounded-md font-medium transition-all cursor-pointer',
                status === 'off_duty'
                  ? 'bg-muted text-foreground font-semibold shadow-sm'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
              )}
            >
              Off
            </button>
          </div>
        </div>

        {/* Navigation Links */}
        <nav
          className="flex-1 space-y-1 p-4 overflow-y-auto"
          aria-label="Doctor navigation"
        >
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
                className={cn(
                  'flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-150',
                  isActive
                    ? 'bg-sidebar-primary text-sidebar-primary-foreground shadow-sm'
                    : 'text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
                )}
                aria-current={isActive ? 'page' : undefined}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Icon
                    className={cn(
                      'h-5 w-5 shrink-0',
                      isActive
                        ? 'text-sidebar-primary-foreground'
                        : 'text-sidebar-foreground/60'
                    )}
                    aria-hidden="true"
                  />
                  <span className="truncate">{item.label}</span>
                </div>

                {item.badge === 'live' && waitingCount > 0 && (
                  <span
                    className={cn(
                      'text-[11px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 shrink-0',
                      isActive
                        ? 'bg-sidebar-primary-foreground/20 text-sidebar-primary-foreground'
                        : 'bg-emerald-500/15 text-emerald-600 border border-emerald-500/30'
                    )}
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping inline-block" />
                    {waitingCount} waiting
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Footer Sign Out */}
        <div className="border-t border-sidebar-border p-4 shrink-0">
          <button
            type="button"
            onClick={() => {
              onMobileClose?.();
              setShowLogoutConfirm(true);
            }}
            disabled={isLoggingOut}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-sidebar-foreground/70 hover:bg-rose-50 hover:text-rose-700 transition-colors disabled:opacity-60 cursor-pointer"
          >
            <LogOut
              className="h-5 w-5 text-sidebar-foreground/50"
              aria-hidden="true"
            />
            <span>{isLoggingOut ? 'Signing Out...' : 'Sign Out'}</span>
          </button>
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
