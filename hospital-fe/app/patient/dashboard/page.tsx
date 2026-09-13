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
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-teal-700 via-teal-600 to-cyan-600 p-6 sm:p-8 text-white shadow-xl shadow-teal-700/10">
        <div className="absolute right-0 top-0 -mr-16 -mt-16 w-64 h-64 rounded-full bg-white/10 blur-2xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-xs font-semibold text-teal-100">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Cổng Thông Tin Sức Khỏe Điện Tử</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Xin chào, {profile?.fullName || "Bệnh nhân"} 👋
            </h1>
            <p className="text-teal-100 text-sm max-w-xl">
              Hệ thống hỗ trợ bạn đặt lịch hẹn, thanh toán trực tuyến qua mã QR và theo dõi số thứ tự khám theo thời gian thực.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/patient/appointments/booking"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-white text-teal-800 font-bold text-sm shadow-md hover:bg-teal-50 transition-all active:scale-95"
            >
              <CalendarPlus className="w-4 h-4 text-teal-600" />
              <span>Đặt khám ngay</span>
            </Link>
            <Link
              href="/patient/queue"
              className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-teal-800/40 hover:bg-teal-800/60 backdrop-blur text-white text-sm font-medium transition-all"
            >
              <Users className="w-4 h-4" />
              <span>Xem hàng đợi</span>
            </Link>
          </div>
        </div>

        {/* Quick Health Summary Pill */}
        {profile && (
          <div className="mt-6 pt-4 border-t border-white/20 flex flex-wrap items-center gap-4 sm:gap-6 text-xs text-teal-100">
            <div className="flex items-center gap-1.5">
              <span className="font-semibold text-white">Nhóm máu:</span>
              <span className="bg-white/20 px-2 py-0.5 rounded-full font-bold text-white">{profile.bloodGroup}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="font-semibold text-white">Mã BHYT:</span>
              <span>{profile.healthInsuranceNumber}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="font-semibold text-white">Dị ứng thuốc:</span>
              <span className="text-amber-200">{profile.allergies.join(", ")}</span>
            </div>
          </div>
        )}
      </div>

      {/* Real-time Status Alert (Queue & Pending Invoice) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Live Queue Ticket Card */}
        {queueTicket ? (
          <div className="rounded-2xl border-2 border-teal-500/30 bg-gradient-to-br from-teal-50/70 to-cyan-50/50 p-5 shadow-xs relative overflow-hidden group">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-teal-600 text-white animate-pulse">
                  <span className="w-2 h-2 rounded-full bg-white animate-ping" />
                  Đang diễn ra hôm nay
                </span>
                <h3 className="font-bold text-slate-900 text-base mt-2">Vé số khám của bạn</h3>
                <p className="text-xs text-slate-500">{queueTicket.departmentName} • {queueTicket.roomNumber}</p>
              </div>
              <div className="text-right">
                <span className="text-xs font-medium text-slate-500 block">Số của bạn</span>
                <span className="text-3xl font-black text-teal-700 tracking-tight">{queueTicket.ticketNumber}</span>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-teal-200/50 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span className="text-slate-500">Đang phục vụ:</span>
                <span className="font-bold text-slate-800 bg-white px-2 py-0.5 rounded-md border border-teal-200">
                  {queueTicket.currentServing}
                </span>
              </div>
              <div className="flex items-center gap-1 text-teal-700 font-medium">
                <Clock className="w-3.5 h-3.5" />
                <span>Còn {queueTicket.patientsAhead} người (~{queueTicket.estimatedWaitMinutes}p)</span>
              </div>
            </div>

            <Link
              href="/patient/queue"
              className="mt-3 w-full py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors"
            >
              <span>Xem màn hình hàng đợi trực tiếp</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white p-5 flex items-center justify-between">
            <div className="space-y-1">
              <h3 className="font-semibold text-slate-800 text-sm">Chưa có vé khám hôm nay</h3>
              <p className="text-xs text-slate-500">Đặt lịch hẹn để được cấp số thứ tự tự động ngay khi thanh toán.</p>
            </div>
            <Link
              href="/patient/appointments/booking"
              className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors"
            >
              Lấy số ngay
            </Link>
          </div>
        )}

        {/* Pending Invoice Alert Card */}
        {pendingInvoice ? (
          <div className="rounded-2xl border-2 border-amber-400/40 bg-gradient-to-br from-amber-50/70 to-orange-50/50 p-5 shadow-xs relative">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold bg-amber-600 text-white">
                  <AlertCircle className="w-3 h-3" />
                  Quyết toán viện phí
                </span>
                <h3 className="font-bold text-slate-900 text-base mt-2">Hóa đơn sau khám chưa thanh toán</h3>
                <p className="text-xs text-slate-500">{pendingInvoice.title}</p>
              </div>
              <div className="text-right">
                <span className="text-xs text-slate-500 block">Số tiền</span>
                <span className="text-xl font-black text-rose-600">
                  {pendingInvoice.totalAmount.toLocaleString("vi-VN")} đ
                </span>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-amber-200/50 flex items-center justify-between text-xs text-slate-600">
              <span>Bao gồm: Xét nghiệm, thuốc kê đơn</span>
              <span className="text-amber-700 font-medium">Chờ quét VietQR</span>
            </div>

            <Link
              href={`/patient/billing/${pendingInvoice.id}`}
              className="mt-3 w-full py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-xs"
            >
              <CreditCard className="w-3.5 h-3.5" />
              <span>Quét mã QR thanh toán ngay</span>
            </Link>
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white p-5 flex items-center justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-emerald-600 text-xs font-semibold">
                <CheckCircle2 className="w-4 h-4" />
                <span>Viện phí đã hoàn tất</span>
              </div>
              <p className="text-xs text-slate-500">Bạn không có khoản phí nào còn tồn đọng.</p>
            </div>
            <Link
              href="/patient/billing"
              className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition-colors"
            >
              Lịch sử viện phí
            </Link>
          </div>
        )}
      </div>

      {/* Quick Action Grid */}
      <div className="space-y-3">
        <h2 className="text-base font-bold text-slate-900">Dịch vụ & Tiện ích nhanh</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            {
              href: "/patient/appointments/booking",
              label: "Đặt khám mới",
              desc: "Chọn khoa & bác sĩ",
              icon: CalendarPlus,
              color: "bg-teal-50 text-teal-700 border-teal-200",
            },
            {
              href: "/patient/queue",
              label: "Hàng đợi Live",
              desc: "Xem số gọi trực tiếp",
              icon: Users,
              color: "bg-cyan-50 text-cyan-700 border-cyan-200",
            },
            {
              href: "/patient/billing",
              label: "Viện phí & QR",
              desc: "Thanh toán 2 giai đoạn",
              icon: CreditCard,
              color: "bg-blue-50 text-blue-700 border-blue-200",
            },
            {
              href: "/patient/records",
              label: "Sổ bệnh án",
              desc: "Đơn thuốc & xét nghiệm",
              icon: FileText,
              color: "bg-indigo-50 text-indigo-700 border-indigo-200",
            },
            {
              href: "/patient/chat",
              label: "Tư vấn Bác sĩ",
              desc: "Hỏi đáp sau khám",
              icon: MessageSquare,
              color: "bg-emerald-50 text-emerald-700 border-emerald-200",
            },
            {
              href: "/patient/profile",
              label: "Hồ sơ y tế",
              desc: "Thông tin định danh & BHYT",
              icon: ShieldCheck,
              color: "bg-purple-50 text-purple-700 border-purple-200",
            },
          ].map((action) => {
            const Icon = action.icon;
            return (
              <Link
                key={action.href}
                href={action.href}
                className="p-4 rounded-2xl bg-white border border-slate-200/80 hover:border-teal-400 hover:shadow-md transition-all group flex flex-col justify-between"
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${action.color} mb-3 group-hover:scale-105 transition-transform`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-800 text-sm group-hover:text-teal-700 transition-colors">
                    {action.label}
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">{action.desc}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Upcoming Appointment & Doctor Recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Next Appointment Card (1 column) */}
        <div className="lg:col-span-1 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Lịch khám sắp tới</h2>
            <Link href="/patient/appointments" className="text-xs text-teal-600 hover:underline font-semibold">
              Tất cả
            </Link>
          </div>

          {upcomingAppointment ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4 shadow-xs">
              <div className="flex items-center gap-3">
                <img
                  src={upcomingAppointment.doctorAvatar}
                  alt={upcomingAppointment.doctorName}
                  className="w-12 h-12 rounded-full object-cover border-2 border-teal-200"
                />
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">
                    {upcomingAppointment.doctorTitle} {upcomingAppointment.doctorName}
                  </h4>
                  <p className="text-xs text-slate-500">{upcomingAppointment.departmentName}</p>
                </div>
              </div>

              <div className="space-y-2 py-3 border-y border-slate-100 text-xs text-slate-600">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-slate-500">
                    <Clock className="w-3.5 h-3.5 text-teal-600" />
                    Thời gian:
                  </span>
                  <span className="font-semibold text-slate-800">
                    {upcomingAppointment.timeSlot} • {upcomingAppointment.date}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-slate-500">
                    <MapPin className="w-3.5 h-3.5 text-teal-600" />
                    Phòng khám:
                  </span>
                  <span className="font-semibold text-slate-800">
                    {upcomingAppointment.roomNumber} ({upcomingAppointment.floor})
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Trạng thái phí khám:</span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <CheckCircle2 className="w-3 h-3" />
                    Đã thanh toán (Số: {upcomingAppointment.queueTicketNumber})
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Link
                  href="/patient/queue"
                  className="flex-1 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold text-xs text-center transition-colors"
                >
                  Theo dõi số khám
                </Link>
                <Link
                  href="/patient/appointments"
                  className="px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors"
                >
                  Chi tiết
                </Link>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-6 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                <CalendarPlus className="w-6 h-6" />
              </div>
              <p className="text-xs text-slate-500">Bạn chưa có lịch hẹn nào sắp tới.</p>
              <Link
                href="/patient/appointments/booking"
                className="inline-block px-4 py-2 bg-teal-600 text-white rounded-xl text-xs font-bold hover:bg-teal-700 transition-colors"
              >
                Đặt lịch khám ngay
              </Link>
            </div>
          )}
        </div>

        {/* Featured Doctors (2 columns) */}
        <div className="lg:col-span-2 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Đội ngũ Bác sĩ Chuyên khoa</h2>
            <Link href="/patient/appointments/booking" className="text-xs text-teal-600 hover:underline font-semibold flex items-center gap-1">
              <span>Xem lịch trống</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {doctors.map((doctor) => (
              <div
                key={doctor.id}
                className="rounded-2xl border border-slate-200/80 bg-white p-4 hover:border-teal-300 hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div className="flex items-start gap-3">
                  <img
                    src={doctor.avatar}
                    alt={doctor.name}
                    className="w-14 h-14 rounded-2xl object-cover border border-slate-100 shadow-xs"
                  />
                  <div className="space-y-0.5 flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-teal-50 text-teal-700 border border-teal-200">
                        {doctor.departmentName}
                      </span>
                      <div className="flex items-center gap-1 text-[11px] font-bold text-amber-500">
                        <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                        <span>{doctor.rating}</span>
                      </div>
                    </div>
                    <h4 className="font-bold text-slate-900 text-sm truncate">
                      {doctor.title} {doctor.name}
                    </h4>
                    <p className="text-[11px] text-slate-500">{doctor.experienceYears} năm kinh nghiệm • {doctor.roomNumber}</p>
                  </div>
                </div>

                <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <div>
                    <span className="text-[10px] text-slate-400 block">Phí khám</span>
                    <span className="font-bold text-slate-800">
                      {doctor.consultationFee.toLocaleString("vi-VN")} đ
                    </span>
                  </div>
                  <Link
                    href={`/patient/appointments/booking?doctorId=${doctor.id}`}
                    className="px-3 py-1.5 rounded-xl bg-teal-50 hover:bg-teal-600 hover:text-white text-teal-700 font-bold text-xs transition-colors"
                  >
                    Đặt hẹn
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
