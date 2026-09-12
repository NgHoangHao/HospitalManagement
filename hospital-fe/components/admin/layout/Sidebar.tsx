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
  Box,
  MessageSquare,
  CreditCard,
  LogOut,
  Star,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navigation = [
  { name: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { name: "Appointments", href: "/admin/appointments", icon: Calendar },
  { name: "Patients", href: "/admin/patients", icon: Users },
  { name: "Doctors", href: "/admin/doctors", icon: Stethoscope },
  { name: "Departments", href: "/admin/departments", icon: Building2 },
  { name: "Calendar", href: "/admin/calendar", icon: CalendarDays },
  { name: "Inventory", href: "/admin/inventory", icon: Box },
  { name: "Messages", href: "/admin/messages", icon: MessageSquare },
  { name: "Payment", href: "/admin/payment-management", icon: CreditCard },
];

interface SidebarProps {
  className?: string;
}

export function Sidebar({ className }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside className={cn("fixed left-0 top-0 z-40 h-screen w-64 border-r border-denim-200 bg-white transition-all duration-300", className)}>
      <div className="flex h-full flex-col">
        <div className="flex h-16 items-center justify-between px-5 border-b border-denim-200">
          <Link href="/dashboard" className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-denim-500 text-white font-bold text-base shadow-sm">
              M
            </div>
            <span className="font-bold text-xl text-denim-950 tracking-tight">SMARTCARE</span>
          </Link>
        </div>

        <nav className="flex-1 space-y-1 p-4 overflow-y-auto" aria-label="Main navigation">
          {navigation.map((item) => {
            const isActive =
              pathname === item.href ||
              pathname.endsWith(item.href) ||
              (item.href !== "/admin" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-150",
                  isActive
                    ? "bg-denim-500 text-white shadow-sm shadow-denim-500/20"
                    : "text-denim-800/80 hover:bg-denim-50 hover:text-denim-950"
                )}
                aria-current={isActive ? "page" : undefined}
              >
                <item.icon className={cn("h-5 w-5", isActive ? "text-white" : "text-denim-500/70")} aria-hidden="true" />
                {item.name}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-denim-200 p-4 space-y-3">
          <div className="relative rounded-xl bg-denim-50 p-4 border border-denim-200/80">
            <div className="flex items-center gap-2 text-denim-800 mb-1.5 font-semibold text-sm">
              <Star className="h-4 w-4 text-denim-500 fill-denim-500" aria-hidden="true" />
              <span>Upgrade to Pro</span>
            </div>
            <p className="text-xs text-muted-foreground mb-3 leading-relaxed">
              Unlock premium features & enhance your IM experience!
            </p>
            <button className="w-full rounded-lg bg-denim-500 px-3 py-2 text-xs font-semibold text-white hover:bg-denim-600 transition-colors shadow-sm">
              Upgrade Now
            </button>
          </div>

          <button className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-denim-800/70 hover:bg-rose-50 hover:text-rose-700 transition-colors">
            <LogOut className="h-5 w-5 text-denim-400" aria-hidden="true" />
            Sign Out
          </button>
        </div>
      </div>
    </aside>
  );
}