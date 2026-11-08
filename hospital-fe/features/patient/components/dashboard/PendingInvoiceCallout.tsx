"use client";

import React from "react";
import Link from "next/link";
import { AlertCircle, QrCode } from "lucide-react";
import { Invoice } from "../../types";

interface PendingInvoiceCalloutProps {
  pendingInvoice: Invoice | null;
}

export function PendingInvoiceCallout({
  pendingInvoice,
}: PendingInvoiceCalloutProps) {
  if (!pendingInvoice) return null;

  return (
    <div className="rounded-2xl border border-amber-300 bg-amber-50/50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
      <div className="flex items-center gap-2.5">
        <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0" />
        <div>
          <span className="font-bold text-slate-900 block">
            {pendingInvoice.title}
          </span>
          <span className="text-slate-500">
            Outpatient settlement due:{" "}
            <strong className="text-rose-600 text-sm">
              {pendingInvoice.totalAmount.toLocaleString("en-US")} VND
            </strong>
          </span>
        </div>
      </div>
      <Link
        href={`/patient/billing/${pendingInvoice.id}`}
        className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-xs whitespace-nowrap"
      >
        <QrCode className="w-3.5 h-3.5" />
        <span>Scan VietQR Now</span>
      </Link>
    </div>
  );
}

