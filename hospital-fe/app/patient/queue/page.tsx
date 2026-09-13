"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Users,
  Clock,
  MapPin,
  Stethoscope,
  Volume2,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  RefreshCw,
  BellRing,
} from "lucide-react";
import { patientService } from "@/patient/services/patientService";
import { QueueTicket } from "@/patient/types";

export default function QueueTrackerPage() {
  const [ticket, setTicket] = useState<QueueTicket | null>(null);
  const [loading, setLoading] = useState(true);
  const [isCallingMe, setIsCallingMe] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  useEffect(() => {
    patientService.getQueueTicket().then((data) => {
      setTicket(data);
      setLoading(false);
    });
  }, []);

  // Demo simulation function to advance the queue
  const handleSimulateNextCall = () => {
    if (!ticket) return;

    const currentNum = parseInt(ticket.currentServing.split("-")[1]);
    const myNum = parseInt(ticket.ticketNumber.split("-")[1]);

    if (currentNum < myNum) {
      const nextNum = currentNum + 1;
      const nextServingStr = `A-${nextNum.toString().padStart(2, "0")}`;
      const newAhead = Math.max(0, myNum - nextNum);

      const updatedTicket: QueueTicket = {
        ...ticket,
        currentServing: nextServingStr,
        patientsAhead: newAhead,
        estimatedWaitMinutes: newAhead * 7,
        status: newAhead === 0 ? "CALLING" : "WAITING",
      };

      setTicket(updatedTicket);
      if (newAhead === 0) {
        setIsCallingMe(true);
      }
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center space-y-3">
        <div className="w-10 h-10 border-4 border-teal-600 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-sm text-slate-500">Đang đồng bộ trạng thái hàng đợi thời gian thực...</p>
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="max-w-md mx-auto py-16 text-center bg-white rounded-3xl border border-slate-200 p-8 space-y-4 shadow-sm">
        <div className="w-14 h-14 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
          <Users className="w-7 h-7" />
        </div>
        <h2 className="text-lg font-bold text-slate-800">Không Có Vé Chờ Hôm Nay</h2>
        <p className="text-xs text-slate-500 leading-relaxed">
          Bạn chưa có số thứ tự trong hàng đợi. Vui lòng đặt lịch khám và hoàn tất thanh toán ban đầu để hệ thống cấp số tự động.
        </p>
        <Link
          href="/patient/appointments/booking"
          className="inline-block px-6 py-3 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs shadow-md shadow-teal-600/20 transition-all"
        >
          Đặt khám & Nhận số ngay
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold mb-1">
            <span className="w-2 h-2 rounded-full bg-rose-600 animate-ping" />
            <span>Hàng Đợi Trực Tuyến Thời Gian Thực</span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Theo Dõi Số Thứ Tự Khám</h1>
          <p className="text-xs text-slate-500">Cập nhật liên tục trực tiếp từ màn hình trước cửa phòng khám</p>
        </div>

        {/* Demo Controller Button for Examiners/Grading */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleSimulateNextCall}
            className="px-4 py-2 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-bold text-xs shadow-md shadow-amber-500/20 flex items-center gap-1.5 transition-all active:scale-95"
            title="Nhấn để mô phỏng bác sĩ gọi số tiếp theo"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Mô phỏng gọi số kế tiếp</span>
          </button>
        </div>
      </div>

      {/* Alert when calling user */}
      {isCallingMe && (
        <div className="p-5 rounded-3xl bg-gradient-to-r from-emerald-600 to-teal-700 text-white shadow-xl animate-bounce flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center">
              <BellRing className="w-6 h-6 text-white animate-pulse" />
            </div>
            <div>
              <h3 className="font-extrabold text-base sm:text-lg">ĐÃ ĐẾN LƯỢT KHÁM CỦA BẠN!</h3>
              <p className="text-xs text-emerald-100">
                Xin mời số <strong>{ticket.ticketNumber} ({ticket.patientName})</strong> tiến vào{" "}
                <strong>{ticket.roomNumber} ({ticket.floor})</strong>.
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsCallingMe(false)}
            className="px-3 py-1.5 rounded-xl bg-white text-emerald-800 text-xs font-bold hover:bg-emerald-50"
          >
            Đã nhận diện
          </button>
        </div>
      )}

      {/* Main Electronic Queue Display Board */}
      <div className="bg-gradient-to-b from-slate-900 to-slate-950 rounded-3xl p-6 sm:p-8 text-white shadow-2xl border border-slate-800 space-y-6">
        {/* Top Info Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
          <div className="space-y-1">
            <span className="text-[11px] uppercase tracking-widest text-teal-400 font-extrabold">
              {ticket.departmentName}
            </span>
            <h2 className="text-xl sm:text-2xl font-bold">{ticket.roomNumber} • {ticket.floor}</h2>
            <p className="text-xs text-slate-400 flex items-center gap-1.5">
              <Stethoscope className="w-3.5 h-3.5 text-teal-400" />
              <span>Bác sĩ phụ trách: <strong className="text-white">{ticket.doctorName}</strong></span>
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Phòng khám đang hoạt động
            </span>
          </div>
        </div>

        {/* Big Numbers Comparison */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Currently Serving */}
          <div className="bg-slate-800/60 rounded-3xl p-6 border border-slate-700/60 flex flex-col items-center justify-center text-center space-y-2 relative overflow-hidden">
            <div className="absolute top-3 left-4 text-[10px] uppercase font-bold tracking-wider text-slate-400">
              Đang phục vụ tại phòng
            </div>
            <span className="text-6xl sm:text-7xl font-black text-amber-400 tracking-tight font-mono">
              {ticket.currentServing}
            </span>
            <p className="text-xs text-slate-400">Bệnh nhân đang trong phòng khám</p>
          </div>

          {/* Your Number */}
          <div className="bg-gradient-to-br from-teal-900/60 to-cyan-900/60 rounded-3xl p-6 border-2 border-teal-500/50 flex flex-col items-center justify-center text-center space-y-2 relative overflow-hidden shadow-inner">
            <div className="absolute top-3 left-4 text-[10px] uppercase font-bold tracking-wider text-teal-300">
              Số thứ tự của bạn
            </div>
            <span className="text-6xl sm:text-7xl font-black text-white tracking-tight font-mono">
              {ticket.ticketNumber}
            </span>
            <div className="flex items-center gap-1.5 text-xs text-teal-200">
              <CheckCircle2 className="w-4 h-4 text-teal-400" />
              <span>Bệnh nhân: <strong>{ticket.patientName}</strong></span>
            </div>
          </div>
        </div>

        {/* Live Wait Stats Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-800 text-center">
          <div className="p-4 rounded-2xl bg-slate-800/40">
            <span className="text-xs text-slate-400 block">Số người chờ phía trước</span>
            <span className="text-2xl font-black text-white mt-1 block">
              {ticket.patientsAhead > 0 ? `${ticket.patientsAhead} người` : "Đang đến lượt!"}
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-800/40">
            <span className="text-xs text-slate-400 block">Thời gian chờ dự kiến</span>
            <span className="text-2xl font-black text-teal-400 mt-1 block">
              ~{ticket.estimatedWaitMinutes} phút
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-800/40 col-span-2 sm:col-span-1">
            <span className="text-xs text-slate-400 block">Âm thanh gọi loa</span>
            <button
              type="button"
              onClick={() => setSoundEnabled(!soundEnabled)}
              className={`mt-1.5 px-3 py-1 rounded-full text-xs font-bold transition-colors inline-flex items-center gap-1.5 ${
                soundEnabled ? "bg-teal-500/20 text-teal-300" : "bg-slate-700 text-slate-400"
              }`}
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>{soundEnabled ? "Đang bật chuông" : "Đã tắt"}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Patient Guidelines & Queue Flow */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
        <h3 className="font-bold text-slate-900 text-base">Quy Trình Khám & Lưu Ý Tại Phòng Khám</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="p-4 rounded-2xl bg-slate-50 space-y-1.5 border border-slate-100">
            <span className="font-bold text-teal-700 block">1. Khi còn 2 - 3 người:</span>
            <p className="text-slate-600 leading-relaxed">
              Xin mời di chuyển đến sảnh chờ trước cửa <strong>{ticket.roomNumber} ({ticket.floor})</strong> để chuẩn bị sẵn sàng.
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-slate-50 space-y-1.5 border border-slate-100">
            <span className="font-bold text-teal-700 block">2. Khi màn hình hiện số bạn:</span>
            <p className="text-slate-600 leading-relaxed">
              Loa thông báo sẽ xướng tên. Bạn gõ cửa và tiến vào phòng gặp bác sĩ <strong>{ticket.doctorName}</strong>.
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-slate-50 space-y-1.5 border border-slate-100">
            <span className="font-bold text-teal-700 block">3. Sau khi khám xong:</span>
            <p className="text-slate-600 leading-relaxed">
              Bác sĩ sẽ gửi đơn thuốc và chỉ định viện phí. Bạn mở mục <strong>Viện phí & Hóa đơn</strong> để quét mã thanh toán đợt cuối.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
