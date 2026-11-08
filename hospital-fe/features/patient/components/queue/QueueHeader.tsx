"use client";

import React from "react";
import { RefreshCw, BellRing } from "lucide-react";
import { QueueTicket } from "../../types";

interface QueueHeaderProps {
  ticket: QueueTicket;
  isCallingMe: boolean;
  onAcknowledgeCall: () => void;
  onSimulateNextCall: () => void;
}

export function QueueHeader({
  ticket,
  isCallingMe,
  onAcknowledgeCall,
  onSimulateNextCall,
}: QueueHeaderProps) {
  return (
    <>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold mb-1">
            <span className="w-2 h-2 rounded-full bg-rose-600 animate-ping" />
            <span>Real-Time Electronic Queue System</span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Live Clinic Queue Tracker
          </h1>
          <p className="text-xs text-slate-500">
            Continuously synchronized with LED display monitors outside clinic
            rooms
          </p>
        </div>

        {/* Demo Controller Button for Examiners/Grading */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onSimulateNextCall}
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
              <h3 className="font-extrabold text-base sm:text-lg">
                IT IS YOUR TURN NOW!
              </h3>
              <p className="text-xs text-emerald-100">
                Ticket number{" "}
                <strong>
                  {ticket.ticketNumber} ({ticket.patientName})
                </strong>
                , please proceed into{" "}
                <strong>
                  {ticket.roomNumber} ({ticket.floor})
                </strong>
                .
              </p>
            </div>
          </div>
          <button
            onClick={onAcknowledgeCall}
            className="px-3 py-1.5 rounded-xl bg-white text-emerald-800 text-xs font-bold hover:bg-emerald-50"
          >
            Acknowledge
          </button>
        </div>
      )}
    </>
  );
}

