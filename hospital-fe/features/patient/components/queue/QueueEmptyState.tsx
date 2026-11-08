"use client";

import React from "react";
import Link from "next/link";
import { Users } from "lucide-react";

export function QueueEmptyState() {
  return (
    <div className="max-w-md mx-auto py-16 text-center bg-white rounded-3xl border border-slate-200 p-8 space-y-4 shadow-sm">
      <div className="w-14 h-14 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
        <Users className="w-7 h-7" />
      </div>
      <h2 className="text-lg font-bold text-slate-800">
        No Active Queue Ticket Today
      </h2>
      <p className="text-xs text-slate-500 leading-relaxed">
        You do not currently have a waiting ticket. Please book a doctor
        appointment and complete initial payment to generate a live queue ticket
        automatically.
      </p>
      <Link
        href="/patient/appointments/booking"
        className="inline-block px-6 py-3 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs shadow-md shadow-teal-600/20 transition-all"
      >
        Book & Receive Ticket Now
      </Link>
    </div>
  );
}

