"use client";

import React from "react";
import { Loader2 } from "lucide-react";
import { AppointmentInfo } from "../../types";
import { outlineBtn, primaryBtn } from "../../data/booking";

interface BookingReviewStepProps {
  loading: boolean;
  error: string | null;
  info: AppointmentInfo | null;
  rows: [string, string | undefined][];
  submitting: boolean;
  onBack: () => void;
  onConfirm: () => void;
}

export function BookingReviewStep({
  loading,
  error,
  info,
  rows,
  submitting,
  onBack,
  onConfirm,
}: BookingReviewStepProps) {
  return (
    <div>
      <h1 className="text-lg font-bold text-slate-900">Review Appointment</h1>
      <p className="text-xs text-slate-500 mb-5">
        Check your details before proceeding to payment.
      </p>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="w-6 h-6 animate-spin text-teal-500" />
        </div>
      ) : error ? (
        <p className="text-sm text-rose-600">{error}</p>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 px-6 py-2">
          {rows
            .filter(([, v]) => v)
            .map(([k, v]) => (
              <div
                key={k}
                className="flex justify-between py-4 text-xs border-b border-slate-100 last:border-0"
              >
                <span className="text-slate-500">{k}</span>
                <span className="font-bold text-slate-900">{v}</span>
              </div>
            ))}
        </div>
      )}

      <div className="flex justify-between mt-8">
        <button className={outlineBtn} disabled={submitting} onClick={onBack}>
          Back
        </button>
        <button
          className={primaryBtn}
          disabled={!info || submitting}
          onClick={onConfirm}
        >
          {submitting ? "Processing..." : "Confirm"}
        </button>
      </div>
    </div>
  );
}

