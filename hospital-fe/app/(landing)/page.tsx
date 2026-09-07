"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  BarChart3,
  Bell,
  Calendar,
  CheckCircle2,
  ChevronRight,
  CreditCard,
  Globe,
  Heart,
  HeartPulse,
  LayoutDashboard,
  Lock,
  Menu,
  MessageSquare,
  Minus,
  Plus,
  Shield,
  Sparkles,
  Star,
  Stethoscope,
  TrendingUp,
  Users,
  X,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navLinks = [
  { label: "Features", href: "#features" },
  { label: "How it Works", href: "#how-it-works" },
  { label: "Pricing", href: "#pricing" },
  { label: "Testimonials", href: "#testimonials" },
  { label: "FAQ", href: "#faq" },
];

function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed top-0 inset-x-0 z-50 transition-all duration-300",
        scrolled
          ? "bg-white/95 backdrop-blur border-b border-denim-100 shadow-sm"
          : "bg-transparent"
      )}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-denim-500 text-white font-bold text-base shadow-md shadow-denim-500/30">
              M
            </div>
            <span className="font-bold text-xl text-denim-950 tracking-tight">
              Medlink
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="px-4 py-2 rounded-lg text-sm font-medium text-denim-800/80 hover:text-denim-950 hover:bg-denim-50 transition-all duration-150"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* CTA */}
          <div className="hidden md:flex items-center gap-3">
            <Link
              href="/auth/login"
              className="px-4 py-2 rounded-lg text-sm font-medium text-denim-700 hover:text-denim-950 hover:bg-denim-50 transition-all"
            >
              Sign In
            </Link>
            <Link
              href="/auth/register"
              className="px-4 py-2 rounded-xl text-sm font-semibold text-white bg-denim-500 hover:bg-denim-600 shadow-sm shadow-denim-500/30 transition-all duration-150"
            >
              Get Started Free
            </Link>
          </div>

          {/* Mobile menu toggle */}
          <button
            className="md:hidden flex items-center justify-center h-9 w-9 rounded-lg text-denim-700 hover:bg-denim-50 transition-colors"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-b border-denim-100 px-4 pb-4 pt-2 space-y-1">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2.5 rounded-lg text-sm font-medium text-denim-800 hover:bg-denim-50 transition-colors"
            >
              {link.label}
            </a>
          ))}
          <div className="pt-3 flex flex-col gap-2 border-t border-denim-100">
            <Link
              href="/auth/login"
              className="px-3 py-2.5 rounded-lg text-sm font-medium text-denim-700 hover:bg-denim-50 text-center"
            >
              Sign In
            </Link>
            <Link
              href="/auth/register"
              className="px-3 py-2.5 rounded-xl text-sm font-semibold text-white bg-denim-500 hover:bg-denim-600 text-center shadow-sm"
            >
              Get Started Free
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

// ─── Dashboard Preview ────────────────────────────────────────────────────────

function DashboardPreview() {
  const stats = [
    { label: "Overall Visitors", value: "24,580", change: "+12%" },
    { label: "Total Patients", value: "8,340", change: "+1.5%" },
    { label: "Appointments", value: "1,275", change: "+8%" },
    { label: "Revenue (MoM)", value: "$2.2M", change: "+6%" },
  ];
  const bars = [40, 65, 50, 80, 70, 90, 60];
  const days = ["M", "T", "W", "T", "F", "S", "S"];
  const appointments = [
    { name: "Alicia Perth", dept: "Cardiology", time: "09:00", status: "Completed" },
    { name: "Bima Kurnia", dept: "General Medicine", time: "10:15", status: "Scheduled" },
    { name: "Clara Wright", dept: "Pediatrics", time: "13:00", status: "Completed" },
    { name: "Erica Smith", dept: "Dermatology", time: "08:00", status: "Scheduled" },
  ];

  return (
    <div className="flex min-h-[380px] text-[11px] select-none">
      {/* Mini Sidebar */}
      <div className="hidden sm:flex w-36 flex-shrink-0 border-r border-denim-100 bg-white flex-col py-3 gap-0.5 px-2">
        <div className="flex items-center gap-1.5 px-2 py-1.5 mb-2">
          <div className="h-5 w-5 rounded-md bg-denim-500 text-white flex items-center justify-center font-bold text-[10px]">M</div>
          <span className="font-bold text-denim-950 text-xs">Medlink</span>
        </div>
        {[
          { icon: LayoutDashboard, label: "Dashboard", active: true },
          { icon: Calendar, label: "Appointments" },
          { icon: Users, label: "Patients" },
          { icon: Stethoscope, label: "Doctors" },
          { icon: CreditCard, label: "Payment" },
        ].map(({ icon: Icon, label, active }) => (
          <div
            key={label}
            className={cn(
              "flex items-center gap-1.5 rounded-lg px-2 py-1.5",
              active ? "bg-denim-500 text-white" : "text-denim-700/70"
            )}
          >
            <Icon className={cn("h-3 w-3", active ? "text-white" : "text-denim-400")} />
            <span className={active ? "font-semibold" : ""}>{label}</span>
          </div>
        ))}
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Mini header */}
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-denim-100 bg-white">
          <div>
            <div className="font-bold text-denim-950 text-xs">Dashboard</div>
            <div className="text-denim-500/70 text-[10px]">Hello James, welcome back!</div>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-6 w-24 rounded-lg bg-denim-50 border border-denim-100" />
            <div className="h-6 w-6 rounded-lg bg-denim-50 border border-denim-100 flex items-center justify-center">
              <Bell className="h-3 w-3 text-denim-400" />
            </div>
            <div className="h-6 w-6 rounded-lg bg-denim-100 flex items-center justify-center font-bold text-[9px] text-denim-700">JC</div>
          </div>
        </div>

        <div className="flex-1 p-3 overflow-hidden space-y-3 bg-slate-50/50">
          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
            {stats.map((s) => (
              <div key={s.label} className="bg-white rounded-xl border border-denim-100 px-3 py-2 shadow-sm">
                <div className="text-denim-500/60 text-[9px] uppercase tracking-wide font-semibold truncate">{s.label}</div>
                <div className="text-denim-950 font-bold text-sm mt-0.5">{s.value}</div>
                <div className="text-[9px] font-semibold text-emerald-600">{s.change}</div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-2">
            {/* Bar chart */}
            <div className="col-span-2 bg-white rounded-xl border border-denim-100 p-3 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <span className="font-semibold text-denim-950">Patient by Age</span>
                <span className="text-denim-400/80 text-[9px]">This Week</span>
              </div>
              <div className="flex items-end gap-1.5 h-16">
                {bars.map((h, i) => (
                  <div key={i} className="flex-1 flex flex-col items-center gap-0.5">
                    <div
                      className="w-full rounded-t-sm bg-denim-400/70"
                      style={{ height: `${(h / 100) * 56}px` }}
                    />
                    <span className="text-[8px] text-denim-400">{days[i]}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Donut placeholder */}
            <div className="bg-white rounded-xl border border-denim-100 p-3 shadow-sm flex flex-col items-center justify-center gap-1">
              <div className="relative h-14 w-14">
                <svg viewBox="0 0 56 56" className="h-14 w-14 -rotate-90">
                  <circle cx="28" cy="28" r="20" fill="none" stroke="#e4edfa" strokeWidth="8" />
                  <circle cx="28" cy="28" r="20" fill="none" stroke="#297dce" strokeWidth="8" strokeDasharray="75 50" />
                  <circle cx="28" cy="28" r="20" fill="none" stroke="#509ae0" strokeWidth="8" strokeDasharray="30 95" strokeDashoffset="-75" />
                  <circle cx="28" cy="28" r="20" fill="none" stroke="#8dbcec" strokeWidth="8" strokeDasharray="20 105" strokeDashoffset="-105" />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-[8px] text-denim-500/70">Patients</span>
                  <span className="font-bold text-[10px] text-denim-950">8,340</span>
                </div>
              </div>
              <span className="font-semibold text-denim-950 text-[10px]">Departments</span>
            </div>
          </div>

          {/* Mini table */}
          <div className="bg-white rounded-xl border border-denim-100 shadow-sm overflow-hidden">
            <div className="flex items-center justify-between px-3 py-2 border-b border-denim-50">
              <span className="font-semibold text-denim-950">Patient Appointments</span>
              <span className="text-denim-400/80 text-[9px]">This Week</span>
            </div>
            <div>
              {appointments.map((a, i) => (
                <div key={i} className="flex items-center gap-2 px-3 py-1.5 border-b border-denim-50 last:border-0">
                  <div className="h-5 w-5 rounded-full bg-denim-100 flex items-center justify-center text-[8px] font-bold text-denim-700 flex-shrink-0">
                    {a.name[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-denim-950 truncate">{a.name}</div>
                    <div className="text-denim-500/70 text-[9px]">{a.dept}</div>
                  </div>
                  <div className="text-denim-600 font-medium">{a.time}</div>
                  <div
                    className={cn(
                      "px-1.5 py-0.5 rounded-full text-[8px] font-semibold",
                      a.status === "Completed"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-denim-50 text-denim-700"
                    )}
                  >
                    {a.status}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Hero ─────────────────────────────────────────────────────────────────────

function HeroSection() {
  return (
    <section className="relative pt-28 pb-20 overflow-hidden bg-gradient-to-b from-denim-50/80 via-white to-white">
      {/* Background grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(41,125,206,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(41,125,206,0.06) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />
      {/* Glow orbs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 w-[800px] h-[800px] rounded-full bg-denim-400/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-40 right-0 w-[400px] h-[400px] rounded-full bg-denim-300/15 blur-2xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 rounded-full bg-denim-50 border border-denim-200 px-4 py-1.5 mb-8 text-sm font-medium text-denim-700 shadow-sm">
          <Sparkles className="h-3.5 w-3.5 text-denim-500" />
          Trusted by 500+ hospitals worldwide
        </div>

        {/* Headline */}
        <h1 className="mx-auto max-w-4xl text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-denim-950 leading-[1.08]">
          The Modern OS for{" "}
          <span className="relative">
            <span className="relative z-10 text-denim-500">Hospital</span>
            <span
              aria-hidden="true"
              className="absolute bottom-1 left-0 right-0 h-3 bg-denim-100 -z-10 rounded"
            />
          </span>{" "}
          Teams
        </h1>

        {/* Sub-headline */}
        <p className="mx-auto mt-6 max-w-2xl text-lg sm:text-xl text-denim-700/80 leading-relaxed">
          Medlink brings appointments, patient records, doctor schedules, billing, and analytics into one beautifully designed platform — so your team spends more time on care, less on admin.
        </p>

        {/* CTA row */}
        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/auth/register"
            className="group inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl font-semibold text-base text-white bg-denim-500 hover:bg-denim-600 shadow-lg shadow-denim-500/25 transition-all duration-200 hover:shadow-denim-500/40 hover:-translate-y-0.5"
          >
            Start for Free
            <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
          </Link>
          <a
            href="#how-it-works"
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl font-semibold text-base text-denim-700 bg-white border border-denim-200 hover:border-denim-300 hover:bg-denim-50 shadow-sm transition-all duration-200"
          >
            See how it works
          </a>
        </div>

        {/* Trust indicators */}
        <p className="mt-4 text-sm text-denim-500/70">
          No credit card required · 14-day free trial · Cancel anytime
        </p>

        {/* Dashboard preview */}
        <div className="mt-16 mx-auto max-w-5xl relative">
          <div className="rounded-2xl border border-denim-200 bg-white shadow-2xl shadow-denim-900/10 overflow-hidden">
            {/* Window chrome */}
            <div className="flex items-center gap-1.5 px-4 py-3 border-b border-denim-100 bg-denim-50/60">
              <span className="h-3 w-3 rounded-full bg-rose-400" />
              <span className="h-3 w-3 rounded-full bg-amber-400" />
              <span className="h-3 w-3 rounded-full bg-emerald-400" />
              <div className="mx-auto flex items-center gap-2 rounded-md bg-white border border-denim-200 px-3 py-1 text-xs text-denim-500">
                <Lock className="h-3 w-3" />
                app.medlink.com/dashboard
              </div>
            </div>
            <DashboardPreview />
          </div>
          {/* Floating badge */}
          <div className="mt-4 flex items-center justify-center gap-2 text-sm font-medium text-denim-800">
            <span className="flex h-2 w-2 rounded-full bg-emerald-500 ring-2 ring-emerald-500/30" />
            Live data, real-time updates
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── Logos / Social Proof ─────────────────────────────────────────────────────

const brandLogos = [
  "City General Hospital",
  "Metro Health Network",
  "Pacific Medical Center",
  "Sunrise Clinic Group",
  "Northside Healthcare",
  "Bay Area Hospital",
];

function LogoSection() {
  return (
    <section className="py-14 border-y border-denim-100 bg-denim-50/30">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <p className="text-center text-sm font-medium text-denim-500/70 mb-8 tracking-wide uppercase">
          Trusted by leading healthcare organizations
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-6 items-center">
          {brandLogos.map((name) => (
            <div key={name} className="flex items-center justify-center">
              <div className="flex items-center gap-2 text-denim-300 hover:text-denim-500 transition-colors">
                <Heart className="h-4 w-4 flex-shrink-0" />
                <span className="text-xs font-semibold whitespace-nowrap">{name}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Stats ────────────────────────────────────────────────────────────────────

const impactStats = [
  { value: "500+", label: "Hospitals Using Medlink", icon: Globe },
  { value: "2.4M+", label: "Patients Managed", icon: Users },
  { value: "99.9%", label: "Uptime SLA", icon: Shield },
  { value: "40%", label: "Reduction in Admin Work", icon: TrendingUp },
];

function StatsSection() {
  return (
    <section className="py-20 bg-denim-600">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
          {impactStats.map(({ value, label, icon: Icon }) => (
            <div key={label} className="text-center">
              <div className="flex justify-center mb-3">
                <div className="h-10 w-10 rounded-xl bg-white/10 flex items-center justify-center">
                  <Icon className="h-5 w-5 text-denim-100" />
                </div>
              </div>
              <div className="text-4xl font-bold text-white mb-1">{value}</div>
              <div className="text-sm text-denim-200 font-medium">{label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Features ─────────────────────────────────────────────────────────────────

const features = [
  {
    icon: Calendar,
    title: "Smart Appointment Scheduling",
    description:
      "Drag-and-drop scheduling with conflict detection, automated reminders, and real-time availability across all departments.",
    color: "bg-denim-50 border-denim-200",
    iconColor: "text-denim-600",
  },
  {
    icon: Users,
    title: "Patient Record Management",
    description:
      "Centralized, HIPAA-compliant patient profiles with medical history, prescriptions, lab results, and care plans.",
    color: "bg-emerald-50 border-emerald-200",
    iconColor: "text-emerald-600",
  },
  {
    icon: Stethoscope,
    title: "Doctor & Staff Scheduling",
    description:
      "Manage physician rosters, shift schedules, on-call assignments, and department availability with one click.",
    color: "bg-violet-50 border-violet-200",
    iconColor: "text-violet-600",
  },
  {
    icon: BarChart3,
    title: "Revenue & Analytics",
    description:
      "Real-time financial dashboards tracking income, expenses, billing status, and department-level performance.",
    color: "bg-amber-50 border-amber-200",
    iconColor: "text-amber-600",
  },
  {
    icon: Bell,
    title: "Smart Notifications",
    description:
      "Automated alerts for appointments, lab results, medication stock, and critical patient updates across devices.",
    color: "bg-rose-50 border-rose-200",
    iconColor: "text-rose-600",
  },
  {
    icon: Shield,
    title: "Enterprise Security",
    description:
      "HIPAA & GDPR compliant with role-based access, end-to-end encryption, audit logs, and 2FA authentication.",
    color: "bg-sky-50 border-sky-200",
    iconColor: "text-sky-600",
  },
  {
    icon: MessageSquare,
    title: "Internal Messaging",
    description:
      "Secure, real-time team communication between doctors, nurses, and admin staff — no more sticky notes.",
    color: "bg-denim-50 border-denim-200",
    iconColor: "text-denim-600",
  },
  {
    icon: Activity,
    title: "Live Activity Feed",
    description:
      "Track every system event in real time — admissions, discharges, prescriptions, and billing changes.",
    color: "bg-teal-50 border-teal-200",
    iconColor: "text-teal-600",
  },
  {
    icon: Zap,
    title: "Workflow Automation",
    description:
      "Automate repetitive tasks like discharge summaries, invoice generation, and follow-up scheduling.",
    color: "bg-orange-50 border-orange-200",
    iconColor: "text-orange-600",
  },
];

function FeaturesSection() {
  return (
    <section id="features" className="py-24 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 rounded-full bg-denim-50 border border-denim-200 px-4 py-1.5 mb-4 text-sm font-medium text-denim-700">
            <Sparkles className="h-3.5 w-3.5 text-denim-500" />
            Everything you need
          </div>
          <h2 className="text-4xl sm:text-5xl font-bold text-denim-950 tracking-tight">
            Built for every role
            <br className="hidden sm:block" /> in your hospital
          </h2>
          <p className="mt-4 max-w-2xl mx-auto text-lg text-denim-700/70">
            From the front desk to the operating room — Medlink handles the complexity so your team can focus on patient care.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map(({ icon: Icon, title, description, color, iconColor }) => (
            <div
              key={title}
              className="group relative rounded-2xl border border-denim-100 bg-white p-6 hover:border-denim-300 hover:shadow-lg hover:shadow-denim-100/60 transition-all duration-200 hover:-translate-y-0.5"
            >
              <div className={cn("inline-flex h-11 w-11 items-center justify-center rounded-xl border", color, "mb-4")}>
                <Icon className={cn("h-5 w-5", iconColor)} />
              </div>
              <h3 className="font-bold text-denim-950 mb-2 text-base">{title}</h3>
              <p className="text-sm text-denim-700/70 leading-relaxed">{description}</p>
              <div className="mt-4 flex items-center gap-1 text-sm font-medium text-denim-500 opacity-0 group-hover:opacity-100 transition-opacity">
                Learn more <ChevronRight className="h-3.5 w-3.5" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── How it Works ─────────────────────────────────────────────────────────────

const steps = [
  {
    step: "01",
    title: "Set Up Your Hospital",
    description: "Onboard your institution in minutes. Import existing patient records, configure departments, and add your team.",
  },
  {
    step: "02",
    title: "Customize Your Workflows",
    description: "Tailor appointment flows, notification rules, billing templates, and role permissions to match how your hospital works.",
  },
  {
    step: "03",
    title: "Go Live in Days",
    description: "Our team handles migration and training. Most hospitals are fully live within 5 business days — with zero downtime.",
  },
  {
    step: "04",
    title: "Scale with Confidence",
    description: "Add new departments, staff, and locations as you grow. Medlink scales from a single clinic to a multi-campus network.",
  },
];

function HowItWorksSection() {
  return (
    <section id="how-it-works" className="py-24 bg-gradient-to-b from-denim-50/60 to-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 rounded-full bg-denim-50 border border-denim-200 px-4 py-1.5 mb-4 text-sm font-medium text-denim-700">
            <CheckCircle2 className="h-3.5 w-3.5 text-denim-500" />
            Simple onboarding
          </div>
          <h2 className="text-4xl sm:text-5xl font-bold text-denim-950 tracking-tight">
            Up and running in days,
            <br className="hidden sm:block" /> not months
          </h2>
          <p className="mt-4 max-w-xl mx-auto text-lg text-denim-700/70">
            We know switching systems is daunting. That's why we've made Medlink's onboarding the smoothest in healthcare IT.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map(({ step, title, description }, index) => (
            <div key={step} className="relative">
              {index < steps.length - 1 && (
                <div
                  aria-hidden="true"
                  className="hidden lg:block absolute top-7 left-full w-full h-px bg-gradient-to-r from-denim-200 to-transparent z-0"
                />
              )}
              <div className="relative z-10 bg-white rounded-2xl border border-denim-100 p-6 h-full shadow-sm hover:shadow-md hover:border-denim-200 transition-all duration-200">
                <div className="flex items-center justify-center h-12 w-12 rounded-2xl bg-denim-500 text-white font-bold text-sm mb-5 shadow-md shadow-denim-500/30">
                  {step}
                </div>
                <h3 className="font-bold text-denim-950 mb-2 text-base">{title}</h3>
                <p className="text-sm text-denim-700/70 leading-relaxed">{description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Pricing ──────────────────────────────────────────────────────────────────

const plans = [
  {
    name: "Starter",
    price: "$199",
    period: "/month",
    description: "Perfect for small clinics and independent practices.",
    features: [
      "Up to 3 departments",
      "10 staff accounts",
      "Appointment scheduling",
      "Patient records",
      "Basic analytics",
      "Email support",
    ],
    cta: "Start Free Trial",
    highlight: false,
    badge: undefined as string | undefined,
  },
  {
    name: "Professional",
    price: "$599",
    period: "/month",
    description: "For growing hospitals that need advanced tools and integrations.",
    features: [
      "Unlimited departments",
      "50 staff accounts",
      "Everything in Starter",
      "Revenue & billing module",
      "Advanced analytics",
      "Inventory management",
      "Priority support",
      "API access",
    ],
    cta: "Start Free Trial",
    highlight: true,
    badge: "Most Popular",
  },
  {
    name: "Enterprise",
    price: "Custom",
    period: "",
    description: "For multi-campus hospital networks with complex requirements.",
    features: [
      "Unlimited everything",
      "Custom integrations",
      "Dedicated success manager",
      "On-premise deployment option",
      "Custom SLA",
      "Training & onboarding",
      "24/7 phone support",
    ],
    cta: "Contact Sales",
    highlight: false,
    badge: undefined as string | undefined,
  },
];

function PricingSection() {
  return (
    <section id="pricing" className="py-24 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 rounded-full bg-denim-50 border border-denim-200 px-4 py-1.5 mb-4 text-sm font-medium text-denim-700">
            <CreditCard className="h-3.5 w-3.5 text-denim-500" />
            Transparent pricing
          </div>
          <h2 className="text-4xl sm:text-5xl font-bold text-denim-950 tracking-tight">
            Plans for every
            <br className="hidden sm:block" /> hospital size
          </h2>
          <p className="mt-4 max-w-xl mx-auto text-lg text-denim-700/70">
            All plans include a 14-day free trial with full feature access. No credit card required.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {plans.map(({ name, price, period, description, features, cta, highlight, badge }) => (
            <div
              key={name}
              className={cn(
                "relative rounded-2xl p-8 flex flex-col",
                highlight
                  ? "bg-denim-600 text-white shadow-2xl shadow-denim-500/25 ring-2 ring-denim-500"
                  : "bg-white border border-denim-100 shadow-sm hover:shadow-md hover:border-denim-200 transition-all"
              )}
            >
              {badge && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-denim-400 text-white text-xs font-bold px-4 py-1 rounded-full shadow-md">
                  {badge}
                </div>
              )}
              <div className="mb-6">
                <h3
                  className={cn(
                    "font-bold text-lg mb-1",
                    highlight ? "text-white" : "text-denim-950"
                  )}
                >
                  {name}
                </h3>
                <p
                  className={cn(
                    "text-sm mb-4 leading-relaxed",
                    highlight ? "text-denim-200" : "text-denim-600/70"
                  )}
                >
                  {description}
                </p>
                <div className="flex items-end gap-1">
                  <span
                    className={cn(
                      "text-4xl font-bold",
                      highlight ? "text-white" : "text-denim-950"
                    )}
                  >
                    {price}
                  </span>
                  {period && (
                    <span
                      className={cn(
                        "text-sm pb-1 font-medium",
                        highlight ? "text-denim-200" : "text-denim-500/70"
                      )}
                    >
                      {period}
                    </span>
                  )}
                </div>
              </div>

              <ul className="space-y-3 mb-8 flex-1">
                {features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5">
                    <CheckCircle2
                      className={cn(
                        "h-4 w-4 flex-shrink-0 mt-0.5",
                        highlight ? "text-denim-200" : "text-denim-500"
                      )}
                    />
                    <span
                      className={cn(
                        "text-sm",
                        highlight ? "text-denim-100" : "text-denim-700"
                      )}
                    >
                      {f}
                    </span>
                  </li>
                ))}
              </ul>

              <Link
                href={cta === "Contact Sales" ? "/#contact" : "/auth/register"}
                className={cn(
                  "block text-center px-6 py-3 rounded-xl font-semibold text-sm transition-all duration-200",
                  highlight
                    ? "bg-white text-denim-600 hover:bg-denim-50 shadow-md"
                    : "bg-denim-500 text-white hover:bg-denim-600 shadow-sm shadow-denim-500/20"
                )}
              >
                {cta}
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Testimonials ─────────────────────────────────────────────────────────────

const testimonials = [
  {
    name: "Dr. Sarah Chen",
    role: "CMO, Pacific Medical Center",
    initials: "SC",
    color: "bg-denim-100 text-denim-700",
    rating: 5,
    quote:
      "Medlink transformed how we manage 200+ appointments daily. The scheduling conflicts we used to deal with every week? Gone. Our admin staff reclaimed hours every day.",
  },
  {
    name: "James Okafor",
    role: "CFO, Metro Health Network",
    initials: "JO",
    color: "bg-emerald-100 text-emerald-700",
    rating: 5,
    quote:
      "The billing and revenue module alone paid for itself within 3 months. We reduced billing errors by 78% and our collections improved significantly.",
  },
  {
    name: "Maria Santos",
    role: "Director of Nursing, City General",
    initials: "MS",
    color: "bg-violet-100 text-violet-700",
    rating: 5,
    quote:
      "Our nurses love the shift scheduling feature. It used to take our scheduling coordinator 8 hours a week — now it takes 30 minutes. That time goes back to patient care.",
  },
  {
    name: "Dr. Aleksei Petrov",
    role: "Head of Cardiology, Sunrise Clinic",
    initials: "AP",
    color: "bg-rose-100 text-rose-700",
    rating: 5,
    quote:
      "Having patient history, lab results, and appointment notes in one place has genuinely made me a better doctor. I'm more prepared for every consultation.",
  },
  {
    name: "Linda Park",
    role: "IT Director, Northside Healthcare",
    initials: "LP",
    color: "bg-amber-100 text-amber-700",
    rating: 5,
    quote:
      "Implementation was surprisingly smooth. The Medlink team handled our data migration and had us live in 4 days. Security audits were a breeze with their compliance toolkit.",
  },
  {
    name: "Dr. Rahul Mehta",
    role: "CEO, Bay Area Hospital Group",
    initials: "RM",
    color: "bg-sky-100 text-sky-700",
    rating: 5,
    quote:
      "We evaluated 6 platforms before choosing Medlink. The depth of features combined with the clean UI put them in a league of their own. Worth every penny.",
  },
];

function TestimonialsSection() {
  return (
    <section id="testimonials" className="py-24 bg-gradient-to-b from-denim-50/50 to-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 rounded-full bg-denim-50 border border-denim-200 px-4 py-1.5 mb-4 text-sm font-medium text-denim-700">
            <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />
            Customer stories
          </div>
          <h2 className="text-4xl sm:text-5xl font-bold text-denim-950 tracking-tight">
            Loved by healthcare
            <br className="hidden sm:block" /> teams everywhere
          </h2>
          <p className="mt-4 max-w-xl mx-auto text-lg text-denim-700/70">
            Don't take our word for it — here's what hospital leaders say after switching to Medlink.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {testimonials.map(({ name, role, initials, color, rating, quote }) => (
            <div
              key={name}
              className="bg-white rounded-2xl border border-denim-100 p-6 shadow-sm hover:shadow-md hover:border-denim-200 transition-all duration-200 flex flex-col gap-4"
            >
              <div className="flex gap-0.5">
                {Array.from({ length: rating }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 text-amber-400 fill-amber-400" />
                ))}
              </div>
              <p className="text-sm text-denim-700/80 leading-relaxed flex-1">"{quote}"</p>
              <div className="flex items-center gap-3 pt-2 border-t border-denim-50">
                <div className={cn("h-9 w-9 rounded-xl flex items-center justify-center text-xs font-bold", color)}>
                  {initials}
                </div>
                <div>
                  <div className="font-semibold text-denim-950 text-sm">{name}</div>
                  <div className="text-xs text-denim-500/80">{role}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── FAQ ──────────────────────────────────────────────────────────────────────

const faqs = [
  {
    q: "How long does it take to get started?",
    a: "Most hospitals are fully operational on Medlink within 3–5 business days. Our team handles data migration, system configuration, and staff training — all included in your plan.",
  },
  {
    q: "Is Medlink HIPAA and GDPR compliant?",
    a: "Absolutely. Medlink is designed from the ground up for healthcare compliance. We provide Business Associate Agreements (BAA), end-to-end encryption, role-based access controls, and full audit trails.",
  },
  {
    q: "Can I migrate data from my existing system?",
    a: "Yes. We support data import from all major hospital information systems (HIS), EMR/EHR platforms, and CSV exports. Our migration team handles the process for you.",
  },
  {
    q: "What kind of support is included?",
    a: "Starter plans include email support with 24-hour response times. Professional plans include priority support with 4-hour response. Enterprise plans include a dedicated success manager and 24/7 phone support.",
  },
  {
    q: "Can we self-host Medlink?",
    a: "On-premise deployment is available on Enterprise plans. Most hospitals choose our cloud-hosted option for simplicity, automatic updates, and our 99.9% uptime SLA.",
  },
  {
    q: "Is there a free trial?",
    a: "Yes — all plans include a 14-day free trial with full feature access. No credit card required. You can invite your team and try every module before deciding.",
  },
];

function FAQSection() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <section id="faq" className="py-24 bg-white">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl sm:text-5xl font-bold text-denim-950 tracking-tight">
            Frequently asked
            <br className="hidden sm:block" /> questions
          </h2>
          <p className="mt-4 text-lg text-denim-700/70">
            Everything you need to know about Medlink.
          </p>
        </div>

        <div className="space-y-3">
          {faqs.map(({ q, a }, i) => (
            <div
              key={i}
              className={cn(
                "rounded-2xl border transition-all duration-200",
                open === i
                  ? "border-denim-300 bg-denim-50/60 shadow-sm"
                  : "border-denim-100 bg-white hover:border-denim-200"
              )}
            >
              <button
                className="flex w-full items-center justify-between px-6 py-4 text-left"
                onClick={() => setOpen(open === i ? null : i)}
                aria-expanded={open === i}
              >
                <span className="font-semibold text-denim-950 text-sm pr-4">{q}</span>
                <span className="flex-shrink-0 flex h-6 w-6 items-center justify-center rounded-lg bg-denim-100 text-denim-600">
                  {open === i ? <Minus className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                </span>
              </button>
              {open === i && (
                <div className="px-6 pb-5">
                  <p className="text-sm text-denim-700/80 leading-relaxed">{a}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── CTA Banner ───────────────────────────────────────────────────────────────

function CTASection() {
  return (
    <section className="py-24 bg-denim-950 relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 60% 60% at 50% 50%, rgba(41,125,206,0.25) 0%, transparent 70%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      <div className="relative mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
        <div className="inline-flex items-center gap-2 rounded-full bg-denim-800/60 border border-denim-700 px-4 py-1.5 mb-8 text-sm font-medium text-denim-300">
          <HeartPulse className="h-3.5 w-3.5 text-rose-400" />
          Healthcare, reimagined
        </div>

        <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white tracking-tight leading-tight mb-6">
          Your hospital deserves
          <br className="hidden sm:block" /> better software
        </h2>

        <p className="text-lg sm:text-xl text-denim-300/90 max-w-2xl mx-auto mb-10 leading-relaxed">
          Join 500+ hospitals that have switched to Medlink. Start your 14-day free trial today — no credit card, no commitment.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/auth/register"
            className="group inline-flex items-center gap-2 px-8 py-4 rounded-2xl font-bold text-base text-denim-950 bg-white hover:bg-denim-50 shadow-lg transition-all duration-200 hover:-translate-y-0.5"
          >
            Start for Free — 14 days
            <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
          </Link>
          <a
            href="#pricing"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl font-bold text-base text-white border border-denim-700 hover:border-denim-500 hover:bg-denim-800/50 transition-all duration-200"
          >
            View Pricing
          </a>
        </div>
      </div>
    </section>
  );
}

// ─── Footer ───────────────────────────────────────────────────────────────────

const footerLinks: Record<string, string[]> = {
  Product: ["Features", "Pricing", "Changelog", "Roadmap", "API Docs"],
  Company: ["About Us", "Blog", "Careers", "Press Kit", "Contact"],
  Support: ["Help Center", "Status Page", "Community", "Training", "Security"],
  Legal: ["Privacy Policy", "Terms of Service", "HIPAA Compliance", "Cookie Policy"],
};

function Footer() {
  return (
    <footer className="bg-white border-t border-denim-100">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="flex items-center gap-2.5 mb-4">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-denim-500 text-white font-bold text-base shadow-md shadow-denim-500/30">
                M
              </div>
              <span className="font-bold text-xl text-denim-950 tracking-tight">Medlink</span>
            </Link>
            <p className="text-sm text-denim-600/70 leading-relaxed">
              The modern hospital management platform trusted by healthcare teams worldwide.
            </p>
          </div>

          {Object.entries(footerLinks).map(([category, links]) => (
            <div key={category}>
              <h4 className="font-bold text-denim-950 text-sm mb-4">{category}</h4>
              <ul className="space-y-2.5">
                {links.map((link) => (
                  <li key={link}>
                    <a href="#" className="text-sm text-denim-600/70 hover:text-denim-950 transition-colors">
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 pt-6 border-t border-denim-100 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-denim-500/70">
            © {new Date().getFullYear()} Medlink. All rights reserved.
          </p>
          <div className="flex items-center gap-2 text-sm text-denim-500/70">
            <HeartPulse className="h-4 w-4 text-rose-400" />
            Built for the people who heal
          </div>
        </div>
      </div>
    </footer>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <main>
        <HeroSection />
        <LogoSection />
        <StatsSection />
        <FeaturesSection />
        <HowItWorksSection />
        <PricingSection />
        <TestimonialsSection />
        <FAQSection />
        <CTASection />
      </main>
      <Footer />
    </div>
  );
}
