"use client";

import React from "react";
import { RefreshCw, ShieldCheck } from "lucide-react";

interface BillingHeaderProps {
  refreshing?: boolean;
  onRefresh?: () => void;
}

export function formatBillingDateTime(
  value: string | null | undefined
): string {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatVndAmount(value: number | null | undefined): string {
  return `${Number(value ?? 0).toLocaleString("en-US")} VND`;
}

export function BillingHeader({
  refreshing = false,
  onRefresh,
}: BillingHeaderProps = {}) {
  return (
    <>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Billing & Invoices
          </h1>
          <p className="text-xs text-slate-500">
            Manage your hospital invoices, view service breakdowns, payment
            records, and settle unpaid bills via QR code
          </p>
        </div>
        {onRefresh && (
          <button
            type="button"
            onClick={onRefresh}
            disabled={refreshing}
            className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-60 text-xs font-semibold text-slate-700 transition-colors"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 text-teal-600 ${
                refreshing ? "animate-spin" : ""
              }`}
            />
            <span>Refresh</span>
          </button>
        )}
      </div>

      {/* Info Banner */}
      <div className="p-4 rounded-3xl bg-gradient-to-r from-teal-50 via-cyan-50 to-blue-50 border border-teal-200/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs">
        <div className="space-y-1">
          <span className="font-bold text-teal-900 flex items-center gap-1.5 text-sm">
            <ShieldCheck className="w-4 h-4 text-teal-600" />
            Electronic Billing & VietQR Settlement
          </span>
          <p className="text-slate-600 leading-relaxed">
            Use <strong>View Detail</strong> to inspect payment transactions,{" "}
            <strong>View Service</strong> to review billed medical services, and{" "}
            <strong>Pay QRCode</strong> on unpaid invoices to complete payment.
          </p>
        </div>
      </div>
    </>
  );
}

