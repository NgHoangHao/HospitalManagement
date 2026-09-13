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
import { patientService } from "@/patient/services/patientService";
import { PatientProfile, Appointment, QueueTicket, Doctor, Invoice } from "@/patient/types";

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
                Live Hôm Nay
              </span>
            ) : (
              <span className="text-[10px] font-semibold text-muted-foreground">Chưa có vé</span>
            )}
          </div>
          <div className="mt-3">
            <p className="text-xs text-muted-foreground font-medium">Số thứ tự của bạn</p>
            <h3 className="text-2xl font-black text-foreground mt-0.5">
              {queueTicket ? queueTicket.ticketNumber : "—"}
            </h3>
            <p className="text-xs text-primary font-semibold mt-1 flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>{queueTicket ? `Đang phục vụ: ${queueTicket.currentServing}` : "Sẵn sàng nhận số mới"}</span>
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
              Lịch khám
            </span>
          </div>
          <div className="mt-3">
            <p className="text-xs text-muted-foreground font-medium">Lịch hẹn sắp tới</p>
            <h3 className="text-2xl font-black text-foreground mt-0.5">
              {upcomingAppointment ? "1 Cuộc hẹn" : "0 Cuộc hẹn"}
            </h3>
            <p className="text-xs text-muted-foreground mt-1 truncate">
              {upcomingAppointment ? `${upcomingAppointment.timeSlot} • ${upcomingAppointment.departmentName}` : "Chưa có lịch hẹn mới"}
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
                Chờ VietQR
              </span>
            ) : (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                Đã quyết toán
              </span>
            )}
          </div>
          <div className="mt-3">
            <p className="text-xs text-muted-foreground font-medium">Viện phí cần đóng</p>
            <h3 className={`text-2xl font-black mt-0.5 ${pendingInvoice ? "text-rose-600" : "text-foreground"}`}>
              {pendingInvoice ? `${pendingInvoice.totalAmount.toLocaleString("vi-VN")} đ` : "0 đ"}
            </h3>
            <p className="text-xs text-muted-foreground mt-1 truncate">
              {pendingInvoice ? "Thuốc & cận lâm sàng" : "Không tồn đọng chi phí"}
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
              Đang trực
            </span>
          </div>
          <div className="mt-3">
            <p className="text-xs text-muted-foreground font-medium">Bác sĩ phụ trách</p>
            <h3 className="text-base font-bold text-foreground mt-0.5 truncate">
              {upcomingAppointment ? upcomingAppointment.doctorName : "ThS.BS Nguyễn Văn Hùng"}
            </h3>
            <p className="text-xs text-primary font-medium mt-1">
              {upcomingAppointment ? upcomingAppointment.roomNumber : "Phòng 204 (Khu A)"}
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
                    Bác sĩ: {queueTicket.doctorName}
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Đang phục vụ số: <strong className="text-foreground">{queueTicket.currentServing}</strong> • Phía trước: <strong className="text-primary">{queueTicket.patientsAhead} người</strong> (~{queueTicket.estimatedWaitMinutes} phút)
                  </p>
                </div>

                <div className="flex sm:flex-col items-center sm:items-end justify-between border-t sm:border-t-0 pt-3 sm:pt-0 border-border">
                  <div className="text-left sm:text-right">
                    <span className="text-[11px] text-muted-foreground block">Số của bạn</span>
                    <span className="text-3xl sm:text-4xl font-black text-primary tracking-tight font-mono">
                      {queueTicket.ticketNumber}
                    </span>
                  </div>
                  <Link
                    href="/patient/queue"
                    className="mt-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground font-bold text-xs hover:bg-primary/90 transition-colors shadow-xs"
                  >
                    Xem hàng đợi Live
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
                  <span className="text-slate-500">Viện phí sau khám cần quyết toán: <strong className="text-rose-600 text-sm">{pendingInvoice.totalAmount.toLocaleString("vi-VN")} đ</strong></span>
                </div>
              </div>
              <Link
                href={`/patient/billing/${pendingInvoice.id}`}
                className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-xs whitespace-nowrap"
              >
                <QrCode className="w-3.5 h-3.5" />
                <span>Quét VietQR Ngay</span>
              </Link>
            </div>
          )}

          {/* Quick Actions Grid (6 items) */}
          <div className="rounded-2xl border border-border bg-card p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-foreground">Dịch vụ & Tiện ích nhanh</h2>
              <span className="text-xs text-muted-foreground">Phục vụ 24/7</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                { href: "/patient/appointments/booking", label: "Đặt khám mới", desc: "Chọn khoa & bác sĩ", icon: CalendarPlus },
                { href: "/patient/queue", label: "Hàng đợi Live", desc: "Xem số gọi trực tiếp", icon: Users, badge: "Live" },
                { href: "/patient/billing", label: "Viện phí & QR", desc: "Thanh toán 2 giai đoạn", icon: CreditCard },
                { href: "/patient/records", label: "Sổ bệnh án", desc: "Đơn thuốc & xét nghiệm", icon: FileText },
                { href: "/patient/chat", label: "Tư vấn Bác sĩ", desc: "Hỏi đáp sau khám", icon: MessageSquare },
                { href: "/patient/profile", label: "Hồ sơ y tế", desc: "Định danh CCCD & BHYT", icon: ShieldCheck },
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
              <h2 className="text-base font-bold text-foreground">Đội ngũ Bác sĩ Chuyên khoa</h2>
              <Link
                href="/patient/appointments/booking"
                className="text-xs text-primary font-semibold hover:underline flex items-center gap-1"
              >
                <span>Xem tất cả lịch trống</span>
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
                    <p className="text-[11px] text-muted-foreground">{doc.roomNumber} • Phí: {doc.consultationFee.toLocaleString("vi-VN")} đ</p>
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
              <h3 className="font-bold text-foreground text-sm">Tháng 9, 2026</h3>
              <span className="text-xs text-primary font-bold">Hôm nay</span>
            </div>

            {/* Weekday headers */}
            <div className="grid grid-cols-7 gap-1 text-center text-[11px] text-muted-foreground font-semibold">
              <span>CN</span>
              <span>T2</span>
              <span>T3</span>
              <span>T4</span>
              <span>T5</span>
              <span>T6</span>
              <span>T7</span>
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
              <h3 className="font-bold text-foreground text-sm">Lịch khám của bạn</h3>
              <Link href="/patient/appointments" className="text-xs text-primary font-semibold hover:underline">
                Xem tất cả
              </Link>
            </div>

            {upcomingAppointment ? (
              <div className="flex items-start gap-3 p-3 rounded-xl bg-muted/40 border border-border">
                <div className="w-12 h-12 rounded-xl bg-secondary text-primary flex flex-col items-center justify-center font-bold flex-shrink-0">
                  <span className="text-[10px] uppercase font-bold text-muted-foreground">T9</span>
                  <span className="text-base font-black leading-none">13</span>
                </div>
                <div className="space-y-0.5 flex-1 min-w-0">
                  <span className="text-[10px] font-bold text-primary bg-secondary px-1.5 py-0.2 rounded">
                    Khám chuyên khoa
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
              <p className="text-xs text-muted-foreground py-2 text-center">Không có lịch khám hôm nay</p>
            )}
          </div>

          {/* Doctor Schedule On-Duty Widget (Matching Screenshot) */}
          <div className="rounded-2xl border border-border bg-card p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-border">
              <h3 className="font-bold text-foreground text-sm">Bác sĩ đang trực ca</h3>
              <span className="text-xs text-emerald-600 font-bold flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                4 Bác sĩ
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
