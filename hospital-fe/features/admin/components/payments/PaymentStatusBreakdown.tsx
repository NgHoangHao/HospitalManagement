"use client";

import React from "react";
import { PaymentStatusSummary } from "@/features/admin/types/payment";

interface PaymentStatusBreakdownProps {
  breakdown: PaymentStatusSummary[];
}

export function PaymentStatusBreakdown({ breakdown }: PaymentStatusBreakdownProps) {
  const totalCount = breakdown.reduce((acc, curr) => acc + curr.count, 0);

  return (
    <div className="flex flex-col justify-between rounded-2xl border border-gray-200/80 bg-white p-5 lg:p-6 shadow-xs h-full">
      <div>
        {/* Title */}
        <h2 className="text-base font-bold text-gray-900 tracking-tight mb-4">
          Payment Status
        </h2>

        {/* Progress Breakdown Bars */}
        <div className="space-y-4">
          {breakdown.map((item) => (
            <div key={item.status} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-gray-800">{item.status}</span>
                <div className="flex items-center gap-1.5">
                  <span className="text-gray-900 font-bold">{item.count}</span>
                  <span className="text-gray-400 font-normal">
                    ({item.percentage}%)
                  </span>
                </div>
              </div>

              {/* Progress bar container */}
              <div className="h-2 w-full rounded-full bg-gray-100 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${item.percentage}%`,
                    backgroundColor: item.color,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Summary */}
      <div className="mt-6 pt-4 border-t border-gray-100 flex items-center justify-between">
        <span className="text-xs font-semibold text-gray-500">
          Total Transactions
        </span>
        <span className="text-2xl font-extrabold text-gray-900">
          {totalCount}
        </span>
      </div>
    </div>
  );
}
