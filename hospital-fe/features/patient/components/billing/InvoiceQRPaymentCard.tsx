"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  QrCode,
  ShieldCheck,
  Loader2,
  XCircle,
  CheckCircle2,
} from "lucide-react";

interface InvoiceQRPaymentCardProps {
  displayCode: string;
  displayAmount: number | null;
  transferContent: string;
  qrCodeUrl: string | null;
  loading: boolean;
  cancelling: boolean;
  confirming: boolean;
  confirmError: string | null;
  error: string | null;
  isPaid?: boolean;
  onConfirmPayment: () => void;
  onCancelInvoice: () => void;
}

export function InvoiceQRPaymentCard({
  displayCode,
  displayAmount,
  transferContent,
  qrCodeUrl,
  loading,
  cancelling,
  confirming,
  confirmError,
  error,
  isPaid = false,
  onConfirmPayment,
  onCancelInvoice,
}: InvoiceQRPaymentCardProps) {
  return (
    <div className="max-w-xl mx-auto space-y-6">
      {/* Top navigation */}
      <div className="flex items-center justify-between">
        <Link
          href="/patient/billing"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-teal-700 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Billing & Invoices</span>
        </Link>
      </div>

      {/* Main QR Payment Card */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-teal-700 to-cyan-700 p-6 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-white/20 flex items-center justify-center">
              <QrCode className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-lg">VietQR Invoice Payment</h1>
              <p className="text-xs text-teal-100 font-mono">
                Invoice: {displayCode}
              </p>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-[11px] font-semibold">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Secure VietQR</span>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6 text-center">
          {isPaid ? (
            <div className="py-10 space-y-4 text-center">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <div className="space-y-1">
                <h2 className="text-lg font-bold text-emerald-700">
                  Payment Successful!
                </h2>
                <p className="text-xs text-slate-500">
                  Invoice{" "}
                  <span className="font-mono font-bold text-slate-700">
                    {displayCode}
                  </span>{" "}
                  has been settled via VietQR.
                </p>
                {displayAmount !== null && (
                  <p className="text-sm font-black text-emerald-700 pt-1">
                    {Number(displayAmount).toLocaleString("en-US")} VND
                  </p>
                )}
              </div>
              <Link
                href="/patient/billing"
                className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs shadow-sm transition-all"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Billing &amp; Invoices</span>
              </Link>
            </div>
          ) : loading ? (
            <div className="py-16 flex flex-col items-center justify-center gap-3 text-slate-500 text-xs">
              <Loader2 className="w-8 h-8 animate-spin text-teal-600" />
              <span>Generating QR Code...</span>
            </div>
          ) : error ? (
            <div className="py-12 space-y-3 text-center">
              <XCircle className="w-10 h-10 text-rose-500 mx-auto" />
              <p className="text-sm font-bold text-rose-700">{error}</p>
            </div>
          ) : (
            <>
              <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200/80 flex flex-col items-center">
                {qrCodeUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={qrCodeUrl}
                    alt="Invoice VietQR"
                    className="w-full max-w-[340px] aspect-square object-contain rounded-xl bg-white p-3 border border-slate-100 shadow-xs"
                  />
                ) : (
                  <p className="text-xs text-rose-600 py-10">
                    QR code unavailable.
                  </p>
                )}
                <p className="text-xs text-slate-500 mt-3 max-w-xs">
                  Scan this QR code with your banking app to complete the
                  invoice payment.
                </p>
                <div className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-medium text-teal-700">
                  <Loader2 className="w-3 h-3 animate-spin" />
                  <span>Waiting for transfer confirmation...</span>
                </div>
              </div>

              <div className="space-y-2 text-xs text-left bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <div className="flex justify-between py-1 border-b border-slate-200/60">
                  <span className="text-slate-500">Invoice Code:</span>
                  <span className="font-mono font-bold text-slate-800">
                    {displayCode}
                  </span>
                </div>
                {transferContent && (
                  <div className="flex justify-between py-1 border-b border-slate-200/60">
                    <span className="text-slate-500">Transfer Content:</span>
                    <span className="font-mono font-bold text-teal-700">
                      {transferContent}
                    </span>
                  </div>
                )}
                {displayAmount !== null && (
                  <div className="flex justify-between py-1">
                    <span className="text-slate-500">Total Amount:</span>
                    <span className="font-black text-rose-600 text-sm">
                      {Number(displayAmount).toLocaleString("en-US")} VND
                    </span>
                  </div>
                )}
              </div>
            </>
          )}

          {/* Action Buttons */}
          {!isPaid && !loading && !error && (
            <div className="pt-2 border-t border-slate-100 space-y-3">
              {confirmError && (
                <p className="text-xs text-rose-600 text-center">
                  {confirmError}
                </p>
              )}
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  disabled={cancelling || confirming}
                  onClick={onCancelInvoice}
                  className="w-full py-3 rounded-2xl bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white font-bold text-xs shadow-sm shadow-rose-600/20 flex items-center justify-center gap-2 transition-all"
                >
                  {cancelling ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Cancelling Invoice...</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4" />
                      <span>Cancel Invoice</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  disabled={confirming || cancelling}
                  onClick={onConfirmPayment}
                  className="w-full py-3 rounded-2xl bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white font-bold text-xs shadow-sm shadow-teal-600/20 flex items-center justify-center gap-2 transition-all"
                >
                  {confirming ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Checking Payment...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>I Have Paid</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

