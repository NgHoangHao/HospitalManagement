"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  HeartPulse,
  CalendarPlus,
  Users,
  CreditCard,
  User,
} from "lucide-react";

export const PatientBottomNav: React.FC = () => {
  const pathname = usePathname();

  const tabs: {
    href: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    isPrimary?: boolean;
    badge?: string;
  }[] = [
    { href: "/patient/dashboard", label: "Dashboard", icon: HeartPulse },
    { href: "/patient/appointments/booking", label: "Book", icon: CalendarPlus, isPrimary: true },
    // { href: "/patient/queue", label: "Queue", icon: Users, badge: "Live" },
    { href: "/patient/billing", label: "Billing", icon: CreditCard },
    { href: "/patient/profile", label: "Profile", icon: User },
  ];

  const isActive = (href: string) => {
    if (href === "/patient/dashboard") return pathname === href;
    return pathname.startsWith(href);
  };

  return (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur border-t border-slate-200 px-3 py-1.5 shadow-lg">
      <div className="flex items-center justify-around">
        {tabs.map((tab) => {
          const active = isActive(tab.href);
          const Icon = tab.icon;

          if (tab.isPrimary) {
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className="flex flex-col items-center -mt-5 relative group"
              >
                <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-teal-500 to-cyan-500 flex items-center justify-center text-white shadow-lg shadow-teal-500/30 group-active:scale-95 transition-transform">
                  <Icon className="w-6 h-6" />
                </div>
                <span className="text-[10px] font-bold text-teal-700 mt-1">{tab.label}</span>
              </Link>
            );
          }

          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`flex flex-col items-center py-1 px-2 rounded-lg transition-colors relative ${
                active ? "text-teal-600 font-semibold" : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <div className="relative">
                <Icon className="w-5 h-5" />
                {tab.badge && (
                  <span className="absolute -top-1 -right-2 w-2 h-2 bg-rose-500 rounded-full animate-ping" />
                )}
              </div>
              <span className="text-[10px] mt-0.5">{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
};
