"use client";

import React from "react";
import {
  CreditCard,
  CheckCircle2,
  Clock,
  XCircle,
  QrCode,
  Receipt,
  Stethoscope,
  Loader2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { PatientInvoiceDTO } from "../../types";
import { isUnpaidStatus } from "../../hooks/usePatientBilling";
import { formatBillingDateTime, formatVndAmount } from "./BillingHeader";

interface InvoiceCardListProps {
  loading: boolean;
  invoices: PatientInvoiceDTO[];
  page: number;
  totalPages: number;
  totalElements: number;
  qrLoadingId: string | null;
  closingId: string | null;
  closedAppointments: Set<string>;
  appointmentStatus: Record<string, string>;
  onPageChange: React.Dispatch<React.SetStateAction<number>>;
  onViewDetail: (inv: PatientInvoiceDTO) => void;
  onViewService: (inv: PatientInvoiceDTO) => void;
  onConfirmClosure: (inv: PatientInvoiceDTO) => void;
  onPayQrCode: (inv: PatientInvoiceDTO) => void;
}

function getStatusBadge(status: string) {
  const s = (status || "").toUpperCase();
  if (s === "PAID") {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
        <CheckCircle2 className="w-3.5 h-3.5" />
        Paid
      </span>
    );
  }
  if (isUnpaidStatus(s)) {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
        <Clock className="w-3.5 h-3.5" />
        Unpaid
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600 border border-slate-200">
      <XCircle className="w-3.5 h-3.5" />
      {s || "Unknown"}
    </span>
  );
}

export function InvoiceCardList({
  loading,
  invoices,
  page,
  totalPages,
  totalElements,
  qrLoadingId,
  closingId,
  closedAppointments,
  appointmentStatus,
  onPageChange,
  onViewDetail,
  onViewService,
  onConfirmClosure,
  onPayQrCode,
}: InvoiceCardListProps) {
  if (loading) {
    return (
      <div className="p-12 text-center bg-white rounded-3xl border border-slate-200/80 flex items-center justify-center gap-2 text-sm text-slate-500">
        <Loader2 className="w-5 h-5 animate-spin text-teal-600" />
        <span>Loading your invoices...</span>
      </div>
    );
  }

  if (invoices.length === 0) {
    return (
      <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 space-y-3">
        <CreditCard className="w-10 h-10 text-slate-300 mx-auto" />
        <h3 className="font-bold text-slate-700">No Matching Invoices Found</h3>
        <p className="text-xs text-slate-400">
          All medical fees have been settled or no invoices match your filter
          criteria.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {invoices.map((inv) => {
        const unpaid = isUnpaidStatus(inv.status);
        const isGeneratingQr = qrLoadingId === inv.invoiceId;

        return (
          <div
            key={inv.invoiceId}
            className={`bg-white rounded-3xl border p-5 sm:p-6 shadow-xs transition-all flex flex-col md:flex-row md:items-center justify-between gap-5 ${
              unpaid
                ? "border-amber-300 ring-1 ring-amber-100"
                : "border-slate-200/80 hover:border-teal-300"
            }`}
          >
            {/* Invoice Summary Info */}
            <div className="space-y-2 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                {getStatusBadge(inv.status)}
                {unpaid && inv.preferredPaymentMethod === "BANK_TRANSFER" && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-sky-50 text-sky-700 border border-sky-200">
                    <QrCode className="w-3.5 h-3.5" />
                    Bank Transfer (QR)
                  </span>
                )}
                <span className="text-xs text-slate-500 font-mono font-semibold">
                  Code:{" "}
                  {inv.invoiceCode ||
                    `INV-${inv.invoiceId.slice(0, 8).toUpperCase()}`}
                </span>
              </div>

              <h3 className="font-bold text-slate-900 text-base">
                Invoice{" "}
                {inv.invoiceCode ||
                  `#${inv.invoiceId.slice(0, 8).toUpperCase()}`}
              </h3>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1 text-xs">
                <div className="bg-slate-50 px-3 py-2 rounded-xl">
                  <span className="text-[10px] text-slate-400 block">
                    Created At
                  </span>
                  <span className="font-semibold text-slate-700">
                    {formatBillingDateTime(inv.createdAt)}
                  </span>
                </div>
                <div className="bg-slate-50 px-3 py-2 rounded-xl">
                  <span className="text-[10px] text-slate-400 block">
                    Subtotal
                  </span>
                  <span className="font-semibold text-slate-700">
                    {formatVndAmount(inv.totalAmount)}
                  </span>
                </div>
                <div className="bg-slate-50 px-3 py-2 rounded-xl">
                  <span className="text-[10px] text-slate-400 block">
                    Discount / VAT
                  </span>
                  <span className="font-semibold text-slate-700">
                    -{Number(inv.discountAmount ?? 0).toLocaleString("en-US")} /
                    +{Number(inv.vat ?? 0).toLocaleString("en-US")}
                  </span>
                </div>
                <div className="bg-slate-50 px-3 py-2 rounded-xl">
                  <span className="text-[10px] text-slate-400 block">
                    Grand Total
                  </span>
                  <span
                    className={`font-black ${
                      unpaid ? "text-rose-600" : "text-teal-700"
                    }`}
                  >
                    {formatVndAmount(inv.grandTotal ?? inv.totalAmount)}
                  </span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap md:flex-col items-center md:items-stretch justify-end gap-2 border-t md:border-t-0 pt-3 md:pt-0 border-slate-100 md:min-w-[160px]">
              <button
                type="button"
                onClick={() => onViewDetail(inv)}
                className="px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
              >
                <Receipt className="w-3.5 h-3.5 text-teal-600" />
                <span>View Detail</span>
              </button>

              <button
                type="button"
                onClick={() => onViewService(inv)}
                className="px-4 py-2 rounded-xl border border-teal-200 bg-teal-50/60 hover:bg-teal-100/80 text-teal-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
              >
                <Stethoscope className="w-3.5 h-3.5" />
                <span>View Service</span>
              </button>

              {unpaid &&
                (() => {
                  const apptId = inv.appointmentId;
                  const status = apptId ? appointmentStatus[apptId] ?? "" : "";
                  const alreadyClosed =
                    Boolean(apptId && closedAppointments.has(apptId)) ||
                    status === "CLOSED";
                  const awaitingClosure =
                    status === "COMPLETED" && !alreadyClosed;

                  // When the cashier has confirmed BANK_TRANSFER, show the QR payment action immediately.
                  if (
                    inv.preferredPaymentMethod === "BANK_TRANSFER" &&
                    inv.status !== "AWAITING_CASH"
                  ) {
                    return (
                      <>
                        {awaitingClosure && (
                          <button
                            type="button"
                            disabled={closingId === inv.invoiceId}
                            onClick={() => onConfirmClosure(inv)}
                            className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white text-xs font-bold shadow-sm shadow-teal-600/20 flex items-center justify-center gap-1.5 transition-all"
                          >
                            {closingId === inv.invoiceId ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            )}
                            <span>Confirm Visit Completed</span>
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={isGeneratingQr}
                          onClick={() => onPayQrCode(inv)}
                          className="px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:opacity-60 text-white text-xs font-bold shadow-sm shadow-amber-600/20 flex items-center justify-center gap-1.5 transition-all"
                        >
                          {isGeneratingQr ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <QrCode className="w-3.5 h-3.5" />
                          )}
                          <span>Pay QRCode</span>
                        </button>
                      </>
                    );
                  }

                  // When the cashier routed the invoice to counter cash collection.
                  if (
                    inv.preferredPaymentMethod === "CASH" ||
                    inv.status === "AWAITING_CASH"
                  ) {
                    return (
                      <span className="px-3 py-2 rounded-xl border border-teal-200 bg-teal-50 text-teal-700 text-[11px] font-semibold">
                        Please pay at the cashier counter
                        {inv.invoiceCode ? ` (${inv.invoiceCode})` : ""}
                      </span>
                    );
                  }

                  if (awaitingClosure) {
                    return (
                      <button
                        type="button"
                        disabled={closingId === inv.invoiceId}
                        onClick={() => onConfirmClosure(inv)}
                        className="px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white text-xs font-bold shadow-sm shadow-teal-600/20 flex items-center justify-center gap-1.5 transition-all"
                      >
                        {closingId === inv.invoiceId ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        )}
                        <span>Confirm Visit Completed</span>
                      </button>
                    );
                  }

                  // Once the visit is closed (or for standalone invoices with no appointment),
                  // wait for the cashier to choose CASH or BANK_TRANSFER.
                  if (alreadyClosed || !apptId) {
                    return (
                      <span className="px-3 py-2 rounded-xl border border-teal-200 bg-teal-50 text-teal-700 text-[11px] font-semibold">
                        Please pay at the cashier counter
                        {inv.invoiceCode ? ` (${inv.invoiceCode})` : ""}
                      </span>
                    );
                  }

                  return (
                    <span className="px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-500 text-[11px] font-semibold">
                      Waiting for the doctor to finish the visit
                    </span>
                  );
                })()}
            </div>
          </div>
        );
      })}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-2 text-xs text-slate-500">
          <span>
            Showing page <strong className="text-slate-800">{page}</strong> of{" "}
            <strong className="text-slate-800">{totalPages}</strong> (
            {totalElements} total)
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => onPageChange((p) => Math.max(1, p - 1))}
              className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => onPageChange((p) => Math.min(totalPages, p + 1))}
              className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

