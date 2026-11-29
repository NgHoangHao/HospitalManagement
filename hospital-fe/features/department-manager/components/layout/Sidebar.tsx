"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Stethoscope,
  CalendarDays,
  CalendarCog,
  LogOut,
  Star,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useLogout } from "@/features/auth/hooks/useAuth";
import Image from "next/image";

const navigation = [
  { name: "Dashboard", href: "/department-manager", icon: LayoutDashboard },
  { name: "Doctors", href: "/department-manager/doctor-management", icon: Stethoscope },
  { name: "Schedule", href: "/department-manager/schedule", icon: CalendarDays },
  { name: "Schedule Generation", href: "/department-manager/schedule-generation", icon: CalendarCog },
  { name: "Patients", href: "/department-manager/patient-management", icon: Users },
];

interface SidebarProps {
  className?: string;
}

export function Sidebar({ className }: SidebarProps) {
  const pathname = usePathname();
  const { mutate: logout, isPending: isLoggingOut } = useLogout();

  const handleLogout = () => {
    logout();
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
          <Link href="/department-manager" className="flex items-center gap-3">
            <Image src="/icon.png" alt="Logo" width={32} height={32} className="rounded-xl" />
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
              item.href === "/department-manager"
                ? pathname === item.href
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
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

          <button
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-sidebar-foreground/70 hover:bg-rose-50 hover:text-rose-700 transition-colors disabled:opacity-60 cursor-pointer"
          >
            <LogOut
              className="h-5 w-5 text-sidebar-foreground/50"
              aria-hidden="true"
            />
            {isLoggingOut ? "Signing out..." : "Sign Out"}
          </button>
        </div>
      </div>
    </aside>
  );
}