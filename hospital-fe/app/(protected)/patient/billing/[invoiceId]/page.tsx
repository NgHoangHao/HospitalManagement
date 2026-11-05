"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  QrCode,
  ShieldCheck,
  Loader2,
  XCircle,
} from "lucide-react";
import {
  patientService,
  PatientInvoiceDTO,
} from "@/features/patient/services/patientService";

export default function InvoiceQRCodePaymentPage() {
  const params = useParams();
  const router = useRouter();
  const invoiceId = params.invoiceId as string;

  const [qrCodeUrl, setQrCodeUrl] = useState<string | null>(null);
  const [invoiceInfo, setInvoiceInfo] = useState<PatientInvoiceDTO | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadQrCode() {
      setLoading(true);
      setError(null);
      try {
        if (typeof window !== "undefined") {
          const cachedInfo = sessionStorage.getItem(
            `invoice_info_${invoiceId}`
          );
          if (cachedInfo) {
            try {
              setInvoiceInfo(JSON.parse(cachedInfo));
            } catch {
              /* ignore invalid json */
            }
          }

          const cachedQr = sessionStorage.getItem(`invoice_qr_${invoiceId}`);
          if (cachedQr) {
            setQrCodeUrl(cachedQr);
            setLoading(false);
            return;
          }
        }

        const url = await patientService.getInvoiceQRCode(invoiceId);
        setQrCodeUrl(url);
      } catch (err) {
        console.error("Failed to fetch invoice QR code:", err);
        setError("Could not load QR code for this invoice.");
      } finally {
        setLoading(false);
      }
    }

    if (invoiceId) {
      void loadQrCode();
    }
  }, [invoiceId]);

  const handleCancelInvoice = async () => {
    setCancelling(true);
    try {
      await patientService.cancelInvoice(invoiceId);
      if (typeof window !== "undefined") {
        sessionStorage.removeItem(`invoice_qr_${invoiceId}`);
        sessionStorage.removeItem(`invoice_info_${invoiceId}`);
      }
      router.push("/patient/billing");
    } catch (err) {
      console.error("Failed to cancel invoice:", err);
      alert("Failed to cancel the invoice. Please try again.");
    } finally {
      setCancelling(false);
    }
  };

  const displayCode =
    invoiceInfo?.invoiceCode ||
    (invoiceId ? `INV-${invoiceId.slice(0, 8).toUpperCase()}` : "—");
  const displayAmount =
    invoiceInfo?.grandTotal ?? invoiceInfo?.totalAmount ?? null;
  const transferContent = invoiceId ? `HD ${invoiceId.slice(0, 8)}` : "";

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
          {loading ? (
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

          {/* Cancel Button */}
          <div className="pt-2 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              disabled={cancelling}
              onClick={handleCancelInvoice}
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
          </div>
        </div>
      </div>
    </div>
  );
}
