"use client";

import React, { useState } from "react";
import { X, Loader2, Receipt, CreditCard, Ban } from "lucide-react";
import { InvoiceDetailView } from "@/features/admin/types/payment";
import {
  formatVND,
  mapInvoiceStatus,
  formatMethodLabel,
} from "@/features/admin/services/payment.service";
import { PaymentStatusBadge } from "./PaymentStatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface InvoiceDetailModalProps {
  invoice: InvoiceDetailView | null;
  loading?: boolean;
  cancelling?: boolean;
  onClose: () => void;
  onCancelInvoice?: (invoiceId: string, reason?: string) => Promise<void>;
}

export function InvoiceDetailModal({
  invoice,
  loading,
  cancelling,
  onClose,
  onCancelInvoice,
}: InvoiceDetailModalProps) {
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [cancelReason, setCancelReason] = useState("");

  if (!invoice && !loading) return null;

  const canCancel =
    invoice &&
    invoice.status !== "PAID" &&
    invoice.status !== "CANCELLED" &&
    invoice.status !== "REFUNDED";

  const handleConfirmCancel = async () => {
    if (!invoice || !onCancelInvoice) return;
    await onCancelInvoice(invoice.invoiceId, cancelReason.trim() || undefined);
    setConfirmCancel(false);
    setCancelReason("");
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-gray-200 bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4 sticky top-0 bg-white z-10">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 border border-teal-100">
              <Receipt className="h-4 w-4 text-teal-600" />
            </div>
            <div>
              <h3 className="text-base font-bold text-gray-900">
                {invoice ? `Invoice ${invoice.invoiceCode}` : "Loading Invoice..."}
              </h3>
              {invoice?.createdAt && (
                <p className="text-[11px] text-gray-400">
                  Created {new Date(invoice.createdAt).toLocaleString("vi-VN")}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {invoice && <PaymentStatusBadge status={mapInvoiceStatus(invoice.status)} />}
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {loading && !invoice ? (
          <div className="flex h-48 items-center justify-center gap-2 text-xs text-gray-500">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading invoice details...
          </div>
        ) : (
          invoice && (
            <div className="p-6 space-y-5 text-xs">
              {/* Patient Summary */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-xl bg-gray-50 p-4 border border-gray-100">
                <div>
                  <p className="text-[11px] text-gray-400 font-medium">Patient</p>
                  <p className="font-bold text-gray-900 mt-0.5">{invoice.patientName || "—"}</p>
                </div>
                <div>
                  <p className="text-[11px] text-gray-400 font-medium">Phone</p>
                  <p className="font-semibold text-gray-800 mt-0.5">{invoice.patientPhone || "—"}</p>
                </div>
                <div>
                  <p className="text-[11px] text-gray-400 font-medium">Preferred Method</p>
                  <p className="font-semibold text-gray-800 mt-0.5">
                    {invoice.preferredPaymentMethod
                      ? formatMethodLabel(invoice.preferredPaymentMethod)
                      : "Not selected"}
                  </p>
                </div>
              </div>

              {/* Line Items */}
              <div>
                <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-2">
                  Service Items ({invoice.details?.length ?? 0})
                </h4>
                <div className="border border-gray-100 rounded-xl overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-gray-50 text-gray-500 border-b border-gray-100">
                      <tr>
                        <th className="py-2.5 px-3 font-semibold">Service</th>
                        <th className="py-2.5 px-3 font-semibold text-right">Qty</th>
                        <th className="py-2.5 px-3 font-semibold text-right">Unit Price</th>
                        <th className="py-2.5 px-3 font-semibold text-right">Line Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {(invoice.details ?? []).length === 0 ? (
                        <tr>
                          <td colSpan={4} className="py-4 text-center text-gray-400">
                            No service line items
                          </td>
                        </tr>
                      ) : (
                        invoice.details.map((line, idx) => (
                          <tr key={line.invoiceDetailId ?? idx}>
                            <td className="py-2.5 px-3 font-medium text-gray-900">
                              {line.serviceName || line.description || "Medical Service"}
                            </td>
                            <td className="py-2.5 px-3 text-right text-gray-700">
                              {line.quantity ?? 1}
                            </td>
                            <td className="py-2.5 px-3 text-right text-gray-700">
                              {formatVND(Number(line.unitPrice ?? 0))}
                            </td>
                            <td className="py-2.5 px-3 text-right font-semibold text-gray-900">
                              {formatVND(Number(line.lineTotal ?? line.totalPrice ?? line.amount ?? 0))}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Totals Breakdown */}
              <div className="rounded-xl border border-gray-100 bg-gray-50/70 p-4 space-y-1.5">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span>{formatVND(Number(invoice.totalAmount ?? 0))}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Discount</span>
                  <span>-{formatVND(Number(invoice.discountAmount ?? 0))}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>VAT</span>
                  <span>{formatVND(Number(invoice.vat ?? 0))}</span>
                </div>
                <div className="flex justify-between font-bold text-gray-900 text-sm pt-1.5 border-t border-gray-200">
                  <span>Grand Total</span>
                  <span>{formatVND(Number(invoice.grandTotal ?? 0))}</span>
                </div>
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Paid Amount</span>
                  <span>{formatVND(Number(invoice.paidAmount ?? 0))}</span>
                </div>
                <div className="flex justify-between text-amber-700 font-semibold">
                  <span>Remaining Balance</span>
                  <span>{formatVND(Number(invoice.remainingAmount ?? 0))}</span>
                </div>
              </div>

              {/* Payment History */}
              <div>
                <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <CreditCard className="h-3.5 w-3.5 text-teal-600" />
                  Payment History ({invoice.payments?.length ?? 0})
                </h4>
                {(invoice.payments ?? []).length === 0 ? (
                  <p className="text-gray-400 italic py-2">No payments recorded yet.</p>
                ) : (
                  <div className="space-y-2">
                    {invoice.payments.map((p) => (
                      <div
                        key={p.paymentId}
                        className="flex items-center justify-between rounded-xl border border-gray-100 px-3.5 py-2.5 bg-white"
                      >
                        <div>
                          <p className="font-semibold text-gray-900">
                            {p.paymentMethod ? formatMethodLabel(p.paymentMethod) : "Payment"}
                            {p.transactionId ? ` · #${p.transactionId}` : ""}
                          </p>
                          <p className="text-[11px] text-gray-400">
                            {p.createdAt ? new Date(p.createdAt).toLocaleString("vi-VN") : "—"}
                            {p.reason ? ` · ${p.reason}` : ""}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-gray-900">{formatVND(Number(p.amount ?? 0))}</p>
                          <span
                            className={`text-[10px] font-bold uppercase ${
                              p.success ? "text-emerald-600" : "text-rose-600"
                            }`}
                          >
                            {p.status ?? (p.success ? "SUCCESS" : "FAILED")}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Cancel Invoice Section */}
              {canCancel && onCancelInvoice && (
                <div className="pt-2 border-t border-gray-100">
                  {!confirmCancel ? (
                    <div className="flex justify-end">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setConfirmCancel(true)}
                        className="text-rose-600 border-rose-200 hover:bg-rose-50 text-xs"
                      >
                        <Ban className="h-3.5 w-3.5 mr-1.5" />
                        Cancel Invoice
                      </Button>
                    </div>
                  ) : (
                    <div className="rounded-xl border border-rose-200 bg-rose-50/50 p-3.5 space-y-2.5">
                      <p className="font-semibold text-rose-800">
                        Confirm cancellation of invoice {invoice.invoiceCode}?
                      </p>
                      <Input
                        placeholder="Reason for cancellation (optional)"
                        value={cancelReason}
                        onChange={(e) => setCancelReason(e.target.value)}
                        className="h-8 text-xs bg-white"
                      />
                      <div className="flex justify-end gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setConfirmCancel(false)}
                          disabled={cancelling}
                          className="h-8 text-xs"
                        >
                          Keep Invoice
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          onClick={() => void handleConfirmCancel()}
                          disabled={cancelling}
                          className="h-8 text-xs bg-rose-600 hover:bg-rose-700 text-white"
                        >
                          {cancelling && <Loader2 className="h-3 w-3 animate-spin mr-1" />}
                          Confirm Cancel
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )
        )}
      </div>
    </div>
  );
}
