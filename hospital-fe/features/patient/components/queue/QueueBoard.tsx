"use client";

import React from "react";
import { Stethoscope, CheckCircle2, Volume2 } from "lucide-react";
import { QueueTicket } from "../../types";

interface QueueBoardProps {
  ticket: QueueTicket;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

export function QueueBoard({
  ticket,
  soundEnabled,
  onToggleSound,
}: QueueBoardProps) {
  return (
    <div className="bg-gradient-to-b from-slate-900 to-slate-950 rounded-3xl p-6 sm:p-8 text-white shadow-2xl border border-slate-800 space-y-6">
      {/* Top Info Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div className="space-y-1">
          <span className="text-[11px] uppercase tracking-widest text-teal-400 font-extrabold">
            {ticket.departmentName}
          </span>
          <h2 className="text-xl sm:text-2xl font-bold">
            {ticket.roomNumber} • {ticket.floor}
          </h2>
          <p className="text-xs text-slate-400 flex items-center gap-1.5">
            <Stethoscope className="w-3.5 h-3.5 text-teal-400" />
            <span>
              Attending Doctor:{" "}
              <strong className="text-white">{ticket.doctorName}</strong>
            </span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Clinic Actively Operating
          </span>
        </div>
      </div>

      {/* Big Numbers Comparison */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Currently Serving */}
        <div className="bg-slate-800/60 rounded-3xl p-6 border border-slate-700/60 flex flex-col items-center justify-center text-center space-y-2 relative overflow-hidden">
          <div className="absolute top-3 left-4 text-[10px] uppercase font-bold tracking-wider text-slate-400">
            Now Serving in Clinic
          </div>
          <span className="text-6xl sm:text-7xl font-black text-amber-400 tracking-tight font-mono">
            {ticket.currentServing}
          </span>
          <p className="text-xs text-slate-400">
            Patient currently in consultation room
          </p>
        </div>

        {/* Your Number */}
        <div className="bg-gradient-to-br from-teal-900/60 to-cyan-900/60 rounded-3xl p-6 border-2 border-teal-500/50 flex flex-col items-center justify-center text-center space-y-2 relative overflow-hidden shadow-inner">
          <div className="absolute top-3 left-4 text-[10px] uppercase font-bold tracking-wider text-teal-300">
            Your Queue Number
          </div>
          <span className="text-6xl sm:text-7xl font-black text-white tracking-tight font-mono">
            {ticket.ticketNumber}
          </span>
          <div className="flex items-center gap-1.5 text-xs text-teal-200">
            <CheckCircle2 className="w-4 h-4 text-teal-400" />
            <span>
              Patient: <strong>{ticket.patientName}</strong>
            </span>
          </div>
        </div>
      </div>

      {/* Live Wait Stats Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-800 text-center">
        <div className="p-4 rounded-2xl bg-slate-800/40">
          <span className="text-xs text-slate-400 block">
            Patients Ahead of You
          </span>
          <span className="text-2xl font-black text-white mt-1 block">
            {ticket.patientsAhead > 0
              ? `${ticket.patientsAhead} patients`
              : "Your turn now!"}
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-slate-800/40">
          <span className="text-xs text-slate-400 block">
            Estimated Wait Time
          </span>
          <span className="text-2xl font-black text-teal-400 mt-1 block">
            ~{ticket.estimatedWaitMinutes} mins
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-slate-800/40 col-span-2 sm:col-span-1">
          <span className="text-xs text-slate-400 block">
            Audio Announcement
          </span>
          <button
            type="button"
            onClick={onToggleSound}
            className={`mt-1.5 px-3 py-1 rounded-full text-xs font-bold transition-colors inline-flex items-center gap-1.5 ${
              soundEnabled
                ? "bg-teal-500/20 text-teal-300"
                : "bg-slate-700 text-slate-400"
            }`}
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>{soundEnabled ? "Chime Active" : "Muted"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

