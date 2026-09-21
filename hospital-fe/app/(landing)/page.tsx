"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  motion,
  useInView,
  useScroll,
  useTransform,
  AnimatePresence,
  useMotionValue,
  useSpring,
  Variants,
} from "motion/react";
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

// ─── Animation Variants ───────────────────────────────────────────────────────

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
};

const fadeIn: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.5, ease: "easeOut" } },
};

const stagger = (delay = 0.08) => ({
  hidden: {},
  show: { transition: { staggerChildren: delay, delayChildren: 0.1 } },
});

const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.92 },
  show: { opacity: 1, scale: 1, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
};

// ─── Reusable Animated Section Wrapper ───────────────────────────────────────

function AnimatedSection({
  children,
  className,
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  return (
    <motion.div
      ref={ref}
      initial="hidden"
      animate={inView ? "show" : "hidden"}
      variants={fadeUp}
      transition={{ delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// ─── Animated Stagger Container ───────────────────────────────────────────────

function StaggerContainer({
  children,
  className,
  delayChildren = 0.08,
}: {
  children: React.ReactNode;
  className?: string;
  delayChildren?: number;
}) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  return (
    <motion.div
      ref={ref}
      initial="hidden"
      animate={inView ? "show" : "hidden"}
      variants={stagger(delayChildren)}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// ─── Animated Counter ─────────────────────────────────────────────────────────

function AnimatedCounter({ value, suffix = "" }: { value: number; suffix?: string }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const motionVal = useMotionValue(0);
  const spring = useSpring(motionVal, { damping: 40, stiffness: 120 });
  const [display, setDisplay] = useState("0");

  useEffect(() => {
    if (inView) motionVal.set(value);
  }, [inView, value, motionVal]);

  useEffect(() => {
    const unsub = spring.on("change", (v) => {
      setDisplay(
        v >= 1000
          ? (v / 1000).toFixed(v >= 10000 ? 0 : 1).replace(/\.0$/, "") + "K"
          : Math.round(v).toString()
      );
    });
    return unsub;
  }, [spring]);

  return (
    <span ref={ref}>
      {display}
      {suffix}
    </span>
  );
}

// ─── Nav ──────────────────────────────────────────────────────────────────────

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
    <motion.header
      initial={{ y: -64, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        "fixed top-0 inset-x-0 z-50 transition-all duration-300",
        scrolled
          ? "bg-white/95 backdrop-blur border-b border-border shadow-sm"
          : "bg-transparent"
      )}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 group">
            <motion.div
              whileHover={{ scale: 1.08, rotate: 3 }}
              whileTap={{ scale: 0.95 }}
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground font-bold text-base shadow-md shadow-primary/30"
            >
              S
            </motion.div>
            <span className="font-bold text-xl text-foreground tracking-tight">SMARTCARE</span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
            {navLinks.map((link, i) => (
              <motion.a
                key={link.label}
                href={link.href}
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.06, duration: 0.4 }}
                className="px-4 py-2 rounded-lg text-sm font-medium text-foreground/80 hover:text-foreground hover:bg-secondary transition-all duration-150"
              >
                {link.label}
              </motion.a>
            ))}
          </nav>

          {/* CTA */}
          <motion.div
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5, duration: 0.5 }}
            className="hidden md:flex items-center gap-3"
          >
            <Link
              href="/auth/login"
              className="px-4 py-2 rounded-lg text-sm font-medium text-foreground/80 hover:text-foreground hover:bg-secondary transition-all"
            >
              Sign In
            </Link>
            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
              <Link
                href="/auth/register"
                className="px-4 py-2 rounded-xl text-sm font-semibold text-primary-foreground bg-primary hover:bg-primary/90 shadow-sm shadow-primary/30 transition-all duration-150"
              >
                Get Started Free
              </Link>
            </motion.div>
          </motion.div>

          {/* Mobile toggle */}
          <button
            className="md:hidden flex items-center justify-center h-9 w-9 rounded-lg text-foreground/80 hover:bg-secondary transition-colors"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            <AnimatePresence mode="wait" initial={false}>
              {mobileOpen ? (
                <motion.span
                  key="x"
                  initial={{ rotate: -90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: 90, opacity: 0 }}
                  transition={{ duration: 0.18 }}
                >
                  <X className="h-5 w-5" />
                </motion.span>
              ) : (
                <motion.span
                  key="menu"
                  initial={{ rotate: 90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: -90, opacity: 0 }}
                  transition={{ duration: 0.18 }}
                >
                  <Menu className="h-5 w-5" />
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="md:hidden bg-white border-b border-border overflow-hidden"
          >
            <div className="px-4 pb-4 pt-2 space-y-1">
              {navLinks.map((link, i) => (
                <motion.a
                  key={link.label}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="block px-3 py-2.5 rounded-lg text-sm font-medium text-foreground/80 hover:bg-secondary transition-colors"
                >
                  {link.label}
                </motion.a>
              ))}
              <div className="pt-3 flex flex-col gap-2 border-t border-border">
                <Link href="/auth/login" className="px-3 py-2.5 rounded-lg text-sm font-medium text-foreground/80 hover:bg-secondary text-center">Sign In</Link>
                <Link href="/auth/register" className="px-3 py-2.5 rounded-xl text-sm font-semibold text-white bg-primary hover:bg-primary/90 text-center shadow-sm">Get Started Free</Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}

// ─── Dashboard Preview (mini mockup) ─────────────────────────────────────────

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
      <div className="hidden sm:flex w-36 flex-shrink-0 border-r border-border bg-white flex-col py-3 gap-0.5 px-2">
        <div className="flex items-center gap-1.5 px-2 py-1.5 mb-2">
          <div className="h-5 w-5 rounded-md bg-primary text-primary-foreground flex items-center justify-center font-bold text-[10px]">M</div>
          <span className="font-bold text-foreground text-xs">SMARTCARE</span>
        </div>
        {[
          { icon: LayoutDashboard, label: "Dashboard", active: true },
          { icon: Calendar, label: "Appointments" },
          { icon: Users, label: "Patients" },
          { icon: Stethoscope, label: "Doctors" },
          { icon: CreditCard, label: "Payment" },
        ].map(({ icon: Icon, label, active }, i) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.6 + i * 0.07, duration: 0.35 }}
            className={cn(
              "flex items-center gap-1.5 rounded-lg px-2 py-1.5",
              active ? "bg-primary text-white font-semibold" : "text-foreground/70"
            )}
          >
            <Icon className={cn("h-3 w-3", active ? "text-white" : "text-muted-foreground")} />
            <span>{label}</span>
          </motion.div>
        ))}
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Mini header */}
        <motion.div
          initial={{ opacity: 0.5 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.55, duration: 0.4 }}
          className="flex items-center justify-between px-4 py-2.5 border-b border-border bg-white"
        >
          <div>
            <div className="font-bold text-foreground text-xs">Dashboard</div>
            <div className="text-muted-foreground text-[10px]">Hello James, welcome back!</div>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-6 w-24 rounded-lg bg-secondary border border-border" />
            <div className="h-6 w-6 rounded-lg bg-secondary border border-border flex items-center justify-center">
              <Bell className="h-3 w-3 text-muted-foreground" />
            </div>
            <div className="h-6 w-6 rounded-lg bg-secondary flex items-center justify-center font-bold text-[9px] text-secondary-foreground">JC</div>
          </div>
        </motion.div>

        <div className="flex-1 p-3 overflow-hidden space-y-3 bg-slate-50/50">
          {/* Stats row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
            {stats.map((s, i) => (
              <motion.div
                key={s.label}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 + i * 0.08, duration: 0.4 }}
                className="bg-white rounded-xl border border-border px-3 py-2 shadow-sm"
              >
                <div className="text-muted-foreground text-[9px] uppercase tracking-wide font-semibold truncate">{s.label}</div>
                <div className="text-foreground font-bold text-sm mt-0.5">{s.value}</div>
                <div className="text-[9px] font-semibold text-emerald-600">{s.change}</div>
              </motion.div>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-2">
            {/* Bar chart */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 1.0, duration: 0.4 }}
              className="col-span-2 bg-white rounded-xl border border-border p-3 shadow-sm"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-semibold text-foreground">Patient by Age</span>
                <span className="text-muted-foreground text-[9px]">This Week</span>
              </div>
              <div className="flex items-end gap-1.5 h-16">
                {bars.map((h, i) => (
                  <div key={i} className="flex-1 flex flex-col items-center gap-0.5">
                    <motion.div
                      className="w-full rounded-t-sm bg-primary/70"
                      initial={{ height: 0 }}
                      animate={{ height: `${(h / 100) * 56}px` }}
                      transition={{ delay: 1.1 + i * 0.06, duration: 0.5, ease: "easeOut" }}
                    />
                    <span className="text-[8px] text-muted-foreground">{days[i]}</span>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Donut */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 1.05, duration: 0.4 }}
              className="bg-white rounded-xl border border-border p-3 shadow-sm flex flex-col items-center justify-center gap-1"
            >
              <div className="relative h-14 w-14">
                <svg viewBox="0 0 56 56" className="h-14 w-14 -rotate-90">
                  <circle cx="28" cy="28" r="20" fill="none" stroke="#e6f8f6" strokeWidth="8" />
                  <motion.circle
                    cx="28" cy="28" r="20" fill="none" stroke="#00BBA7" strokeWidth="8"
                    strokeDasharray="75 50"
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={{ delay: 1.2, duration: 0.8 }}
                  />
                  <circle cx="28" cy="28" r="20" fill="none" stroke="#2d9e92" strokeWidth="8" strokeDasharray="30 95" strokeDashoffset="-75" />
                  <circle cx="28" cy="28" r="20" fill="none" stroke="#a8e6e1" strokeWidth="8" strokeDasharray="20 105" strokeDashoffset="-105" />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-[8px] text-muted-foreground">Patients</span>
                  <span className="font-bold text-[10px] text-foreground">8,340</span>
                </div>
              </div>
              <span className="font-semibold text-foreground text-[10px]">Departments</span>
            </motion.div>
          </div>

          {/* Mini table */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.15, duration: 0.4 }}
            className="bg-white rounded-xl border border-border shadow-sm overflow-hidden"
          >
            <div className="flex items-center justify-between px-3 py-2 border-b border-border/50">
              <span className="font-semibold text-foreground">Patient Appointments</span>
              <span className="text-muted-foreground text-[9px]">This Week</span>
            </div>
            <div>
              {appointments.map((a, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 1.25 + i * 0.07, duration: 0.35 }}
                  className="flex items-center gap-2 px-3 py-1.5 border-b border-border/50 last:border-0"
                >
                  <div className="h-5 w-5 rounded-full bg-secondary flex items-center justify-center text-[8px] font-bold text-secondary-foreground flex-shrink-0">
                    {a.name[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-foreground truncate">{a.name}</div>
                    <div className="text-muted-foreground text-[9px]">{a.dept}</div>
                  </div>
                  <div className="text-foreground/80 font-medium">{a.time}</div>
                  <div
                    className={cn(
                      "px-1.5 py-0.5 rounded-full text-[8px] font-semibold",
                      a.status === "Completed" ? "bg-emerald-50 text-emerald-700" : "bg-secondary text-secondary-foreground"
                    )}
                  >
                    {a.status}
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

// ─── Hero ─────────────────────────────────────────────────────────────────────

function HeroSection() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, 80]);
  const opacity = useTransform(scrollYProgress, [0, 0.6], [1, 0]);

  return (
    <section ref={ref} className="relative pt-28 pb-20 overflow-hidden bg-gradient-to-b from-secondary/50 via-white to-white">
      {/* Grid background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(0,187,167,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,187,167,0.06) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      {/* Animated floating orbs */}
      <motion.div
        aria-hidden="true"
        animate={{ scale: [1, 1.06, 1], opacity: [0.08, 0.13, 0.08] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 w-[800px] h-[800px] rounded-full bg-primary blur-3xl"
      />
      <motion.div
        aria-hidden="true"
        animate={{ scale: [1, 1.1, 1], x: [0, 20, 0] }}
        transition={{ duration: 9, repeat: Infinity, ease: "easeInOut", delay: 2 }}
        className="pointer-events-none absolute top-40 right-0 w-[400px] h-[400px] rounded-full bg-primary/15 blur-2xl"
      />
      <motion.div
        aria-hidden="true"
        animate={{ scale: [1, 1.08, 1], x: [0, -15, 0] }}
        transition={{ duration: 11, repeat: Infinity, ease: "easeInOut", delay: 4 }}
        className="pointer-events-none absolute bottom-20 left-10 w-[300px] h-[300px] rounded-full bg-secondary blur-2xl"
      />

      <motion.div style={{ y, opacity }} className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, y: 16, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: 0.15, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="inline-flex items-center gap-2 rounded-full bg-secondary border border-secondary-foreground/20 px-4 py-1.5 mb-8 text-sm font-medium text-secondary-foreground shadow-sm"
        >
          <motion.span
            animate={{ rotate: [0, 15, -10, 0] }}
            transition={{ duration: 2.5, repeat: Infinity, delay: 1.5 }}
          >
            <Sparkles className="h-3.5 w-3.5 text-primary" />
          </motion.span>
          Trusted by 500+ hospitals worldwide
        </motion.div>

        {/* Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.28, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto max-w-4xl text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-foreground leading-[1.08]"
        >
          The Modern OS for{" "}
          <span className="relative">
            <span className="relative z-10 text-primary">Hospital</span>
            <motion.span
              aria-hidden="true"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ delay: 0.8, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              style={{ originX: 0 }}
              className="absolute bottom-1 left-0 right-0 h-3 bg-secondary -z-10 rounded block"
            />
          </span>{" "}
          Teams
        </motion.h1>

        {/* Subheadline */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.42, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto mt-6 max-w-2xl text-lg sm:text-xl text-foreground/75 leading-relaxed"
        >
          SMARTCARE brings appointments, patient records, doctor schedules, billing, and analytics into one beautifully designed platform — so your team spends more time on care, less on admin.
        </motion.p>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.56, duration: 0.5 }}
          className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-3"
        >
          <motion.div whileHover={{ scale: 1.04, y: -2 }} whileTap={{ scale: 0.97 }}>
            <Link
              href="/auth/register"
              className="group inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl font-semibold text-base text-primary-foreground bg-primary hover:bg-primary/90 shadow-lg shadow-primary/25 transition-colors duration-200"
            >
              Start for Free
              <motion.span
                animate={{ x: [0, 3, 0] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
              >
                <ArrowRight className="h-4 w-4" />
              </motion.span>
            </Link>
          </motion.div>
          <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
            <a
              href="#how-it-works"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl font-semibold text-base text-foreground/80 bg-white border border-border hover:border-primary/40 hover:bg-secondary/40 shadow-sm transition-all duration-200"
            >
              See how it works
            </a>
          </motion.div>
        </motion.div>

        {/* Trust line */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.72, duration: 0.5 }}
          className="mt-4 text-sm text-muted-foreground"
        >
          No credit card required · 14-day free trial · Cancel anytime
        </motion.p>

        {/* Dashboard preview */}
        <motion.div
          initial={{ opacity: 0, y: 40, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: 0.75, duration: 0.8, ease: [0.25, 1, 0.36, 1] }}
          className="mt-16 mx-auto max-w-5xl relative"
        >
          {/* Subtle continuous float */}
          <motion.div
            animate={{ y: -8 }}
            transition={{
              duration: 3,
              repeat: Infinity,
              repeatType: "reverse",
              ease: "easeInOut",
            }}
            style={{ willChange: "transform" }}
          >
            <div className="rounded-2xl border border-border bg-white shadow-2xl shadow-foreground/10 overflow-hidden ring-1 ring-border/50">
              {/* Window chrome */}
              <div className="flex items-center gap-1.5 px-4 py-3 border-b border-border bg-slate-50/60">
                <span className="h-3 w-3 rounded-full bg-rose-400" />
                <span className="h-3 w-3 rounded-full bg-amber-400" />
                <span className="h-3 w-3 rounded-full bg-emerald-400" />
                <div className="mx-auto flex items-center gap-2 rounded-md bg-white border border-border px-3 py-1 text-xs text-muted-foreground">
                  <Lock className="h-3 w-3" />
                  app.smartcare.com/dashboard
                </div>
              </div>
              <DashboardPreview />
            </div>
          </motion.div>

          {/* Live badge */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.5, duration: 0.4 }}
            className="mt-4 flex items-center justify-center gap-2 text-sm font-medium text-foreground/80"
          >
            <motion.span
              animate={{ scale: [1, 1.4, 1], opacity: [1, 0.5, 1] }}
              transition={{ duration: 1.8, repeat: Infinity }}
              className="flex h-2 w-2 rounded-full bg-emerald-500 ring-2 ring-emerald-500/30"
            />
            Live data, real-time updates
          </motion.div>
        </motion.div>
      </motion.div>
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
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });

  return (
    <section ref={ref} className="py-14 border-y border-border bg-secondary/30 overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.p
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ duration: 0.5 }}
          className="text-center text-sm font-medium text-muted-foreground mb-8 tracking-wide uppercase"
        >
          Trusted by leading healthcare organizations
        </motion.p>
        <motion.div
          initial="hidden"
          animate={inView ? "show" : "hidden"}
          variants={stagger(0.07)}
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-6 items-center"
        >
          {brandLogos.map((name) => (
            <motion.div
              key={name}
              variants={fadeIn}
              whileHover={{ scale: 1.08 }}
              className="flex items-center justify-center"
            >
              <div className="flex items-center gap-2 text-muted-foreground/60 hover:text-primary transition-colors cursor-default">
                <Heart className="h-4 w-4 flex-shrink-0" />
                <span className="text-xs font-semibold whitespace-nowrap">{name}</span>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

// ─── Stats ────────────────────────────────────────────────────────────────────

const impactStats = [
  { num: 500, suffix: "+", label: "Hospitals Using SMARTCARE", icon: Globe },
  { num: 2400, suffix: "+", label: "Patients Managed", icon: Users },
  { num: 99.9, suffix: "%", label: "Uptime SLA", icon: Shield },
  { num: 40, suffix: "%", label: "Reduction in Admin Work", icon: TrendingUp },
];

function StatsSection() {
  return (
    <section className="py-20 bg-gradient-to-r from-[#008779] to-[#00BBA7] relative overflow-hidden">
      {/* Subtle moving shimmer */}
      <motion.div
        aria-hidden="true"
        animate={{ x: ["-100%", "200%"] }}
        transition={{ duration: 8, repeat: Infinity, ease: "linear", repeatDelay: 4 }}
        className="pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/10 to-transparent skew-x-12"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <StaggerContainer className="grid grid-cols-2 lg:grid-cols-4 gap-8">
          {impactStats.map(({ num, suffix, label, icon: Icon }) => (
            <motion.div key={label} variants={fadeUp} className="text-center">
              <motion.div
                className="flex justify-center mb-3"
                whileHover={{ scale: 1.1 }}
              >
                <div className="h-10 w-10 rounded-xl bg-white/15 flex items-center justify-center">
                  <Icon className="h-5 w-5 text-white" />
                </div>
              </motion.div>
              <div className="text-4xl font-bold text-white mb-1">
                {suffix === "%" && num === 99.9 ? "99.9%" : (
                  <><AnimatedCounter value={num} />{suffix}</>
                )}
              </div>
              <div className="text-sm text-teal-100 font-medium">{label}</div>
            </motion.div>
          ))}
        </StaggerContainer>
      </div>
    </section>
  );
}

// ─── Features ─────────────────────────────────────────────────────────────────

const features = [
  { icon: Calendar, title: "Smart Appointment Scheduling", description: "Drag-and-drop scheduling with conflict detection, automated reminders, and real-time availability across all departments.", color: "bg-secondary border-secondary-foreground/20", iconColor: "text-secondary-foreground", iconBg: "bg-secondary" },
  { icon: Users, title: "Patient Record Management", description: "Centralized, HIPAA-compliant patient profiles with medical history, prescriptions, lab results, and care plans.", color: "bg-emerald-50 border-emerald-200", iconColor: "text-emerald-600", iconBg: "bg-emerald-100" },
  { icon: Stethoscope, title: "Doctor & Staff Scheduling", description: "Manage physician rosters, shift schedules, on-call assignments, and department availability with one click.", color: "bg-violet-50 border-violet-200", iconColor: "text-violet-600", iconBg: "bg-violet-100" },
  { icon: BarChart3, title: "Revenue & Analytics", description: "Real-time financial dashboards tracking income, expenses, billing status, and department-level performance.", color: "bg-amber-50 border-amber-200", iconColor: "text-amber-600", iconBg: "bg-amber-100" },
  { icon: Bell, title: "Smart Notifications", description: "Automated alerts for appointments, lab results, medication stock, and critical patient updates across devices.", color: "bg-rose-50 border-rose-200", iconColor: "text-rose-600", iconBg: "bg-rose-100" },
  { icon: Shield, title: "Enterprise Security", description: "HIPAA & GDPR compliant with role-based access, end-to-end encryption, audit logs, and 2FA authentication.", color: "bg-sky-50 border-sky-200", iconColor: "text-sky-600", iconBg: "bg-sky-100" },
  { icon: MessageSquare, title: "Internal Messaging", description: "Secure, real-time team communication between doctors, nurses, and admin staff — no more sticky notes.", color: "bg-secondary border-secondary-foreground/20", iconColor: "text-secondary-foreground", iconBg: "bg-secondary" },
  { icon: Activity, title: "Live Activity Feed", description: "Track every system event in real time — admissions, discharges, prescriptions, and billing changes.", color: "bg-teal-50 border-teal-200", iconColor: "text-teal-600", iconBg: "bg-teal-100" },
  { icon: Zap, title: "Workflow Automation", description: "Automate repetitive tasks like discharge summaries, invoice generation, and follow-up scheduling.", color: "bg-orange-50 border-orange-200", iconColor: "text-orange-600", iconBg: "bg-orange-100" },
];

function FeaturesSection() {
  const headerRef = useRef(null);
  const headerInView = useInView(headerRef, { once: true, margin: "-60px" });

  return (
    <section id="features" className="py-24 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          ref={headerRef}
          initial="hidden"
          animate={headerInView ? "show" : "hidden"}
          variants={stagger(0.12)}
          className="text-center mb-16"
        >
          <motion.div variants={fadeUp} className="inline-flex items-center gap-2 rounded-full bg-secondary border border-secondary-foreground/20 px-4 py-1.5 mb-4 text-sm font-medium text-secondary-foreground">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            Everything you need
          </motion.div>
          <motion.h2 variants={fadeUp} className="text-4xl sm:text-5xl font-bold text-foreground tracking-tight">
            Built for every role<br className="hidden sm:block" /> in your hospital
          </motion.h2>
          <motion.p variants={fadeUp} className="mt-4 max-w-2xl mx-auto text-lg text-foreground/70">
            From the front desk to the operating room — SMARTCARE handles the complexity so your team can focus on patient care.
          </motion.p>
        </motion.div>

        {/* Grid */}
        <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5" delayChildren={0.06}>
          {features.map(({ icon: Icon, title, description, color, iconColor }) => (
            <motion.div
              key={title}
              variants={scaleIn}
              whileHover={{
                y: -6,
                boxShadow: "0 20px 40px -12px rgba(0, 187, 167, 0.12)",
                borderColor: "rgba(0, 187, 167, 0.5)",
              }}
              className="group relative rounded-2xl border border-border bg-white p-6 cursor-default transition-colors duration-200"
            >
              <motion.div
                whileHover={{ scale: 1.1, rotate: 6 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                className={cn("inline-flex h-11 w-11 items-center justify-center rounded-xl border", color, "mb-4")}
              >
                <Icon className={cn("h-5 w-5", iconColor)} />
              </motion.div>
              <h3 className="font-bold text-foreground mb-2 text-base">{title}</h3>
              <p className="text-sm text-foreground/70 leading-relaxed">{description}</p>
              <motion.div
                initial={{ opacity: 0, x: -4 }}
                whileHover={{ opacity: 1, x: 0 }}
                className="mt-4 flex items-center gap-1 text-sm font-medium text-primary"
              >
                Learn more <ChevronRight className="h-3.5 w-3.5" />
              </motion.div>
            </motion.div>
          ))}
        </StaggerContainer>
      </div>
    </section>
  );
}

// ─── How it Works ─────────────────────────────────────────────────────────────

const steps = [
  { step: "01", title: "Set Up Your Hospital", description: "Onboard your institution in minutes. Import existing patient records, configure departments, and add your team." },
  { step: "02", title: "Customize Your Workflows", description: "Tailor appointment flows, notification rules, billing templates, and role permissions to match how your hospital works." },
  { step: "03", title: "Go Live in Days", description: "Our team handles migration and training. Most hospitals are fully live within 5 business days — with zero downtime." },
  { step: "04", title: "Scale with Confidence", description: "Add new departments, staff, and locations as you grow. SMARTCARE scales from a single clinic to a multi-campus network." },
];

function HowItWorksSection() {
  const headerRef = useRef(null);
  const headerInView = useInView(headerRef, { once: true, margin: "-60px" });

  return (
    <section id="how-it-works" className="py-24 bg-gradient-to-b from-secondary/40 to-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          ref={headerRef}
          initial="hidden"
          animate={headerInView ? "show" : "hidden"}
          variants={stagger(0.12)}
          className="text-center mb-16"
        >
          <motion.div variants={fadeUp} className="inline-flex items-center gap-2 rounded-full bg-secondary border border-secondary-foreground/20 px-4 py-1.5 mb-4 text-sm font-medium text-secondary-foreground">
            <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
            Simple onboarding
          </motion.div>
          <motion.h2 variants={fadeUp} className="text-4xl sm:text-5xl font-bold text-foreground tracking-tight">
            Up and running in days,<br className="hidden sm:block" /> not months
          </motion.h2>
          <motion.p variants={fadeUp} className="mt-4 max-w-xl mx-auto text-lg text-foreground/70">
            We know switching systems is daunting. That's why we've made SMARTCARE's onboarding the smoothest in healthcare IT.
          </motion.p>
        </motion.div>

        <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6" delayChildren={0.1}>
          {steps.map(({ step, title, description }, index) => (
            <motion.div key={step} variants={fadeUp} className="relative">
              {/* Connector */}
              {index < steps.length - 1 && (
                <div
                  aria-hidden="true"
                  className="hidden lg:block absolute top-7 left-full w-full h-px bg-gradient-to-r from-border to-transparent z-0"
                />
              )}
              <motion.div
                whileHover={{ y: -4, boxShadow: "0 16px 32px -8px rgba(0, 187, 167, 0.1)" }}
                className="relative z-10 bg-white rounded-2xl border border-border p-6 h-full shadow-sm transition-colors duration-200"
              >
                <motion.div
                  whileHover={{ scale: 1.08, rotate: -4 }}
                  transition={{ type: "spring", stiffness: 300, damping: 18 }}
                  className="flex items-center justify-center h-12 w-12 rounded-2xl bg-primary text-primary-foreground font-bold text-sm mb-5 shadow-md shadow-primary/30"
                >
                  {step}
                </motion.div>
                <h3 className="font-bold text-foreground mb-2 text-base">{title}</h3>
                <p className="text-sm text-foreground/70 leading-relaxed">{description}</p>
              </motion.div>
            </motion.div>
          ))}
        </StaggerContainer>
      </div>
    </section>
  );
}

// ─── Pricing ──────────────────────────────────────────────────────────────────

const plans = [
  {
    name: "Starter", price: "$199", period: "/month",
    description: "Perfect for small clinics and independent practices.",
    features: ["Up to 3 departments", "10 staff accounts", "Appointment scheduling", "Patient records", "Basic analytics", "Email support"],
    cta: "Start Free Trial", highlight: false, badge: undefined as string | undefined,
  },
  {
    name: "Professional", price: "$599", period: "/month",
    description: "For growing hospitals that need advanced tools and integrations.",
    features: ["Unlimited departments", "50 staff accounts", "Everything in Starter", "Revenue & billing module", "Advanced analytics", "Inventory management", "Priority support", "API access"],
    cta: "Start Free Trial", highlight: true, badge: "Most Popular",
  },
  {
    name: "Enterprise", price: "Custom", period: "",
    description: "For multi-campus hospital networks with complex requirements.",
    features: ["Unlimited everything", "Custom integrations", "Dedicated success manager", "On-premise deployment option", "Custom SLA", "Training & onboarding", "24/7 phone support"],
    cta: "Contact Sales", highlight: false, badge: undefined as string | undefined,
  },
];

function PricingSection() {
  const headerRef = useRef(null);
  const headerInView = useInView(headerRef, { once: true, margin: "-60px" });

  return (
    <section id="pricing" className="py-24 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          ref={headerRef}
          initial="hidden"
          animate={headerInView ? "show" : "hidden"}
          variants={stagger(0.12)}
          className="text-center mb-16"
        >
          <motion.div variants={fadeUp} className="inline-flex items-center gap-2 rounded-full bg-secondary border border-secondary-foreground/20 px-4 py-1.5 mb-4 text-sm font-medium text-secondary-foreground">
            <CreditCard className="h-3.5 w-3.5 text-primary" />
            Transparent pricing
          </motion.div>
          <motion.h2 variants={fadeUp} className="text-4xl sm:text-5xl font-bold text-foreground tracking-tight">
            Plans for every<br className="hidden sm:block" /> hospital size
          </motion.h2>
          <motion.p variants={fadeUp} className="mt-4 max-w-xl mx-auto text-lg text-foreground/70">
            All plans include a 14-day free trial with full feature access. No credit card required.
          </motion.p>
        </motion.div>

        <StaggerContainer className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch" delayChildren={0.1}>
          {plans.map(({ name, price, period, description, features, cta, highlight, badge }, i) => (
            <motion.div
              key={name}
              variants={fadeUp}
              whileHover={
                highlight
                  ? { scale: 1.02 }
                  : { y: -4, boxShadow: "0 16px 40px -12px rgba(0, 187, 167, 0.1)" }
              }
              transition={{ type: "spring", stiffness: 280, damping: 22 }}
              className={cn(
                "relative rounded-2xl p-8 flex flex-col",
                highlight
                  ? "bg-gradient-to-b from-[#009a89] to-[#008779] text-white shadow-2xl shadow-primary/25 ring-2 ring-primary"
                  : "bg-white border border-border shadow-sm"
              )}
            >
              {badge && (
                <motion.div
                  initial={{ scale: 0, y: -8 }}
                  animate={{ scale: 1, y: 0 }}
                  transition={{ delay: 0.3 + i * 0.1, type: "spring", stiffness: 300 }}
                  className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-primary text-white text-xs font-bold px-4 py-1 rounded-full shadow-md"
                >
                  {badge}
                </motion.div>
              )}
              <div className="mb-6">
                <h3 className={cn("font-bold text-lg mb-1", highlight ? "text-white" : "text-foreground")}>{name}</h3>
                <p className={cn("text-sm mb-4 leading-relaxed", highlight ? "text-teal-100" : "text-foreground/70")}>{description}</p>
                <div className="flex items-end gap-1">
                  <span className={cn("text-4xl font-bold", highlight ? "text-white" : "text-foreground")}>{price}</span>
                  {period && <span className={cn("text-sm pb-1 font-medium", highlight ? "text-teal-100" : "text-muted-foreground")}>{period}</span>}
                </div>
              </div>
              <ul className="space-y-3 mb-8 flex-1">
                {features.map((f, fi) => (
                  <motion.li
                    key={f}
                    initial={{ opacity: 0, x: -8 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: fi * 0.04 }}
                    className="flex items-start gap-2.5"
                  >
                    <CheckCircle2 className={cn("h-4 w-4 flex-shrink-0 mt-0.5", highlight ? "text-teal-200" : "text-primary")} />
                    <span className={cn("text-sm", highlight ? "text-white" : "text-foreground/80")}>{f}</span>
                  </motion.li>
                ))}
              </ul>
              <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                <Link
                  href={cta === "Contact Sales" ? "/#contact" : "/auth/register"}
                  className={cn(
                    "block text-center px-6 py-3 rounded-xl font-semibold text-sm transition-all duration-200",
                    highlight
                      ? "bg-white text-secondary-foreground hover:bg-secondary shadow-md"
                      : "bg-primary text-white hover:bg-primary/90 shadow-sm shadow-primary/20"
                  )}
                >
                  {cta}
                </Link>
              </motion.div>
            </motion.div>
          ))}
        </StaggerContainer>
      </div>
    </section>
  );
}

// ─── Testimonials ─────────────────────────────────────────────────────────────

const testimonials = [
  { name: "Dr. Sarah Chen", role: "CMO, Pacific Medical Center", initials: "SC", color: "bg-secondary text-secondary-foreground", rating: 5, quote: "SMARTCARE transformed how we manage 200+ appointments daily. The scheduling conflicts we used to deal with every week? Gone. Our admin staff reclaimed hours every day." },
  { name: "James Okafor", role: "CFO, Metro Health Network", initials: "JO", color: "bg-emerald-100 text-emerald-700", rating: 5, quote: "The billing and revenue module alone paid for itself within 3 months. We reduced billing errors by 78% and our collections improved significantly." },
  { name: "Maria Santos", role: "Director of Nursing, City General", initials: "MS", color: "bg-violet-100 text-violet-700", rating: 5, quote: "Our nurses love the shift scheduling feature. It used to take our scheduling coordinator 8 hours a week — now it takes 30 minutes. That time goes back to patient care." },
  { name: "Dr. Aleksei Petrov", role: "Head of Cardiology, Sunrise Clinic", initials: "AP", color: "bg-rose-100 text-rose-700", rating: 5, quote: "Having patient history, lab results, and appointment notes in one place has genuinely made me a better doctor. I'm more prepared for every consultation." },
  { name: "Linda Park", role: "IT Director, Northside Healthcare", initials: "LP", color: "bg-amber-100 text-amber-700", rating: 5, quote: "Implementation was surprisingly smooth. The SMARTCARE team handled our data migration and had us live in 4 days. Security audits were a breeze with their compliance toolkit." },
  { name: "Dr. Rahul Mehta", role: "CEO, Bay Area Hospital Group", initials: "RM", color: "bg-sky-100 text-sky-700", rating: 5, quote: "We evaluated 6 platforms before choosing SMARTCARE. The depth of features combined with the clean UI put them in a league of their own. Worth every penny." },
];

function TestimonialsSection() {
  const headerRef = useRef(null);
  const headerInView = useInView(headerRef, { once: true, margin: "-60px" });

  return (
    <section id="testimonials" className="py-24 bg-gradient-to-b from-secondary/40 to-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          ref={headerRef}
          initial="hidden"
          animate={headerInView ? "show" : "hidden"}
          variants={stagger(0.12)}
          className="text-center mb-16"
        >
          <motion.div variants={fadeUp} className="inline-flex items-center gap-2 rounded-full bg-secondary border border-secondary-foreground/20 px-4 py-1.5 mb-4 text-sm font-medium text-secondary-foreground">
            <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />
            Customer stories
          </motion.div>
          <motion.h2 variants={fadeUp} className="text-4xl sm:text-5xl font-bold text-foreground tracking-tight">
            Loved by healthcare<br className="hidden sm:block" /> teams everywhere
          </motion.h2>
          <motion.p variants={fadeUp} className="mt-4 max-w-xl mx-auto text-lg text-foreground/70">
            Don't take our word for it — here's what hospital leaders say after switching to SMARTCARE.
          </motion.p>
        </motion.div>

        <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5" delayChildren={0.07}>
          {testimonials.map(({ name, role, initials, color, rating, quote }) => (
            <motion.div
              key={name}
              variants={scaleIn}
              whileHover={{ y: -5, boxShadow: "0 20px 40px -12px rgba(0, 187, 167, 0.1)" }}
              className="bg-white rounded-2xl border border-border p-6 shadow-sm flex flex-col gap-4 cursor-default"
            >
              <div className="flex gap-0.5">
                {Array.from({ length: rating }).map((_, i) => (
                  <motion.span
                    key={i}
                    initial={{ opacity: 0, scale: 0 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.06, type: "spring", stiffness: 300 }}
                  >
                    <Star className="h-4 w-4 text-amber-400 fill-amber-400" />
                  </motion.span>
                ))}
              </div>
              <p className="text-sm text-foreground/80 leading-relaxed flex-1">"{quote}"</p>
              <div className="flex items-center gap-3 pt-2 border-t border-border/50">
                <motion.div
                  whileHover={{ scale: 1.1 }}
                  className={cn("h-9 w-9 rounded-xl flex items-center justify-center text-xs font-bold", color)}
                >
                  {initials}
                </motion.div>
                <div>
                  <div className="font-semibold text-foreground text-sm">{name}</div>
                  <div className="text-xs text-muted-foreground">{role}</div>
                </div>
              </div>
            </motion.div>
          ))}
        </StaggerContainer>
      </div>
    </section>
  );
}

// ─── FAQ ──────────────────────────────────────────────────────────────────────

const faqs = [
  { q: "How long does it take to get started?", a: "Most hospitals are fully operational on SMARTCARE within 3–5 business days. Our team handles data migration, system configuration, and staff training — all included in your plan." },
  { q: "Is SMARTCARE HIPAA and GDPR compliant?", a: "Absolutely. SMARTCARE is designed from the ground up for healthcare compliance. We provide Business Associate Agreements (BAA), end-to-end encryption, role-based access controls, and full audit trails." },
  { q: "Can I migrate data from my existing system?", a: "Yes. We support data import from all major hospital information systems (HIS), EMR/EHR platforms, and CSV exports. Our migration team handles the process for you." },
  { q: "What kind of support is included?", a: "Starter plans include email support with 24-hour response times. Professional plans include priority support with 4-hour response. Enterprise plans include a dedicated success manager and 24/7 phone support." },
  { q: "Can we self-host SMARTCARE?", a: "On-premise deployment is available on Enterprise plans. Most hospitals choose our cloud-hosted option for simplicity, automatic updates, and our 99.9% uptime SLA." },
  { q: "Is there a free trial?", a: "Yes — all plans include a 14-day free trial with full feature access. No credit card required. You can invite your team and try every module before deciding." },
];

function FAQSection() {
  const [open, setOpen] = useState<number | null>(null);
  const headerRef = useRef(null);
  const headerInView = useInView(headerRef, { once: true, margin: "-60px" });

  return (
    <section id="faq" className="py-24 bg-white">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <motion.div
          ref={headerRef}
          initial="hidden"
          animate={headerInView ? "show" : "hidden"}
          variants={stagger(0.12)}
          className="text-center mb-16"
        >
          <motion.h2 variants={fadeUp} className="text-4xl sm:text-5xl font-bold text-foreground tracking-tight">
            Frequently asked<br className="hidden sm:block" /> questions
          </motion.h2>
          <motion.p variants={fadeUp} className="mt-4 text-lg text-foreground/70">
            Everything you need to know about SMARTCARE.
          </motion.p>
        </motion.div>

        <StaggerContainer className="space-y-3" delayChildren={0.08}>
          {faqs.map(({ q, a }, i) => (
            <motion.div
              key={i}
              variants={fadeUp}
              className={cn(
                "rounded-2xl border transition-colors duration-200 overflow-hidden",
                open === i ? "border-primary/40 bg-secondary/60 shadow-sm" : "border-border bg-white hover:border-primary/30"
              )}
            >
              <button
                className="flex w-full items-center justify-between px-6 py-4 text-left"
                onClick={() => setOpen(open === i ? null : i)}
                aria-expanded={open === i}
              >
                <span className="font-semibold text-foreground text-sm pr-4">{q}</span>
                <motion.span
                  animate={{ rotate: open === i ? 45 : 0 }}
                  transition={{ duration: 0.2 }}
                  className="flex-shrink-0 flex h-6 w-6 items-center justify-center rounded-lg bg-secondary text-secondary-foreground"
                >
                  <Plus className="h-3.5 w-3.5" />
                </motion.span>
              </button>
              <AnimatePresence initial={false}>
                {open === i && (
                  <motion.div
                    key="answer"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <div className="px-6 pb-5">
                      <p className="text-sm text-foreground/80 leading-relaxed">{a}</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </StaggerContainer>
      </div>
    </section>
  );
}

// ─── CTA Banner ───────────────────────────────────────────────────────────────

function CTASection() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section ref={ref} className="py-24 bg-[#1a2332] relative overflow-hidden text-white">
      {/* Radial glow */}
      <motion.div
        aria-hidden="true"
        animate={{ scale: [1, 1.08, 1] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute inset-0"
        style={{ backgroundImage: "radial-gradient(ellipse 60% 60% at 50% 50%, rgba(0,187,167,0.2) 0%, transparent 70%)" }}
      />
      {/* Grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: "linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      <motion.div
        initial="hidden"
        animate={inView ? "show" : "hidden"}
        variants={stagger(0.14)}
        className="relative mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center"
      >
        <motion.div variants={fadeUp} className="inline-flex items-center gap-2 rounded-full bg-slate-800/80 border border-slate-700 px-4 py-1.5 mb-8 text-sm font-medium text-teal-300">
          <HeartPulse className="h-3.5 w-3.5 text-rose-400" />
          Healthcare, reimagined
        </motion.div>

        <motion.h2 variants={fadeUp} className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white tracking-tight leading-tight mb-6">
          Your hospital deserves<br className="hidden sm:block" /> better software
        </motion.h2>

        <motion.p variants={fadeUp} className="text-lg sm:text-xl text-slate-300/90 max-w-2xl mx-auto mb-10 leading-relaxed">
          Join 500+ hospitals that have switched to SMARTCARE. Start your 14-day free trial today — no credit card, no commitment.
        </motion.p>

        <motion.div variants={fadeUp} className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <motion.div whileHover={{ scale: 1.04, y: -2 }} whileTap={{ scale: 0.97 }}>
            <Link
              href="/auth/register"
              className="group inline-flex items-center gap-2 px-8 py-4 rounded-2xl font-bold text-base text-[#1a2332] bg-white hover:bg-slate-100 shadow-lg transition-colors duration-200"
            >
              Start for Free — 14 days
              <motion.span animate={{ x: [0, 3, 0] }} transition={{ duration: 1.8, repeat: Infinity }}>
                <ArrowRight className="h-4 w-4" />
              </motion.span>
            </Link>
          </motion.div>
          <motion.a
            href="#pricing"
            whileHover={{ scale: 1.03 }}
            className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl font-bold text-base text-white border border-slate-700 hover:border-primary/50 hover:bg-slate-800/50 transition-all duration-200"
          >
            View Pricing
          </motion.a>
        </motion.div>
      </motion.div>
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
    <footer className="bg-white border-t border-border">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="flex items-center gap-2.5 mb-4 group">
              <motion.div
                whileHover={{ scale: 1.08, rotate: 3 }}
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-white font-bold text-base shadow-md shadow-primary/30"
              >
                S
              </motion.div>
              <span className="font-bold text-xl text-foreground tracking-tight">SMARTCARE</span>
            </Link>
            <p className="text-sm text-foreground/70 leading-relaxed">
              The modern hospital management platform trusted by healthcare teams worldwide.
            </p>
          </div>
          {Object.entries(footerLinks).map(([category, links]) => (
            <div key={category}>
              <h4 className="font-bold text-foreground text-sm mb-4">{category}</h4>
              <ul className="space-y-2.5">
                {links.map((link) => (
                  <li key={link}>
                    <a href="#" className="text-sm text-foreground/70 hover:text-foreground transition-colors">
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 pt-6 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">© {new Date().getFullYear()} SMARTCARE. All rights reserved.</p>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <motion.span
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
            >
              <HeartPulse className="h-4 w-4 text-rose-400" />
            </motion.span>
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
