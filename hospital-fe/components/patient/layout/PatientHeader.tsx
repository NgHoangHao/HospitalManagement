"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  Bell,
  Settings,
  User,
  ChevronDown,
  Menu,
  ShieldCheck,
  LogOut,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { notificationService } from "@/features/patient/services/notification.service";
import { NotificationItem } from "@/features/patient/types";
import { useBookingStore } from "@/features/patient/hooks/useBookingStore";
import { api } from "@/lib/axios";
import { ApiResponse } from "@/components/types/ApiResponse";
import { resolveImageUrl } from "@/features/patient/data/booking";
import { useLogout } from "@/features/auth/hooks/useAuth";
import { LogoutConfirmDialog } from "@/components/auth/LogoutConfirmDialog";

interface PatientMeHeader {
  userId: string;
  fullName: string | null;
  email: string | null;
  phone: string | null;
  avatar: string | null;
  citizenId: string | null;
}

interface PatientHeaderProps {
  onMenuClick?: () => void;
  onLogout?: () => void;
}

export function PatientHeader({ onMenuClick, onLogout }: PatientHeaderProps) {
  const router = useRouter();
  const { searchQuery, setSearchQuery } = useBookingStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [profile, setProfile] = useState<PatientMeHeader | null>(null);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const { mutate: defaultLogout, isPending } = useLogout();

  const handleLogout = () => {
    if (onLogout) {
      onLogout();
    } else {
      setShowConfirm(true);
    }
  };

  useEffect(() => {
    api
      .get<ApiResponse<PatientMeHeader>>("/user/getme")
      .then((res) => setProfile(res.data.data))
      .catch(() => {});
    notificationService.getNotifications().then(setNotifications);

    const onProfileUpdated = (e: Event) => {
      const detail = (e as CustomEvent<PatientMeHeader>).detail;
      if (detail) setProfile(detail);
    };
    window.addEventListener("patient-profile-updated", onProfileUpdated);
    return () =>
      window.removeEventListener("patient-profile-updated", onProfileUpdated);
  }, []);

  const unreadCount = notifications.filter((n) => !n.isRead).length;
  const avatarUrl = resolveImageUrl(profile?.avatar);

  return (
    <header className="sticky top-0 z-30 h-16 border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80">
      <div className="flex h-full items-center justify-between px-4 lg:px-6">
        {/* Left: Mobile Toggle & Search */}
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden text-foreground hover:bg-muted rounded-xl"
            onClick={onMenuClick}
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </Button>

          {/* Search bar matching Admin */}
          <div className="relative w-full max-w-md hidden md:block">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search doctors, departments, medical services..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-10 rounded-xl bg-muted/60 border-border text-foreground placeholder:text-muted-foreground focus-visible:ring-primary focus-visible:border-primary text-xs"
            />
          </div>
        </div>

        {/* Right: Notifications, Settings, Profile */}
        <div className="flex items-center gap-2">
          {/* Notifications */}
          {/* <Link href="/patient/notifications">
            <Button
              variant="ghost"
              size="icon"
              className="relative text-foreground hover:bg-muted rounded-xl"
              aria-label="Notifications"
            >
              <Bell className="h-5 w-5 text-muted-foreground" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 flex h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white animate-pulse" />
              )}
            </Button>
          </Link> */}

          {/* Profile / Settings link */}
          <Link href="/patient/profile">
            <Button
              variant="ghost"
              size="icon"
              className="text-foreground hover:bg-muted rounded-xl hidden sm:inline-flex"
              aria-label="Profile settings"
            >
              <Settings className="h-5 w-5 text-muted-foreground" />
            </Button>
          </Link>

          {/* User Profile Badge matching Admin layout */}
          <div className="flex items-center gap-3 ml-2 pl-3 border-l border-border">
            <Avatar className="w-9 h-9 border border-border">
              {avatarUrl && (
                <AvatarImage
                  src={avatarUrl}
                  alt={profile?.fullName || "Patient"}
                />
              )}
              <AvatarFallback className="bg-secondary text-secondary-foreground text-xs font-bold">
                {profile?.fullName
                  ? profile.fullName.slice(-2).toUpperCase()
                  : "PT"}
              </AvatarFallback>
            </Avatar>

            <div className="text-left hidden sm:block">
              <p className="text-sm font-semibold text-foreground leading-tight">
                {profile?.fullName || "—"}
              </p>
              <p className="text-xs text-muted-foreground font-medium flex items-center gap-1">
                <span className="text-[10px] font-bold text-primary bg-secondary px-1.5 py-0.2 rounded">
                  Patient
                </span>
              </p>
            </div>

            {/* Dropdown Menu */}
            <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
              <DropdownMenuTrigger
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted transition-colors outline-hidden"
                aria-label="Patient menu"
              >
                <ChevronDown className="h-4 w-4" />
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="w-56 rounded-xl border-border bg-card shadow-lg p-1.5"
              >
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="font-normal px-2.5 py-2">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-semibold text-foreground">
                        {profile?.fullName || "—"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {profile?.email || "—"}
                      </p>
                      {profile?.citizenId && (
                        <p className="text-[11px] text-primary font-medium">
                          CCCD: {profile.citizenId}
                        </p>
                      )}
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator className="bg-border" />
                  <DropdownMenuItem
                    onClick={() => router.push("/patient/profile")}
                    className="focus:bg-muted focus:text-foreground rounded-lg cursor-pointer px-2 py-1.5 text-xs flex items-center"
                  >
                    <User className="mr-2 h-4 w-4 text-primary" />
                    <span>Personal Profile & National ID</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => router.push("/patient/records")}
                    className="focus:bg-muted focus:text-foreground rounded-lg cursor-pointer px-2 py-1.5 text-xs flex items-center"
                  >
                    <ShieldCheck className="mr-2 h-4 w-4 text-primary" />
                    <span>Medical Records & Prescriptions</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator className="bg-border" />
                  <DropdownMenuItem
                    onClick={handleLogout}
                    disabled={isPending}
                    className="text-rose-600 focus:text-rose-700 focus:bg-rose-50 rounded-lg cursor-pointer px-2 py-1.5 text-xs font-semibold flex items-center"
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>{isPending ? "Signing Out..." : "Sign Out"}</span>
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>

      {!onLogout && (
        <LogoutConfirmDialog
          open={showConfirm}
          onClose={() => setShowConfirm(false)}
          onConfirm={() => defaultLogout()}
          isLoading={isPending}
        />
      )}
    </header>
  );
}
