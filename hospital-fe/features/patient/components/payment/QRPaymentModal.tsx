"use client";

import React, { useState, useEffect } from "react";
import {
  QrCode,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Copy,
  Check,
  X,
  Building2,
} from "lucide-react";

interface QRPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPaymentSuccess: () => void;
  amount: number;
  invoiceCode: string;
  title: string;
  patientName: string;
  isFinalPayment?: boolean;
}

export const QRPaymentModal: React.FC<QRPaymentModalProps> = ({
  isOpen,
  onClose,
  onPaymentSuccess,
  amount,
  invoiceCode,
  title,
  patientName,
  isFinalPayment = false,
}) => {
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState(600); // 10 minutes countdown
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setTimeLeft(600);
    const interval = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [isOpen]);

  if (!isOpen) return null;

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const formattedTime = `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;

  const bankInfo = {
    bankName: "MB Bank (Military Commercial Joint Stock Bank)",
    accountNumber: "09123456789",
    accountHolder: "BENH VIEN QUOC TE MEDLINK EIU",
    amount,
    transferContent: `MEDLINK ${invoiceCode}`,
  };

  const handleCopy = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleSimulatePayment = () => {
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      onPaymentSuccess();
    }, 1200);
  };

  // VietQR quick URL generator
  const qrUrl = `https://api.vietqr.io/image/970422-09123456789-qT4v6mZ.jpg?accountName=BENH%20VIEN%20QUOC%20TE%20MEDLINK&amount=${amount}&addInfo=MEDLINK%20${invoiceCode}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-teal-700 to-cyan-700 p-5 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
              <QrCode className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-base">
                {isFinalPayment ? "VietQR Hospital Bill Settlement" : "Initial Consultation Fee Payment"}
              </h3>
              <p className="text-xs text-teal-100">{invoiceCode} • {patientName}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-white/20 text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-4">
          {/* Countdown & Security Alert */}
          <div className="flex items-center justify-between p-3 rounded-2xl bg-amber-50 border border-amber-200/60 text-xs">
            <div className="flex items-center gap-1.5 text-amber-800 font-medium">
              <ShieldCheck className="w-4 h-4 text-amber-600" />
              <span>256-bit Secure Transaction</span>
            </div>
            <div className="flex items-center gap-1 font-bold text-amber-900">
              <Clock className="w-3.5 h-3.5" />
              <span>Time remaining: {formattedTime}</span>
            </div>
          </div>

          {/* QR Code Presentation Box */}
          <div className="flex flex-col items-center justify-center p-4 bg-slate-50 rounded-2xl border border-slate-200">
            <div className="bg-white p-3 rounded-2xl shadow-sm border border-slate-200/80 mb-2">
              <img
                src={qrUrl}
                alt="VietQR Payment"
                className="w-48 h-48 sm:w-56 sm:h-56 object-contain rounded-lg"
                onError={(e) => {
                  // Fallback if external API has network latency
                  (e.target as HTMLElement).style.display = "none";
                }}
              />
              {/* Fallback QR design if image fails */}
              <div className="hidden w-48 h-48 rounded-lg bg-teal-50 border-2 border-dashed border-teal-300 flex-col items-center justify-center text-teal-700 text-xs p-3 text-center">
                <QrCode className="w-12 h-12 mb-2 text-teal-600" />
                <span>Automated VietQR generated for invoice <strong>{invoiceCode}</strong></span>
              </div>
            </div>

            <p className="text-xs text-slate-500 text-center max-w-xs">
              Open your Banking App or E-Wallet (Vietcombank, MB, BIDV, Apple Pay...) to scan and auto-fill amount & details.
            </p>
          </div>

          {/* Bank Transfer Details */}
          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
              <span className="text-slate-500">Beneficiary Bank:</span>
              <span className="font-bold text-slate-800 flex items-center gap-1">
                <Building2 className="w-3.5 h-3.5 text-teal-600" />
                MB Bank
              </span>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
              <span className="text-slate-500">Account Number:</span>
              <div className="flex items-center gap-1.5">
                <span className="font-mono font-bold text-slate-900">{bankInfo.accountNumber}</span>
                <button
                  type="button"
                  onClick={() => handleCopy(bankInfo.accountNumber, "acc")}
                  className="p-1 rounded text-teal-600 hover:bg-teal-50"
                  title="Copy"
                >
                  {copiedField === "acc" ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
              <span className="text-slate-500">Amount:</span>
              <span className="font-black text-rose-600 text-sm">
                {amount.toLocaleString("en-US")} VND
              </span>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
              <span className="text-slate-500">Transfer Reference / Memo:</span>
              <div className="flex items-center gap-1.5">
                <span className="font-mono font-bold text-teal-700">{bankInfo.transferContent}</span>
                <button
                  type="button"
                  onClick={() => handleCopy(bankInfo.transferContent, "msg")}
                  className="p-1 rounded text-teal-600 hover:bg-teal-50"
                  title="Copy"
                >
                  {copiedField === "msg" ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex flex-col sm:flex-row items-center gap-2">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-100 transition-colors"
          >
            Close
          </button>
          <button
            type="button"
            disabled={isProcessing}
            onClick={handleSimulatePayment}
            className="w-full flex-1 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md shadow-emerald-600/20 flex items-center justify-center gap-2 transition-all"
          >
            {isProcessing ? (
              <span className="inline-flex items-center gap-1.5">
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Verifying with bank network...
              </span>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4" />
                <span>Confirm Payment Transferred</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
