"use client";

import React from "react";
import { QueueTicket } from "../../types";

interface QueueGuidelinesProps {
  ticket: QueueTicket;
}

export function QueueGuidelines({ ticket }: QueueGuidelinesProps) {
  return (
    <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
      <h3 className="font-bold text-slate-900 text-base">
        Clinic Instructions & Waiting Protocol
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
        <div className="p-4 rounded-2xl bg-slate-50 space-y-1.5 border border-slate-100">
          <span className="font-bold text-teal-700 block">
            1. When 2 - 3 patients ahead:
          </span>
          <p className="text-slate-600 leading-relaxed">
            Please move to the waiting area outside{" "}
            <strong>
              {ticket.roomNumber} ({ticket.floor})
            </strong>{" "}
            to prepare.
          </p>
        </div>
        <div className="p-4 rounded-2xl bg-slate-50 space-y-1.5 border border-slate-100">
          <span className="font-bold text-teal-700 block">
            2. When your number is called:
          </span>
          <p className="text-slate-600 leading-relaxed">
            The electronic chime will sound. Please knock and enter to consult
            with Dr. <strong>{ticket.doctorName}</strong>.
          </p>
        </div>
        <div className="p-4 rounded-2xl bg-slate-50 space-y-1.5 border border-slate-100">
          <span className="font-bold text-teal-700 block">
            3. After examination:
          </span>
          <p className="text-slate-600 leading-relaxed">
            Your prescription and treatment orders will be finalized. Open{" "}
            <strong>Billing & Invoices</strong> to pay any remaining fees.
          </p>
        </div>
      </div>
    </div>
  );
}

