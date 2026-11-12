"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  CalendarPlus,
  Calendar,
  Users,
  CreditCard,
  FileText,
  MessageSquare,
  Bell,
  User,
  LogOut,
  PhoneCall,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ImageIcon } from "@/public/image";
import { useLogout } from "@/features/auth/hooks/useAuth";
import { LogoutConfirmDialog } from "@/components/auth/LogoutConfirmDialog";

const patientNavigation: {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
}[] = [
  { name: "Dashboard", href: "/patient/dashboard", icon: LayoutDashboard },
  { name: "Book Appointment", href: "/patient/appointments/booking", icon: CalendarPlus },
  { name: "My Appointments", href: "/patient/appointments", icon: Calendar },
  // { name: "Live Queue", href: "/patient/queue", icon: Users, badge: "Live" },
  { name: "Billing & Invoices", href: "/patient/billing", icon: CreditCard },
  { name: "Medical Records", href: "/patient/records", icon: FileText },
  { name: "Doctor Consultation", href: "/patient/chat", icon: MessageSquare },
  // { name: "Notifications", href: "/patient/notifications", icon: Bell },
  { name: "Personal Profile", href: "/patient/profile", icon: User },
];

interface PatientSidebarProps {
  className?: string;
  onClose?: () => void;
  onLogout?: () => void;
}

export function PatientSidebar({ className, onClose, onLogout }: PatientSidebarProps) {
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
        "fixed left-0 top-0 z-40 h-screen w-64 border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-all duration-300 flex flex-col",
        className
      )}
    >
      {/* Top Logo Section */}
      <div className="flex h-16 items-center justify-between px-5 border-b border-sidebar-border flex-shrink-0">
        <Link href="/patient/dashboard" className="flex items-center gap-3">
          <Image src={ImageIcon} alt="Logo" width={32} height={32} className="rounded-xl" />
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-xl text-sidebar-foreground tracking-tight">
                SMARTCARE
              </span>
            </div>
            <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider -mt-1">
              Patient Portal
            </p>
          </div>
        </Link>
        {onClose && (
          <button
            onClick={onClose}
            className="lg:hidden p-1.5 rounded-lg text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Navigation Links */}
      <nav
        className="flex-1 space-y-1 p-4 overflow-y-auto"
        aria-label="Patient navigation"
      >
        {patientNavigation.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== "/patient/dashboard" &&
              item.href !== "/patient/appointments" &&
              pathname.startsWith(item.href));

          return (
            <Link
              key={item.name}
              href={item.href}
              onClick={onClose}
              className={cn(
                "flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-150 group",
                isActive
                  ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-sm font-semibold"
                  : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              )}
              aria-current={isActive ? "page" : undefined}
            >
              <div className="flex items-center gap-3">
                <item.icon
                  className={cn(
                    "h-5 w-5 transition-colors",
                    isActive
                      ? "text-sidebar-primary-foreground"
                      : "text-sidebar-foreground/60 group-hover:text-sidebar-accent-foreground"
                  )}
                  aria-hidden="true"
                />
                <span>{item.name}</span>
              </div>

              {item.badge && (
                <span
                  className={cn(
                    "px-1.5 py-0.2 rounded-full text-[10px] font-bold uppercase tracking-wider",
                    isActive
                      ? "bg-white text-primary"
                      : "bg-rose-500 text-white animate-pulse"
                  )}
                >
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Bottom Emergency Card & Sign Out */}
      <div className="border-t border-sidebar-border p-4 space-y-3 flex-shrink-0">
        <div className="relative rounded-xl bg-sidebar-accent/50 p-3.5 border border-sidebar-border">
          <div className="flex items-center gap-2 text-sidebar-accent-foreground mb-1 font-semibold text-xs">
            <PhoneCall className="h-4 w-4 text-sidebar-primary" />
            <span>24/7 Medical Support</span>
          </div>
          <p className="text-[11px] text-muted-foreground mb-2 leading-relaxed">
            Emergency hotline & clinical advisory
          </p>
          <a
            href="tel:19001234"
            className="block text-center w-full rounded-lg bg-sidebar-primary px-3 py-1.5 text-xs font-bold text-sidebar-primary-foreground hover:bg-sidebar-primary/90 transition-colors shadow-sm"
          >
            Hotline: 1900 1234
          </a>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          disabled={isPending}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2 text-sm font-medium text-sidebar-foreground/70 hover:bg-rose-50 hover:text-rose-700 transition-colors disabled:opacity-50 cursor-pointer"
        >
          <LogOut className="h-4 w-4 text-sidebar-foreground/50" />
          <span>{isPending ? "Signing Out..." : "Sign Out"}</span>
        </button>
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
