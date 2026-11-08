"use client";

import React from "react";
import { Loader2 } from "lucide-react";
import { Appointment } from "../../types";

interface AppointmentDetailModalProps {
  open: boolean;
  loading: boolean;
  appointment: Appointment | null;
  onClose: () => void;
}

export function AppointmentDetailModal({
  open,
  loading,
  appointment,
  onClose,
}: AppointmentDetailModalProps) {
  if (!open || !appointment) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-5 border border-slate-100 shadow-2xl">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <h3 className="font-bold text-slate-900 text-base">
            Appointment Details
          </h3>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 text-xs font-bold"
          >
            Close
          </button>
        </div>

        {loading ? (
          <div className="py-10 flex items-center justify-center gap-2 text-xs text-slate-500">
            <Loader2 className="w-4 h-4 animate-spin text-teal-600" />
            <span>Loading appointment details...</span>
          </div>
        ) : (
          <div className="space-y-3 text-xs">
            <div className="flex justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500">Appointment Code:</span>
              <span className="font-mono font-bold text-slate-800">
                {appointment.code}
              </span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500">Attending Doctor:</span>
              <span className="font-bold text-slate-800">
                {appointment.doctorTitle ? `${appointment.doctorTitle} ` : ""}
                {appointment.doctorName}
              </span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500">Department:</span>
              <span className="font-semibold text-teal-700">
                {appointment.departmentName}
              </span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500">Consultation Package:</span>
              <span className="font-medium text-slate-800">
                {appointment.serviceName}
              </span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500">Date & Time:</span>
              <span className="font-bold text-slate-800">
                {appointment.date} ({appointment.timeSlot})
              </span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500">Clinic Room:</span>
              <span className="font-bold text-slate-800">
                {appointment.roomNumber}
                {appointment.floor ? ` (${appointment.floor})` : ""}
              </span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500">Queue Number:</span>
              <span className="font-black text-teal-700 text-sm">
                {appointment.queueTicketNumber || "Pending"}
              </span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500">Consultation Fee:</span>
              <span className="font-bold text-slate-800">
                {(appointment.consultationFee ?? 0).toLocaleString("en-US")} VND
                (Paid)
              </span>
            </div>
            {appointment.notes && (
              <div className="py-1.5">
                <span className="text-slate-500 block mb-1">
                  Symptoms / Notes:
                </span>
                <p className="bg-slate-50 p-2 rounded-xl text-slate-700 italic">
                  {appointment.notes}
                </p>
              </div>
            )}
          </div>
        )}

        <button
          onClick={onClose}
          className="w-full py-2.5 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs transition-colors"
        >
          Close Window
        </button>
      </div>
    </div>
  );
}

