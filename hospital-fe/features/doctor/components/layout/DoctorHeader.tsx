'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Bell,
  MapPin,
  Stethoscope,
  ChevronDown,
  User,
  ShieldCheck,
  LogOut,
  Menu,
} from 'lucide-react';
import { DoctorProfile } from '@/features/doctor/types';
import { resolveAvatar } from '@/lib/avatar';
import { useLogout } from '@/features/auth/hooks/useAuth';
import { LogoutConfirmDialog } from '@/components/auth/LogoutConfirmDialog';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

export interface DoctorHeaderAlert {
  id: string;
  title: string;
  detail: string;
  urgent?: boolean;
}

interface DoctorHeaderProps {
  profile: DoctorProfile;
  alerts?: DoctorHeaderAlert[];
  waitingCount?: number;
  onMenuClick?: () => void;
}

export const DoctorHeader: React.FC<DoctorHeaderProps> = ({
  profile,
  alerts = [],
  waitingCount = 0,
  onMenuClick,
}) => {
  const router = useRouter();
  const [showNotifications, setShowNotifications] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const { mutate: logout, isPending: isLoggingOut } = useLogout();

  const displayName = profile.name?.trim() || 'Doctor';
  const avatar = resolveAvatar(profile.avatarUrl);
  const initials =
    displayName
      .split(' ')
      .filter(Boolean)
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'DR';

  useEffect(() => {
    if (!showNotifications) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, [showNotifications]);

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-30 h-16 border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80"
    >
      <div className="flex h-full items-center justify-between gap-3 px-4 lg:px-6">
        {/* Left: Mobile Menu Button + Location & Quick Room Info */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          {onMenuClick && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={onMenuClick}
              className="lg:hidden relative text-foreground hover:bg-muted rounded-xl shrink-0"
              aria-label="Toggle menu"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
              {waitingCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-emerald-600 text-white text-[10px] font-bold flex items-center justify-center">
                  {waitingCount > 9 ? '9+' : waitingCount}
                </span>
              )}
            </Button>
          )}
          <div className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 rounded-lg bg-primary/10 border border-primary/20 text-[11px] sm:text-xs font-semibold text-primary min-w-0 max-w-[180px] sm:max-w-xs">
            <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{profile.room || profile.department || 'Doctor Workspace'}</span>
          </div>
          <div className="hidden md:flex items-center gap-2 text-xs text-muted-foreground min-w-0">
            <Stethoscope className="w-3.5 h-3.5 text-muted-foreground shrink-0" aria-hidden="true" />
            <span className="truncate">{profile.specialty || profile.department || 'General Practice'}</span>
          </div>
        </div>

        {/* Right: Notifications & Profile */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Notifications */}
          <div className="relative">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => {
                setShowNotifications((prev) => !prev);
                setMenuOpen(false);
              }}
              className="relative text-foreground hover:bg-muted rounded-xl"
              aria-label="Notifications"
            >
              <Bell className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
              {alerts.length > 0 && (
                <span className="absolute top-1.5 right-1.5 flex h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />
              )}
            </Button>

            {showNotifications && (
              <div className="fixed sm:absolute left-3 right-3 sm:left-auto sm:right-0 top-16 sm:top-auto sm:mt-2 sm:w-80 bg-card border border-border rounded-2xl shadow-xl p-4 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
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

          {/* Doctor Profile Section matching unified Header */}
          <div className="flex items-center gap-3 ml-2 pl-3 border-l border-border">
            <Avatar>
              {avatar ? <AvatarImage src={avatar} alt={displayName} /> : null}
              <AvatarFallback className="bg-secondary text-secondary-foreground text-xs font-bold">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="text-left hidden sm:block min-w-0 max-w-[180px]">
              <p className="text-sm font-semibold text-foreground leading-tight truncate flex items-center gap-1">
                <span className="truncate">{displayName}</span>
                <ShieldCheck className="w-3.5 h-3.5 text-primary shrink-0" aria-hidden="true" />
              </p>
              <p className="text-xs text-muted-foreground font-medium truncate">
                {profile.licenseNumber || profile.department || 'Doctor'}
              </p>
            </div>

            {/* Base UI DropdownMenu: Trigger renders its own button, wrap in DropdownMenu without asChild */}
            <DropdownMenu
              open={menuOpen}
              onOpenChange={(open) => {
                setMenuOpen(open);
                if (open) setShowNotifications(false);
              }}
            >
              <DropdownMenuTrigger
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted transition-colors outline-none cursor-pointer"
                aria-label="User menu"
              >
                <ChevronDown className="h-4 w-4" aria-hidden="true" />
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="w-56 min-w-56 rounded-xl border-border"
              >
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-semibold text-foreground">{displayName}</p>
                      {profile.email && (
                        <p className="text-xs text-muted-foreground truncate">{profile.email}</p>
                      )}
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator className="bg-border" />
                  <DropdownMenuItem
                    onClick={() => {
                      setMenuOpen(false);
                      router.push('/doctor/profile');
                    }}
                    className="focus:bg-muted focus:text-foreground cursor-pointer"
                  >
                    <User className="mr-2 h-4 w-4 text-primary" aria-hidden="true" />
                    Profile
                  </DropdownMenuItem>
                  <DropdownMenuSeparator className="bg-border" />
                  <DropdownMenuItem
                    onClick={() => {
                      setMenuOpen(false);
                      setShowLogoutConfirm(true);
                    }}
                    disabled={isLoggingOut}
                    variant="destructive"
                    className="cursor-pointer"
                  >
                    <LogOut aria-hidden="true" />
                    {isLoggingOut ? 'Logging out...' : 'Log out'}
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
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
