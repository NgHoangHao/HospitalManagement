"use client";

import React from "react";
import { Clock } from "lucide-react";
import { BookSlotResult } from "../../types";
import { formatVnd, outlineBtn } from "../../data/booking";

interface BookingPaymentStepProps {
  payment: BookSlotResult;
  mm: string;
  ss: string;
  onCancel: () => void;
}

export function BookingPaymentStep({
  payment,
  mm,
  ss,
  onCancel,
}: BookingPaymentStepProps) {
  return (
    <div>
      <h1 className="text-lg font-bold text-slate-900">Payment</h1>
      <p className="text-xs text-slate-500 mb-5">
        Scan the QR code to pay and receive your queue number.
      </p>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 max-w-lg mx-auto text-center">
        <p className="text-xs font-bold text-slate-900 mb-4">Scan QR to Pay</p>
        {payment.qrCodeUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={payment.qrCodeUrl}
            alt="VietQR"
            className="w-full max-w-[420px] aspect-square mx-auto object-contain rounded-xl border border-slate-100"
          />
        ) : (
          <p className="text-sm text-rose-600">QR code unavailable.</p>
        )}

        <div className="mt-4 space-y-1 text-xs">
          {payment.transferContent && (
            <p className="text-slate-500">
              Transfer content:{" "}
              <span className="font-bold text-slate-900">
                {payment.transferContent}
              </span>
            </p>
          )}
          {payment.amount != null && (
            <p className="text-slate-500">
              Amount:{" "}
              <span className="font-bold text-teal-600">
                {formatVnd(payment.amount)}
              </span>
            </p>
          )}
        </div>

        <p className="mt-4 text-[11px] text-slate-500">
          Payment time remaining:
        </p>
        <p className="flex items-center justify-center gap-1.5 text-2xl font-bold text-rose-500">
          <Clock className="w-5 h-5" />
          {mm}:{ss}
        </p>
      </div>

      <div className="flex justify-start mt-8">
        <button className={outlineBtn} onClick={onCancel}>
          Cancel Transaction
        </button>
      </div>
    </div>
  );
}

