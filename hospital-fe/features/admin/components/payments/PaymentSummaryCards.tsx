"use client";

import React from "react";
import { TrendingUp, Clock, AlertCircle, CreditCard } from "lucide-react";
import { PaymentMetrics } from "@/features/admin/types/payment";
import { formatVND } from "@/features/admin/services/payment.service";

interface PaymentSummaryCardsProps {
  metrics: PaymentMetrics | null;
  loading?: boolean;
}

export function PaymentSummaryCards({ metrics, loading }: PaymentSummaryCardsProps) {
  const m = metrics ?? {
    totalRevenue: 0,
    revenueTransactions: 0,
    revenueChangePercentage: 0,
    pendingAmount: 0,
    pendingCount: 0,
    failedOrRefundedCount: 0,
    avgPerVisitAmount: 0,
    collectedToday: 0,
    totalBilled: 0,
    totalOutstanding: 0,
    totalInvoices: 0,
  };

  if (loading && !metrics) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-5">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-36 rounded-2xl border border-gray-200/80 bg-white p-5 animate-pulse"
          >
            <div className="h-10 w-10 rounded-xl bg-gray-100 mb-4" />
            <div className="h-3 w-24 rounded bg-gray-100 mb-2" />
            <div className="h-7 w-32 rounded bg-gray-100" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-5">
      {/* Card 1 — Total Revenue */}
      <div className="flex flex-col justify-between rounded-2xl border border-gray-200/80 bg-white p-5 shadow-xs transition-all hover:shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 border border-emerald-100">
            <TrendingUp className="h-5 w-5 text-emerald-600" aria-hidden="true" />
          </div>
          {typeof m.collectedToday === "number" && (
            <div className="inline-flex items-center text-[11px] font-semibold px-2 py-0.5 rounded-md text-emerald-700 bg-emerald-50 border border-emerald-200/60">
              <span>Today: {formatVND(m.collectedToday)}</span>
            </div>
          )}
        </div>
        <div>
          <p className="text-xs font-medium text-gray-500 mb-0.5">Total Collected</p>
          <p className="text-2xl font-extrabold text-gray-900 tracking-tight">
            {formatVND(m.totalRevenue)}
          </p>
        </div>
        <div className="mt-3 pt-2.5 border-t border-gray-100 text-xs text-gray-400 font-normal">
          {m.revenueTransactions} paid invoice(s)
        </div>
      </div>

      {/* Card 2 — Pending Payments */}
      <div className="flex flex-col justify-between rounded-2xl border border-gray-200/80 bg-white p-5 shadow-xs transition-all hover:shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 border border-amber-100">
            <Clock className="h-5 w-5 text-amber-600" aria-hidden="true" />
          </div>
        </div>
        <div>
          <p className="text-xs font-medium text-gray-500 mb-0.5">Pending / Outstanding</p>
          <p className="text-2xl font-extrabold text-gray-900 tracking-tight">
            {formatVND(m.pendingAmount)}
          </p>
        </div>
        <div className="mt-3 pt-2.5 border-t border-gray-100 text-xs text-gray-400 font-normal">
          {m.pendingCount} awaiting payment
        </div>
      </div>

      {/* Card 3 — Cancelled / Failed */}
      <div className="flex flex-col justify-between rounded-2xl border border-gray-200/80 bg-white p-5 shadow-xs transition-all hover:shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 border border-rose-100">
            <AlertCircle className="h-5 w-5 text-rose-600" aria-hidden="true" />
          </div>
        </div>
        <div>
          <p className="text-xs font-medium text-gray-500 mb-0.5">Cancelled Invoices</p>
          <p className="text-2xl font-extrabold text-gray-900 tracking-tight">
            {m.failedOrRefundedCount}
          </p>
        </div>
        <div className="mt-3 pt-2.5 border-t border-gray-100 text-xs text-gray-400 font-normal">
          of {m.totalInvoices ?? m.revenueTransactions + m.pendingCount + m.failedOrRefundedCount} total invoices
        </div>
      </div>

      {/* Card 4 — Avg. Per Visit */}
      <div className="flex flex-col justify-between rounded-2xl border border-gray-200/80 bg-white p-5 shadow-xs transition-all hover:shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 border border-teal-100">
            <CreditCard className="h-5 w-5 text-teal-600" aria-hidden="true" />
          </div>
        </div>
        <div>
          <p className="text-xs font-medium text-gray-500 mb-0.5">Avg. Paid Invoice</p>
          <p className="text-2xl font-extrabold text-gray-900 tracking-tight">
            {formatVND(m.avgPerVisitAmount)}
          </p>
        </div>
        <div className="mt-3 pt-2.5 border-t border-gray-100 text-xs text-gray-400 font-normal">
          total billed: {formatVND(m.totalBilled ?? 0)}
        </div>
      </div>
    </div>
  );
}
