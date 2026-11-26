"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  HeartPulse,
  CalendarPlus,
  CalendarCheck2,
  Users,
  CreditCard,
  FileText,
  MessageSquare,
  Bell,
  User,
  PhoneCall,
  Menu,
  X,
  ChevronRight,
} from "lucide-react";
import { profileService } from "@/features/patient/services/profile.service";
import { notificationService } from "@/features/patient/services/notification.service";
import { PatientProfile, NotificationItem } from "@/features/patient/types";

export const PatientNavbar: React.FC = () => {
  const pathname = usePathname();
  const [profile, setProfile] = useState<PatientProfile | null>(null);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);

  useEffect(() => {
    profileService.getProfile().then(setProfile);
    notificationService.getNotifications().then(setNotifications);
  }, []);

  const unreadNotifCount = notifications.filter((n) => !n.isRead).length;

  const navLinks: {
    href: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    highlight?: boolean;
    badge?: string;
  }[] = [
    { href: "/patient/dashboard", label: "Dashboard", icon: HeartPulse },
    { href: "/patient/appointments/booking", label: "Book Appointment", icon: CalendarPlus, highlight: true },
    { href: "/patient/appointments", label: "My Appointments", icon: CalendarCheck2 },
    // { href: "/patient/queue", label: "Live Queue", icon: Users, badge: "Live" },
    { href: "/patient/billing", label: "Billing & Invoices", icon: CreditCard },
    { href: "/patient/records", label: "Medical Records", icon: FileText },
    { href: "/patient/chat", label: "Doctor Consultation", icon: MessageSquare },
  ];

  const isActive = (href: string) => {
    if (href === "/patient/dashboard") {
      return pathname === href;
    }
    return pathname.startsWith(href);
  };

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-slate-100 shadow-xs">
      {/* Top Banner (Emergency & Info) */}
      <div className="bg-gradient-to-r from-teal-600 via-cyan-600 to-blue-600 text-white text-xs py-1.5 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-white/20 text-white">
              24/7 Patient Portal
            </span>
            <span className="hidden sm:inline text-teal-50">Medlink International Hospital System - EIU Campus</span>
          </div>
          <div className="flex items-center gap-4">
            <a
              href="tel:19001234"
              className="flex items-center gap-1.5 font-medium hover:text-teal-100 transition-colors"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              <span>Emergency: 1900 1234</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/patient/dashboard" className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-teal-500 to-cyan-500 flex items-center justify-center text-white shadow-md shadow-teal-500/20 group-hover:scale-105 transition-transform">
              <HeartPulse className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-lg text-slate-800 tracking-tight">Medlink</span>
                <span className="text-[10px] uppercase font-bold bg-teal-50 text-teal-700 px-1.5 py-0.5 rounded border border-teal-200">
                  Patient
                </span>
              </div>
              <p className="text-[11px] text-slate-500 hidden sm:block">Comprehensive Healthcare Services</p>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-1.5">
            {navLinks.map((link) => {
              const active = isActive(link.href);
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all relative ${
                    active
                      ? "text-teal-700 bg-teal-50/80 font-semibold"
                      : link.highlight
                      ? "text-white bg-teal-600 hover:bg-teal-700 shadow-xs shadow-teal-600/20"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                  }`}
                >
                  <Icon className={`w-4 h-4 ${active ? "text-teal-600" : ""}`} />
                  <span>{link.label}</span>
                  {link.badge && (
                    <span className="inline-flex items-center px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-rose-500 text-white animate-pulse">
                      {link.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Action: Notifications & Profile */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Notification Bell */}
            <div className="relative">
              <button
                onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
                className="relative p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                aria-label="Notifications"
              >
                <Bell className="w-5 h-5" />
                {unreadNotifCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-rose-500 rounded-full ring-2 ring-white animate-pulse" />
                )}
              </button>

              {/* Notification Dropdown */}
              {notifDropdownOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-xl border border-slate-100 p-4 z-50">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <h3 className="font-semibold text-slate-800 text-sm">Recent Notifications</h3>
                    <Link
                      href="/patient/notifications"
                      onClick={() => setNotifDropdownOpen(false)}
                      className="text-xs text-teal-600 hover:underline font-medium"
                    >
                      View all
                    </Link>
                  </div>
                  <div className="mt-2 divide-y divide-slate-50 max-h-72 overflow-y-auto">
                    {notifications.slice(0, 3).map((n) => (
                      <Link
                        key={n.id}
                        href={n.linkUrl || "/patient/notifications"}
                        onClick={() => setNotifDropdownOpen(false)}
                        className="block py-2.5 px-2 hover:bg-slate-50 rounded-lg transition-colors"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-xs font-semibold text-slate-800">{n.title}</p>
                          <span className="text-[10px] text-slate-400 whitespace-nowrap">{n.timestamp}</span>
                        </div>
                        <p className="text-xs text-slate-500 mt-1 line-clamp-2">{n.message}</p>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Avatar & Info */}
            <Link
              href="/patient/profile"
              className="flex items-center gap-2 p-1.5 pl-2 pr-3 rounded-full hover:bg-slate-100 border border-slate-200/70 transition-all"
            >
              <div className="w-8 h-8 rounded-full bg-teal-100 text-teal-700 flex items-center justify-center font-bold text-xs overflow-hidden border border-teal-300">
                {profile?.avatar ? (
                  <img src={profile.avatar} alt={profile.fullName} className="w-full h-full object-cover" />
                ) : (
                  <User className="w-4 h-4" />
                )}
              </div>
              <div className="hidden md:block text-left">
                <p className="text-xs font-semibold text-slate-800 leading-tight">
                  {profile?.fullName || "Patient"}
                </p>
                <p className="text-[10px] text-slate-500">ID: {profile?.id || "PAT-001"}</p>
              </div>
            </Link>

            {/* Mobile Menu Toggle Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-100 bg-white px-4 pt-2 pb-6 space-y-1 shadow-lg">
          {navLinks.map((link) => {
            const active = isActive(link.href);
            const Icon = link.icon;
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium ${
                  active
                    ? "text-teal-700 bg-teal-50 font-semibold"
                    : "text-slate-700 hover:bg-slate-50"
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-5 h-5 ${active ? "text-teal-600" : "text-slate-400"}`} />
                  <span>{link.label}</span>
                </div>
                {link.badge ? (
                  <span className="text-[10px] px-2 py-0.5 font-bold rounded-full bg-rose-500 text-white">
                    {link.badge}
                  </span>
                ) : (
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                )}
              </Link>
            );
          })}
        </div>
      )}
    </header>
  );
};
