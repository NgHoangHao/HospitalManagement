"use client";

import React from "react";
import Link from "next/link";
import {
  CalendarCheck2,
  Clock,
  CheckCircle2,
  Loader2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Appointment, AppointmentStatus } from "../../types";

interface AppointmentCardListProps {
  loading: boolean;
  appointments: Appointment[];
  page: number;
  totalPages: number;
  totalElements: number;
  onPageChange: React.Dispatch<React.SetStateAction<number>>;
  onViewDetail: (apt: Appointment) => void;
}

function getStatusBadge(status: AppointmentStatus) {
  switch (status) {
    case "UPCOMING":
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-teal-50 text-teal-700 border border-teal-200">
          <Clock className="w-3.5 h-3.5" />
          Upcoming
        </span>
      );
    case "COMPLETED":
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
          <CheckCircle2 className="w-3.5 h-3.5" />
          Completed
        </span>
      );
    default:
      return null;
  }
}

export function AppointmentCardList({
  loading,
  appointments,
  page,
  totalPages,
  totalElements,
  onPageChange,
  onViewDetail,
}: AppointmentCardListProps) {
  if (loading) {
    return (
      <div className="p-12 text-center bg-white rounded-3xl border border-slate-200/80 flex items-center justify-center gap-2 text-sm text-slate-500">
        <Loader2 className="w-5 h-5 animate-spin text-teal-600" />
        <span>Loading your appointments...</span>
      </div>
    );
  }

  if (appointments.length === 0) {
    return (
      <div className="p-12 text-center bg-white rounded-3xl border border-slate-200/80 space-y-3">
        <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
          <CalendarCheck2 className="w-6 h-6" />
        </div>
        <h3 className="font-bold text-slate-800 text-base">
          No Appointments Found
        </h3>
        <p className="text-xs text-slate-500 max-w-sm mx-auto">
          You do not have any scheduled appointments under this tab. Click below
          to book an appointment.
        </p>
        <Link
          href="/patient/appointments/booking"
          className="inline-block px-5 py-2.5 bg-teal-600 text-white rounded-2xl text-xs font-bold hover:bg-teal-700 transition-colors shadow-xs"
        >
          Book Appointment Now
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {appointments.map((apt) => (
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
                {apt.doctorTitle ? `${apt.doctorTitle} ` : ""}
                {apt.doctorName}
              </h3>
              <p className="text-xs text-slate-500">{apt.serviceName}</p>
              <p className="text-xs text-slate-400">
                Appointment Code: {apt.code}
              </p>
            </div>
          </div>

          {/* Date, Time & Room */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-2 gap-3 text-xs bg-slate-50 p-3.5 rounded-2xl md:min-w-[280px]">
            <div>
              <span className="text-slate-400 block text-[10px]">Date</span>
              <span className="font-bold text-slate-800">{apt.date}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px]">
                Time Slot
              </span>
              <span className="font-bold text-teal-700">{apt.timeSlot}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px]">
                Clinic Room
              </span>
              <span className="font-bold text-slate-800">
                {apt.roomNumber}
                {apt.floor ? ` (${apt.floor})` : ""}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px]">
                Queue Number
              </span>
              <span className="font-black text-teal-800 text-sm">
                {apt.queueTicketNumber || "Pending"}
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex md:flex-col items-center justify-end gap-2 border-t md:border-t-0 pt-3 md:pt-0 border-slate-100">
            <button
              type="button"
              onClick={() => onViewDetail(apt)}
              className="w-full sm:w-auto px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold text-center transition-colors"
            >
              Details
            </button>
          </div>
        </div>
      ))}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-2 text-xs text-slate-500">
          <span>
            Showing page <strong className="text-slate-800">{page}</strong> of{" "}
            <strong className="text-slate-800">{totalPages}</strong> (
            {totalElements} total)
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => onPageChange((p) => Math.max(1, p - 1))}
              className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => onPageChange((p) => Math.min(totalPages, p + 1))}
              className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

