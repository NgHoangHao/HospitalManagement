"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Calendar,
  Users,
  Stethoscope,
  Building2,
  CalendarDays,
  FlaskConical,
  CreditCard,
  BriefcaseMedical,
  LogOut,
  Star,
  ChevronRight,
  UserRound,
  FileSpreadsheet,
} from "lucide-react";
import { MdMeetingRoom } from 'react-icons/md'
import { cn } from "@/lib/utils";
import Image from "next/image";
import { ImageIcon } from "@/public/image";
import  { useState } from "react";
import { useLogout } from "@/features/auth/hooks/useAuth";
import { LogoutConfirmDialog } from "@/components/auth/LogoutConfirmDialog";

const navigation = [
  { name: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { name: "Appointments", href: "/admin/appointments", icon: Calendar },
  { name: "Patients", href: "/admin/patient-management", icon: Users },
  { name: "Doctors", href: "/admin/doctor-management", icon: Stethoscope },
  { name: "Departments", href: "/admin/departments", icon: Building2 },
  { name: "Services", href: "/admin/services", icon: BriefcaseMedical },
  { name: "Rooms", href: "/admin/room-management", icon: MdMeetingRoom },
  { name: "Schedules", href: "/admin/schedule-management", icon: CalendarDays },
  { name: "Payment", href: "/admin/payment-management", icon: CreditCard },
  { name: "Service Requests", href: "/admin/service-requests", icon: FlaskConical },
  { name: "Data Import", href: "/admin/data-import", icon: FileSpreadsheet },
  { name: "Profile", href: "/admin/profile", icon: UserRound },
];

interface SidebarProps {
  className?: string;
  onLogout?: () => void;
}

export function Sidebar({ className, onLogout }: SidebarProps) {
  const pathname = usePathname();
  const [showConfirm, setShowConfirm] = useState(false);
  const { mutate: defaultLogout, isPending } = useLogout();

  const handleLogout = () => {
    if (onLogout) {
      onLogout();
    } else {
      setShowConfirm(true);
    }
  };

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 z-40 h-screen w-64 border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-all duration-300",
        className
      )}
    >
      <div className="flex h-full flex-col">
        <div className="flex h-16 items-center justify-between px-5 border-b border-sidebar-border">
          <Link href="/admin" className="flex items-center gap-3">
            <Image src={ImageIcon} alt="Logo" width={32} height={32} className="rounded-xl" />
            <span className="font-bold text-xl text-sidebar-foreground tracking-tight">
              SMARTCARE
            </span>
          </Link>
        </div>

        <nav
          className="flex-1 space-y-1 p-4 overflow-y-auto"
          aria-label="Main navigation"
        >
          {navigation.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.name === "Doctors" && pathname.includes("doctor-management")) ||
              pathname.endsWith(item.href) ||
              (item.href !== "/admin" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-150",
                  isActive
                    ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-sm"
                    : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                )}
                aria-current={isActive ? "page" : undefined}
              >
                <item.icon
                  className={cn(
                    "h-5 w-5",
                    isActive
                      ? "text-sidebar-primary-foreground"
                      : "text-sidebar-foreground/60"
                  )}
                  aria-hidden="true"
                />
                {item.name}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-sidebar-border p-4 space-y-3">
          {/* <div className="relative rounded-xl bg-sidebar-accent/50 p-4 border border-sidebar-border">
            <div className="flex items-center gap-2 text-sidebar-accent-foreground mb-1.5 font-semibold text-sm">
              <Star
                className="h-4 w-4 text-sidebar-primary fill-sidebar-primary"
                aria-hidden="true"
              />
              <span>Upgrade to Pro</span>
            </div>
            <p className="text-xs text-muted-foreground mb-3 leading-relaxed">
              Unlock premium features & enhance your IM experience!
            </p>
            <button className="w-full rounded-lg bg-sidebar-primary px-3 py-2 text-xs font-semibold text-sidebar-primary-foreground hover:bg-sidebar-primary/90 transition-colors shadow-sm">
              Upgrade Now
            </button>
          </div> */}

          <button
            type="button"
            onClick={handleLogout}
            disabled={isPending}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-sidebar-foreground/70 hover:bg-rose-50 hover:text-rose-700 transition-colors disabled:opacity-50 cursor-pointer"
          >
            <LogOut
              className="h-5 w-5 text-sidebar-foreground/50"
              aria-hidden="true"
            />
            {isPending ? "Signing Out..." : "Sign Out"}
          </button>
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
    </aside>
  );
}