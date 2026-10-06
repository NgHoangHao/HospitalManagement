"use client";

import React from "react";
import { TrendingUp, Clock, AlertCircle, CreditCard } from "lucide-react";
import { PaymentMetrics } from "@/features/admin/types/payment";
import { formatVND } from "@/features/admin/services/payment.service";

interface PaymentSummaryCardsProps {
  metrics: PaymentMetrics | null;
}

export function PaymentSummaryCards({ metrics }: PaymentSummaryCardsProps) {
  const m = metrics || {
    totalRevenue: 2710000,
    revenueTransactions: 10,
    revenueChangePercentage: 12.4,
    pendingAmount: 750000,
    pendingCount: 3,
    failedOrRefundedCount: 2,
    avgPerVisitAmount: 271000,
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-5">
      {/* Card 1 — Total Revenue */}
      <div className="flex flex-col justify-between rounded-2xl border border-gray-200/80 bg-white p-5 shadow-xs transition-all hover:shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 border border-emerald-100">
            <TrendingUp className="h-5 w-5 text-emerald-600" aria-hidden="true" />
          </div>
          <div className="inline-flex items-center text-xs font-semibold px-2 py-0.5 rounded-md text-emerald-700 bg-emerald-50 border border-emerald-200/60">
            <span>↗ +{m.revenueChangePercentage}%</span>
          </div>
        </div>
        <div>
          <p className="text-xs font-medium text-gray-500 mb-0.5">Total Revenue</p>
          <p className="text-2xl font-extrabold text-gray-900 tracking-tight">
            {formatVND(m.totalRevenue)}
          </p>
        </div>
        <div className="mt-3 pt-2.5 border-t border-gray-100 text-xs text-gray-400 font-normal">
          {m.revenueTransactions} transactions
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
          <p className="text-xs font-medium text-gray-500 mb-0.5">Pending Payments</p>
          <p className="text-2xl font-extrabold text-gray-900 tracking-tight">
            {formatVND(m.pendingAmount)}
          </p>
        </div>
        <div className="mt-3 pt-2.5 border-t border-gray-100 text-xs text-gray-400 font-normal">
          {m.pendingCount} awaiting
        </div>
      </div>

      {/* Card 3 — Failed / Refunded */}
      <div className="flex flex-col justify-between rounded-2xl border border-gray-200/80 bg-white p-5 shadow-xs transition-all hover:shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 border border-rose-100">
            <AlertCircle className="h-5 w-5 text-rose-600" aria-hidden="true" />
          </div>
        </div>
        <div>
          <p className="text-xs font-medium text-gray-500 mb-0.5">Failed / Refunded</p>
          <p className="text-2xl font-extrabold text-gray-900 tracking-tight">
            {m.failedOrRefundedCount}
          </p>
        </div>
        <div className="mt-3 pt-2.5 border-t border-gray-100 text-xs text-gray-400 font-normal">
          transactions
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
          <p className="text-xs font-medium text-gray-500 mb-0.5">Avg. Per Visit</p>
          <p className="text-2xl font-extrabold text-gray-900 tracking-tight">
            {formatVND(m.avgPerVisitAmount)}
          </p>
        </div>
        <div className="mt-3 pt-2.5 border-t border-gray-100 text-xs text-gray-400 font-normal">
          consultation fee
        </div>
      </div>
    </div>
  );
}
