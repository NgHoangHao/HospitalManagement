"use client";

import React from "react";
import { X } from "lucide-react";
import { PatientInvoiceDTO } from "../../types";
import { formatVndAmount } from "./BillingHeader";

interface ServiceListModalProps {
  invoice: PatientInvoiceDTO | null;
  onClose: () => void;
}

export function ServiceListModal({ invoice, onClose }: ServiceListModalProps) {
  if (!invoice) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 border border-slate-100 shadow-2xl max-h-[85vh] flex flex-col">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <h3 className="font-bold text-slate-900 text-base">Service List</h3>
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

        <div className="overflow-y-auto space-y-2.5 flex-1 pr-1">
          {invoice.details && invoice.details.length > 0 ? (
            invoice.details.map((item, idx) => (
              <div
                key={item.invoiceDetailId || idx}
                className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-3 text-xs"
              >
                <div className="space-y-0.5">
                  <p className="font-bold text-slate-800">
                    {idx + 1}. {item.serviceName || "Medical Service"}
                  </p>
                  <p className="text-slate-500">
                    Unit Price: {formatVndAmount(item.unitPrice)} × Qty:{" "}
                    <strong>{item.quantity}</strong>
                  </p>
                </div>
                <div className="text-right font-black text-teal-700 whitespace-nowrap">
                  {formatVndAmount(item.lineTotal ?? item.unitPrice)}
                </div>
              </div>
            ))
          ) : (
            <div className="py-10 text-center text-xs text-slate-400">
              No services listed for this invoice.
            </div>
          )}
        </div>

        <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
          <span className="text-slate-500 font-semibold">Grand Total:</span>
          <span className="text-base font-black text-slate-900">
            {formatVndAmount(invoice.grandTotal ?? invoice.totalAmount)}
          </span>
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

