"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  CalendarPlus,
  CalendarCheck2,
  Clock,
  MapPin,
  CheckCircle2,
  XCircle,
  AlertCircle,
  FileText,
  Users,
  ChevronRight,
  Filter,
} from "lucide-react";
import { patientService } from "@/patient/services/patientService";
import { Appointment, AppointmentStatus } from "@/patient/types";

export default function AppointmentsListPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [activeTab, setActiveTab] = useState<"ALL" | AppointmentStatus>("ALL");
  const [loading, setLoading] = useState(true);
  const [selectedApt, setSelectedApt] = useState<Appointment | null>(null);

  useEffect(() => {
    patientService.getAppointments().then((data) => {
      setAppointments(data);
      setLoading(false);
    });
  }, []);

  const filteredAppointments = appointments.filter((apt) => {
    if (activeTab === "ALL") return true;
    return apt.status === activeTab;
  });

  const getStatusBadge = (status: AppointmentStatus) => {
    switch (status) {
      case "UPCOMING":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-teal-50 text-teal-700 border border-teal-200">
            <Clock className="w-3.5 h-3.5" />
            Sắp diễn ra
          </span>
        );
      case "COMPLETED":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Đã hoàn tất khám
          </span>
        );
      case "CANCELLED":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
            <XCircle className="w-3.5 h-3.5" />
            Đã hủy
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Lịch Hẹn Của Tôi</h1>
          <p className="text-xs text-slate-500">
            Theo dõi danh sách các cuộc hẹn khám bệnh, số thứ tự và tình trạng thanh toán phí khám
          </p>
        </div>
        <Link
          href="/patient/appointments/booking"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs shadow-md shadow-teal-600/20 transition-all self-start sm:self-auto"
        >
          <CalendarPlus className="w-4 h-4" />
          <span>Đặt lịch khám mới</span>
        </Link>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-slate-200">
        {[
          { key: "ALL", label: "Tất cả" },
          { key: "UPCOMING", label: "Sắp tới" },
          { key: "COMPLETED", label: "Đã khám" },
          { key: "CANCELLED", label: "Đã hủy" },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key as any)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              activeTab === tab.key
                ? "bg-teal-600 text-white shadow-xs"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Appointment Cards List */}
      {filteredAppointments.length > 0 ? (
        <div className="space-y-4">
          {filteredAppointments.map((apt) => (
            <div
              key={apt.id}
              className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 shadow-xs hover:border-teal-300 transition-all flex flex-col md:flex-row md:items-center justify-between gap-6"
            >
              {/* Doctor and Department Info */}
              <div className="flex items-start gap-4">
                <img
                  src={apt.doctorAvatar}
                  alt={apt.doctorName}
                  className="w-16 h-16 rounded-2xl object-cover border-2 border-teal-100 flex-shrink-0"
                />
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded-md border border-teal-200">
                      {apt.departmentName}
                    </span>
                    {getStatusBadge(apt.status)}
                  </div>
                  <h3 className="font-bold text-slate-900 text-base">
                    {apt.doctorTitle} {apt.doctorName}
                  </h3>
                  <p className="text-xs text-slate-500">{apt.serviceName}</p>
                  <p className="text-xs text-slate-400">Mã lịch hẹn: {apt.code}</p>
                </div>
              </div>

              {/* Date, Time & Room */}
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-2 gap-3 text-xs bg-slate-50 p-3.5 rounded-2xl md:min-w-[280px]">
                <div>
                  <span className="text-slate-400 block text-[10px]">Ngày khám</span>
                  <span className="font-bold text-slate-800">{apt.date}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Khung giờ</span>
                  <span className="font-bold text-teal-700">{apt.timeSlot}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Phòng khám</span>
                  <span className="font-bold text-slate-800">{apt.roomNumber} ({apt.floor})</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Số thứ tự</span>
                  <span className="font-black text-teal-800 text-sm">
                    {apt.queueTicketNumber || "Chưa cấp"}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex md:flex-col items-center justify-end gap-2 border-t md:border-t-0 pt-3 md:pt-0 border-slate-100">
                {apt.status === "UPCOMING" && (
                  <Link
                    href="/patient/queue"
                    className="w-full sm:w-auto px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold text-center transition-colors flex items-center justify-center gap-1.5 shadow-xs"
                  >
                    <Users className="w-3.5 h-3.5" />
                    <span>Xem số chờ</span>
                  </Link>
                )}
                {apt.status === "COMPLETED" && (
                  <Link
                    href="/patient/records"
                    className="w-full sm:w-auto px-4 py-2 rounded-xl bg-slate-100 hover:bg-teal-50 hover:text-teal-700 text-slate-700 text-xs font-bold text-center transition-colors flex items-center justify-center gap-1.5"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Xem bệnh án</span>
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => setSelectedApt(apt)}
                  className="w-full sm:w-auto px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold text-center transition-colors"
                >
                  Chi tiết
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="p-12 text-center bg-white rounded-3xl border border-slate-200/80 space-y-3">
          <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
            <CalendarCheck2 className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-slate-800 text-base">Không có lịch hẹn nào</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Bạn hiện tại không có cuộc hẹn khám nào trong mục này. Hãy bấm đặt lịch mới khi có nhu cầu.
          </p>
          <Link
            href="/patient/appointments/booking"
            className="inline-block px-5 py-2.5 bg-teal-600 text-white rounded-2xl text-xs font-bold hover:bg-teal-700 transition-colors shadow-xs"
          >
            Đặt lịch khám ngay
          </Link>
        </div>
      )}

      {/* Detail Modal */}
      {selectedApt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-5 border border-slate-100 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-base">Chi Tiết Lịch Hẹn</h3>
              <button
                onClick={() => setSelectedApt(null)}
                className="text-slate-400 hover:text-slate-700 text-xs font-bold"
              >
                Đóng
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500">Mã lịch hẹn:</span>
                <span className="font-mono font-bold text-slate-800">{selectedApt.code}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500">Bác sĩ khám:</span>
                <span className="font-bold text-slate-800">{selectedApt.doctorTitle} {selectedApt.doctorName}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500">Chuyên khoa:</span>
                <span className="font-semibold text-teal-700">{selectedApt.departmentName}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500">Dịch vụ khám:</span>
                <span className="font-medium text-slate-800">{selectedApt.serviceName}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500">Ngày & Giờ:</span>
                <span className="font-bold text-slate-800">{selectedApt.date} ({selectedApt.timeSlot})</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500">Phòng khám:</span>
                <span className="font-bold text-slate-800">{selectedApt.roomNumber} ({selectedApt.floor})</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500">Số thứ tự khám:</span>
                <span className="font-black text-teal-700 text-sm">{selectedApt.queueTicketNumber || "Chưa cấp"}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500">Phí khám ban đầu:</span>
                <span className="font-bold text-slate-800">
                  {selectedApt.consultationFee.toLocaleString("vi-VN")} đ (Đã thanh toán)
                </span>
              </div>
              {selectedApt.notes && (
                <div className="py-1.5">
                  <span className="text-slate-500 block mb-1">Ghi chú triệu chứng:</span>
                  <p className="bg-slate-50 p-2 rounded-xl text-slate-700 italic">{selectedApt.notes}</p>
                </div>
              )}
            </div>

            <button
              onClick={() => setSelectedApt(null)}
              className="w-full py-2.5 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs transition-colors"
            >
              Đã hiểu
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
