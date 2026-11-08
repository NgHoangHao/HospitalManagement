"use client";

import React from "react";
import { X } from "lucide-react";
import { PatientInvoiceDTO } from "../../types";
import { formatBillingDateTime } from "./BillingHeader";

interface PaymentDetailsModalProps {
  invoice: PatientInvoiceDTO | null;
  onClose: () => void;
}

export function PaymentDetailsModal({
  invoice,
  onClose,
}: PaymentDetailsModalProps) {
  if (!invoice) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 border border-slate-100 shadow-2xl max-h-[85vh] flex flex-col">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <h3 className="font-bold text-slate-900 text-base">
              Payment Details
            </h3>
            <p className="text-xs text-slate-400 font-mono">
              Invoice: {invoice.invoiceCode || invoice.invoiceId}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-y-auto space-y-3 flex-1 pr-1">
          {invoice.payments && invoice.payments.length > 0 ? (
            invoice.payments.map((payment, idx) => {
              const succeeded = Boolean(payment.isSuccess ?? payment.success);
              return (
                <div
                  key={payment.paymentId || idx}
                  className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800">
                      #{idx + 1} • {payment.paymentMethod || "PAYMENT"}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        succeeded
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-rose-50 text-rose-700 border border-rose-200"
                      }`}
                    >
                      {succeeded ? "Success" : "Failed"}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Transaction ID:</span>
                    <span className="font-mono font-semibold text-slate-700">
                      {payment.transactionId || "—"}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Paid At:</span>
                    <span className="font-medium text-slate-700">
                      {formatBillingDateTime(payment.createdAt)}
                    </span>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="py-10 text-center text-xs text-slate-400">
              No payment records found for this invoice.
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full py-2.5 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs transition-colors"
        >
          Close
        </button>
      </div>
    </div>
  );
}

