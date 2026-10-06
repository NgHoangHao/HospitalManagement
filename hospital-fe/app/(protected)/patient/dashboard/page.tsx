"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  CalendarPlus,
  Users,
  CreditCard,
  FileText,
  MessageSquare,
  Clock,
  MapPin,
  ChevronRight,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Stethoscope,
  Heart,
  Star,
  ArrowRight,
  Calendar as CalendarIcon,
  Activity,
  QrCode,
  TrendingUp,
} from "lucide-react";
import { patientService } from "@/features/patient/services/patientService";
import { PatientProfile, Appointment, QueueTicket, Doctor, Invoice } from "@/features/patient/types";

export default function PatientDashboardPage() {
  const [profile, setProfile] = useState<PatientProfile | null>(null);
  const [queueTicket, setQueueTicket] = useState<QueueTicket | null>(null);
  const [upcomingAppointment, setUpcomingAppointment] = useState<Appointment | null>(null);
  const [pendingInvoice, setPendingInvoice] = useState<Invoice | null>(null);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [prof, queue, apts, invs, docs] = await Promise.all([
          patientService.getProfile(),
          patientService.getQueueTicket(),
          patientService.getAppointments(),
          patientService.getInvoices(),
          patientService.getDoctors(),
        ]);
        setProfile(prof);
        setQueueTicket(queue);
        const upcoming = apts.find((a) => a.status === "UPCOMING");
        setUpcomingAppointment(upcoming || null);
        const pending = invs.find((i) => i.status === "PENDING");
        setPendingInvoice(pending || null);
        setDoctors(docs.slice(0, 4));
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  return (
    <div className="space-y-6">
      {/* 1. TOP STAT CARDS (Matching Admin Dashboard style exactly) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Live Queue Ticket */}
        <div className="rounded-2xl border border-border bg-card p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-xl bg-secondary text-primary flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            {queueTicket ? (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-50 text-rose-600 border border-rose-200 animate-pulse">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-600" />
                Live Today
              </span>
            ) : (
              <span className="text-[10px] font-semibold text-muted-foreground">No Ticket</span>
            )}
          </div>
          <div className="mt-3">
            <p className="text-xs text-muted-foreground font-medium">Your Queue Number</p>
            <h3 className="text-2xl font-black text-foreground mt-0.5">
              {queueTicket ? queueTicket.ticketNumber : "—"}
            </h3>
            <p className="text-xs text-primary font-semibold mt-1 flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>{queueTicket ? `Now Serving: ${queueTicket.currentServing}` : "Ready for next appointment"}</span>
            </p>
          </div>
        </div>

        {/* Card 2: Upcoming Appointments */}
        <div className="rounded-2xl border border-border bg-card p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-xl bg-secondary text-primary flex items-center justify-center">
              <CalendarIcon className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground">
              Schedule
            </span>
          </div>
          <div className="mt-3">
            <p className="text-xs text-muted-foreground font-medium">Upcoming Appointment</p>
            <h3 className="text-2xl font-black text-foreground mt-0.5">
              {upcomingAppointment ? "1 Appointment" : "0 Appointments"}
            </h3>
            <p className="text-xs text-muted-foreground mt-1 truncate">
              {upcomingAppointment ? `${upcomingAppointment.timeSlot} • ${upcomingAppointment.departmentName}` : "No upcoming visits"}
            </p>
          </div>
        </div>

        {/* Card 3: Pending Invoices */}
        <div className="rounded-2xl border border-border bg-card p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <CreditCard className="w-5 h-5" />
            </div>
            {pendingInvoice ? (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                Awaiting VietQR
              </span>
            ) : (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                Settled
              </span>
            )}
          </div>
          <div className="mt-3">
            <p className="text-xs text-muted-foreground font-medium">Pending Hospital Bill</p>
            <h3 className={`text-2xl font-black mt-0.5 ${pendingInvoice ? "text-rose-600" : "text-foreground"}`}>
              {pendingInvoice ? `${pendingInvoice.totalAmount.toLocaleString("en-US")} VND` : "0 VND"}
            </h3>
            <p className="text-xs text-muted-foreground mt-1 truncate">
              {pendingInvoice ? "Pharmacy & Diagnostics" : "No outstanding fees"}
            </p>
          </div>
        </div>

        {/* Card 4: Assigned Doctor */}
        <div className="rounded-2xl border border-border bg-card p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-xl bg-secondary text-primary flex items-center justify-center">
              <Stethoscope className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
              On Duty
            </span>
          </div>
          <div className="mt-3">
            <p className="text-xs text-muted-foreground font-medium">Attending Specialist</p>
            <h3 className="text-base font-bold text-foreground mt-0.5 truncate">
              {upcomingAppointment ? upcomingAppointment.doctorName : "Dr. Marcus Vance"}
            </h3>
            <p className="text-xs text-primary font-medium mt-1">
              {upcomingAppointment ? upcomingAppointment.roomNumber : "Room 204 (Wing A)"}
            </p>
          </div>
        </div>
      </div>

      {/* 2. MAIN 2-COLUMN SECTION (Matching Dashboard: Left Content & Right Widgets) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* LEFT 2 COLUMNS: Queue Banner, Quick Actions & Doctors */}
        <div className="lg:col-span-2 space-y-6">
          {/* Live Queue Banner (if user has active ticket) */}
          {queueTicket && (
            <div className="rounded-2xl border border-primary/40 bg-gradient-to-br from-secondary/80 to-card p-5 shadow-xs relative overflow-hidden">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-md bg-primary text-primary-foreground font-bold text-xs uppercase tracking-wider">
                      {queueTicket.departmentName}
                    </span>
                    <span className="text-xs text-muted-foreground font-semibold">
                      {queueTicket.roomNumber} ({queueTicket.floor})
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-foreground mt-1">
                    Doctor: {queueTicket.doctorName}
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Now serving ticket: <strong className="text-foreground">{queueTicket.currentServing}</strong> • Ahead: <strong className="text-primary">{queueTicket.patientsAhead} patients</strong> (~{queueTicket.estimatedWaitMinutes} mins)
                  </p>
                </div>

                <div className="flex sm:flex-col items-center sm:items-end justify-between border-t sm:border-t-0 pt-3 sm:pt-0 border-border">
                  <div className="text-left sm:text-right">
                    <span className="text-[11px] text-muted-foreground block">Your Ticket</span>
                    <span className="text-3xl sm:text-4xl font-black text-primary tracking-tight font-mono">
                      {queueTicket.ticketNumber}
                    </span>
                  </div>
                  <Link
                    href="/patient/queue"
                    className="mt-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground font-bold text-xs hover:bg-primary/90 transition-colors shadow-xs"
                  >
                    View Live Queue
                  </Link>
                </div>
              </div>
            </div>
          )}

          {/* Pending Invoice Quick Payment Callout */}
          {pendingInvoice && (
            <div className="rounded-2xl border border-amber-300 bg-amber-50/50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2.5">
                <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0" />
                <div>
                  <span className="font-bold text-slate-900 block">{pendingInvoice.title}</span>
                  <span className="text-slate-500">Outpatient settlement due: <strong className="text-rose-600 text-sm">{pendingInvoice.totalAmount.toLocaleString("en-US")} VND</strong></span>
                </div>
              </div>
              <Link
                href={`/patient/billing/${pendingInvoice.id}`}
                className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-xs whitespace-nowrap"
              >
                <QrCode className="w-3.5 h-3.5" />
                <span>Scan VietQR Now</span>
              </Link>
            </div>
          )}

          {/* Quick Actions Grid (6 items) */}
          <div className="rounded-2xl border border-border bg-card p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-foreground">Quick Services & Portals</h2>
              <span className="text-xs text-muted-foreground">Available 24/7</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                { href: "/patient/appointments/booking", label: "Book Appointment", desc: "Select specialty & doctor", icon: CalendarPlus },
                { href: "/patient/queue", label: "Live Queue Board", desc: "Real-time ticket caller", icon: Users, badge: "Live" },
                { href: "/patient/billing", label: "Billing & Invoices", desc: "Two-phase payments", icon: CreditCard },
                { href: "/patient/records", label: "Medical Records", desc: "Prescriptions & lab results", icon: FileText },
                { href: "/patient/chat", label: "Doctor Consult", desc: "Post-visit messaging", icon: MessageSquare },
                { href: "/patient/profile", label: "Health Profile", desc: "National ID & insurance", icon: ShieldCheck },
              ].map((act) => {
                const Icon = act.icon;
                return (
                  <Link
                    key={act.href}
                    href={act.href}
                    className="p-3.5 rounded-xl border border-border bg-card hover:bg-muted/40 hover:border-primary/50 transition-all flex flex-col justify-between group"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="w-8 h-8 rounded-lg bg-secondary text-primary flex items-center justify-center group-hover:scale-105 transition-transform">
                        <Icon className="w-4 h-4" />
                      </div>
                      {act.badge && (
                        <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-rose-500 text-white animate-pulse">
                          {act.badge}
                        </span>
                      )}
                    </div>
                    <div>
                      <h4 className="font-bold text-foreground text-xs group-hover:text-primary transition-colors">
                        {act.label}
                      </h4>
                      <p className="text-[10px] text-muted-foreground truncate">{act.desc}</p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Recommended Doctors Grid */}
          <div className="rounded-2xl border border-border bg-card p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-foreground">Medical Specialists Team</h2>
              <Link
                href="/patient/appointments/booking"
                className="text-xs text-primary font-semibold hover:underline flex items-center gap-1"
              >
                <span>View all available slots</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {doctors.map((doc) => (
                <div
                  key={doc.id}
                  className="rounded-xl border border-border bg-card p-3.5 hover:border-primary/50 transition-all flex items-start gap-3 justify-between"
                >
                  <img
                    src={doc.avatar}
                    alt={doc.name}
                    className="w-12 h-12 rounded-xl object-cover border border-border flex-shrink-0"
                  />
                  <div className="space-y-0.5 flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-primary bg-secondary px-1.5 py-0.2 rounded">
                        {doc.departmentName}
                      </span>
                      <div className="flex items-center gap-1 text-[11px] font-bold text-amber-500">
                        <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                        <span>{doc.rating}</span>
                      </div>
                    </div>
                    <h4 className="font-bold text-foreground text-xs truncate">
                      {doc.title} {doc.name}
                    </h4>
                    <p className="text-[11px] text-muted-foreground">{doc.roomNumber} • Fee: {doc.consultationFee.toLocaleString("en-US")} VND</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT 1 COLUMN: Mini Calendar, Agenda & On-Duty Doctors (Matching Screenshot) */}
        <div className="space-y-6">
          {/* Mini Calendar Widget matching Admin */}
          <div className="rounded-2xl border border-border bg-card p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <h3 className="font-bold text-foreground text-sm">September 2026</h3>
              <span className="text-xs text-primary font-bold">Today</span>
            </div>

            {/* Weekday headers */}
            <div className="grid grid-cols-7 gap-1 text-center text-[11px] text-muted-foreground font-semibold">
              <span>Sun</span>
              <span>Mon</span>
              <span>Tue</span>
              <span>Wed</span>
              <span>Thu</span>
              <span>Fri</span>
              <span>Sat</span>
            </div>

            {/* Date Grid */}
            <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium">
              {[30, 31].map((d) => (
                <span key={d} className="py-2 text-muted-foreground/40">{d}</span>
              ))}
              {Array.from({ length: 30 }).map((_, i) => {
                const day = i + 1;
                const isToday = day === 13;
                const hasApt = day === 13 || day === 20;

                return (
                  <button
                    key={day}
                    type="button"
                    className={`py-1.5 rounded-xl transition-colors relative font-semibold ${
                      isToday
                        ? "bg-primary text-primary-foreground font-bold shadow-xs"
                        : hasApt
                        ? "text-primary hover:bg-secondary"
                        : "text-foreground hover:bg-muted"
                    }`}
                  >
                    <span>{day}</span>
                    {hasApt && !isToday && (
                      <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-primary" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Agenda / Upcoming Appointment Card */}
          <div className="rounded-2xl border border-border bg-card p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-border">
              <h3 className="font-bold text-foreground text-sm">Your Scheduled Visits</h3>
              <Link href="/patient/appointments" className="text-xs text-primary font-semibold hover:underline">
                View all
              </Link>
            </div>

            {upcomingAppointment ? (
              <div className="flex items-start gap-3 p-3 rounded-xl bg-muted/40 border border-border">
                <div className="w-12 h-12 rounded-xl bg-secondary text-primary flex flex-col items-center justify-center font-bold flex-shrink-0">
                  <span className="text-[10px] uppercase font-bold text-muted-foreground">SEP</span>
                  <span className="text-base font-black leading-none">13</span>
                </div>
                <div className="space-y-0.5 flex-1 min-w-0">
                  <span className="text-[10px] font-bold text-primary bg-secondary px-1.5 py-0.2 rounded">
                    Specialist Visit
                  </span>
                  <h4 className="font-bold text-foreground text-xs truncate">
                    {upcomingAppointment.doctorTitle} {upcomingAppointment.doctorName}
                  </h4>
                  <p className="text-[11px] text-muted-foreground">
                    {upcomingAppointment.timeSlot} • {upcomingAppointment.roomNumber}
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-xs text-muted-foreground py-2 text-center">No appointments scheduled today</p>
            )}
          </div>

          {/* Doctor Schedule On-Duty Widget (Matching Screenshot) */}
          <div className="rounded-2xl border border-border bg-card p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-border">
              <h3 className="font-bold text-foreground text-sm">On-Duty Medical Staff</h3>
              <span className="text-xs text-emerald-600 font-bold flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                4 Doctors
              </span>
            </div>

            <div className="space-y-2.5">
              {doctors.map((d) => (
                <div key={d.id} className="flex items-center justify-between text-xs py-1">
                  <div className="flex items-center gap-2.5">
                    <img
                      src={d.avatar}
                      alt={d.name}
                      className="w-8 h-8 rounded-full object-cover border border-border"
                    />
                    <div>
                      <p className="font-bold text-foreground leading-tight">{d.title} {d.name}</p>
                      <p className="text-[10px] text-muted-foreground">{d.departmentName}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      {d.roomNumber}
                    </span>
                    <p className="text-[10px] text-muted-foreground">08:00 - 16:30</p>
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
