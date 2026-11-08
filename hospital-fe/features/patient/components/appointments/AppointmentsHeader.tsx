"use client";

import React from "react";
import Link from "next/link";
import { CalendarPlus } from "lucide-react";

export function AppointmentsHeader() {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">
          My Appointments
        </h1>
        <p className="text-xs text-slate-500">
          Track and manage your scheduled consultations, queue tickets, and
          payment statuses
        </p>
      </div>
      <Link
        href="/patient/appointments/booking"
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs shadow-md shadow-teal-600/20 transition-all self-start sm:self-auto"
      >
        <CalendarPlus className="w-4 h-4" />
        <span>Book New Appointment</span>
      </Link>
    </div>
  );
}

