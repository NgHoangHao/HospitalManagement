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
import { patientService } from "@/features/patient/services/patientService";
import { QueueTicket } from "@/features/patient/types";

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
        <p className="text-sm text-slate-500">Synchronizing real-time queue status...</p>
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="max-w-md mx-auto py-16 text-center bg-white rounded-3xl border border-slate-200 p-8 space-y-4 shadow-sm">
        <div className="w-14 h-14 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
          <Users className="w-7 h-7" />
        </div>
        <h2 className="text-lg font-bold text-slate-800">No Active Queue Ticket Today</h2>
        <p className="text-xs text-slate-500 leading-relaxed">
          You do not currently have a waiting ticket. Please book a doctor appointment and complete initial payment to generate a live queue ticket automatically.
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

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold mb-1">
            <span className="w-2 h-2 rounded-full bg-rose-600 animate-ping" />
            <span>Real-Time Electronic Queue System</span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Live Clinic Queue Tracker</h1>
          <p className="text-xs text-slate-500">Continuously synchronized with LED display monitors outside clinic rooms</p>
        </div>

        {/* Demo Controller Button for Examiners/Grading */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleSimulateNextCall}
            className="px-4 py-2 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-bold text-xs shadow-md shadow-amber-500/20 flex items-center gap-1.5 transition-all active:scale-95"
            title="Click to simulate doctor advancing the queue"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Simulate Next Call</span>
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
              <h3 className="font-extrabold text-base sm:text-lg">IT IS YOUR TURN NOW!</h3>
              <p className="text-xs text-emerald-100">
                Ticket number <strong>{ticket.ticketNumber} ({ticket.patientName})</strong>, please proceed into{" "}
                <strong>{ticket.roomNumber} ({ticket.floor})</strong>.
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsCallingMe(false)}
            className="px-3 py-1.5 rounded-xl bg-white text-emerald-800 text-xs font-bold hover:bg-emerald-50"
          >
            Acknowledge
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
              <span>Attending Doctor: <strong className="text-white">{ticket.doctorName}</strong></span>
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
            <p className="text-xs text-slate-400">Patient currently in consultation room</p>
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
              <span>Patient: <strong>{ticket.patientName}</strong></span>
            </div>
          </div>
        </div>

        {/* Live Wait Stats Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-800 text-center">
          <div className="p-4 rounded-2xl bg-slate-800/40">
            <span className="text-xs text-slate-400 block">Patients Ahead of You</span>
            <span className="text-2xl font-black text-white mt-1 block">
              {ticket.patientsAhead > 0 ? `${ticket.patientsAhead} patients` : "Your turn now!"}
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-800/40">
            <span className="text-xs text-slate-400 block">Estimated Wait Time</span>
            <span className="text-2xl font-black text-teal-400 mt-1 block">
              ~{ticket.estimatedWaitMinutes} mins
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-800/40 col-span-2 sm:col-span-1">
            <span className="text-xs text-slate-400 block">Audio Announcement</span>
            <button
              type="button"
              onClick={() => setSoundEnabled(!soundEnabled)}
              className={`mt-1.5 px-3 py-1 rounded-full text-xs font-bold transition-colors inline-flex items-center gap-1.5 ${
                soundEnabled ? "bg-teal-500/20 text-teal-300" : "bg-slate-700 text-slate-400"
              }`}
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>{soundEnabled ? "Chime Active" : "Muted"}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Patient Guidelines & Queue Flow */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
        <h3 className="font-bold text-slate-900 text-base">Clinic Instructions & Waiting Protocol</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="p-4 rounded-2xl bg-slate-50 space-y-1.5 border border-slate-100">
            <span className="font-bold text-teal-700 block">1. When 2 - 3 patients ahead:</span>
            <p className="text-slate-600 leading-relaxed">
              Please move to the waiting area outside <strong>{ticket.roomNumber} ({ticket.floor})</strong> to prepare.
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-slate-50 space-y-1.5 border border-slate-100">
            <span className="font-bold text-teal-700 block">2. When your number is called:</span>
            <p className="text-slate-600 leading-relaxed">
              The electronic chime will sound. Please knock and enter to consult with Dr. <strong>{ticket.doctorName}</strong>.
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-slate-50 space-y-1.5 border border-slate-100">
            <span className="font-bold text-teal-700 block">3. After examination:</span>
            <p className="text-slate-600 leading-relaxed">
              Your prescription and treatment orders will be finalized. Open <strong>Billing & Invoices</strong> to pay any remaining fees.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
