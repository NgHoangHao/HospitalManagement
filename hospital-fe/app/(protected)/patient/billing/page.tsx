"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  CreditCard,
  CheckCircle2,
  Clock,
  XCircle,
  QrCode,
  ShieldCheck,
  Receipt,
  Stethoscope,
  Loader2,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";
import {
  patientService,
  PatientInvoiceDTO,
} from "@/features/patient/services/patientService";

type StatusTab = "ALL" | "PAID" | "UNPAID";

function formatDateTime(value: string | null | undefined): string {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatVndAmount(value: number | null | undefined): string {
  return `${Number(value ?? 0).toLocaleString("en-US")} VND`;
}

function isUnpaidStatus(status: string | null | undefined): boolean {
  const s = (status || "").toUpperCase();
  return s === "PENDING" || s === "UNPAID" || s === "PARTIAL";
}

export default function BillingListPage() {
  const router = useRouter();
  const [invoices, setInvoices] = useState<PatientInvoiceDTO[]>([]);
  const [statusFilter, setStatusFilter] = useState<StatusTab>("ALL");
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [size] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);

  // Modal states for "View Detail" (payments) and "View Service" (services)
  const [detailInvoice, setDetailInvoice] = useState<PatientInvoiceDTO | null>(
    null
  );
  const [serviceInvoice, setServiceInvoice] =
    useState<PatientInvoiceDTO | null>(null);
  const [qrLoadingId, setQrLoadingId] = useState<string | null>(null);
  /** Appointment ids closed during this page visit (COMPLETED -> CLOSED). */
  const [closedAppointments, setClosedAppointments] = useState<Set<string>>(new Set());
  const [closingId, setClosingId] = useState<string | null>(null);
  const [choosingMethodId, setChoosingMethodId] = useState<string | null>(null);
  const [appointmentStatus, setAppointmentStatus] = useState<Record<string, string>>({});

  const fetchInvoices = useCallback(
    async (targetPage: number, tab: StatusTab) => {
      setLoading(true);
      try {
        const filter: Record<string, string> = {};
        if (tab === "PAID") {
          filter.status = "PAID";
        } else if (tab === "UNPAID") {
          filter.status = "PENDING";
        }

        const res = await patientService.getInvoicesPage({
          page: targetPage,
          size,
          sortDirection: "DESC",
          filter,
        });

        setInvoices(res.data);
        setTotalPages(Math.max(1, res.totalPages || 1));
        setTotalElements(res.totalElements || 0);

        // Load each invoice's visit status so the page knows whether the patient
        // still has to close the visit before paying.
        const ids = Array.from(
          new Set(
            res.data
              .map((inv) => inv.appointmentId)
              .filter((id): id is string => Boolean(id))
          )
        );
        const statuses = await Promise.all(
          ids.map(async (id) => {
            try {
              const dto = await patientService.getAppointmentDetailDto(id);
              return [id, dto.status] as const;
            } catch {
              return [id, ""] as const;
            }
          })
        );
        setAppointmentStatus(Object.fromEntries(statuses));
      } catch (error) {
        console.error("Failed to fetch invoices:", error);
        setInvoices([]);
        setTotalPages(1);
        setTotalElements(0);
      } finally {
        setLoading(false);
      }
    },
    [size]
  );

  useEffect(() => {
    fetchInvoices(page, statusFilter);
  }, [page, statusFilter, fetchInvoices]);

  const handleTabChange = (tab: StatusTab) => {
    setStatusFilter(tab);
    setPage(1);
  };

  const handlePayQrCode = async (inv: PatientInvoiceDTO) => {
    setQrLoadingId(inv.invoiceId);
    try {
      const qrUrl = await patientService.getInvoiceQRCode(inv.invoiceId);
      if (typeof window !== "undefined") {
        sessionStorage.setItem(`invoice_qr_${inv.invoiceId}`, qrUrl || "");
        sessionStorage.setItem(
          `invoice_info_${inv.invoiceId}`,
          JSON.stringify(inv)
        );
      }
      router.push(`/patient/billing/${inv.invoiceId}`);
    } catch (error) {
      console.error("Failed to generate QR code for invoice:", error);
      alert("Could not generate QR code for this invoice. Please try again.");
    } finally {
      setQrLoadingId(null);
    }
  };

  /**
   * Closing the visit is the patient's own step after the doctor signed it:
   * COMPLETED -> CLOSED. Only then may a payment method be chosen.
   */
  const handleConfirmClosure = async (inv: PatientInvoiceDTO) => {
    if (!inv.appointmentId) {
      alert("This invoice is not linked to a visit, so there is nothing to confirm.");
      return;
    }
    setClosingId(inv.invoiceId);
    try {
      await patientService.confirmVisitClosure(inv.appointmentId);
      setClosedAppointments((prev) => new Set(prev).add(inv.appointmentId as string));
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : "Could not confirm the visit. Please try again."
      );
    } finally {
      setClosingId(null);
    }
  };

  /**
   * After the visit is closed the patient picks how to pay.
   * CASH moves the invoice to the cashier's collection list, BANK_TRANSFER keeps the QR flow.
   */
  const handleChooseMethod = async (
    inv: PatientInvoiceDTO,
    method: "CASH" | "BANK_TRANSFER"
  ) => {
    setChoosingMethodId(inv.invoiceId);
    try {
      await patientService.choosePaymentMethod(inv.invoiceId, method);
      setInvoices((prev) =>
        prev.map((item) =>
          item.invoiceId === inv.invoiceId
            ? {
                ...item,
                preferredPaymentMethod: method,
                status: method === "CASH" ? "AWAITING_CASH" : "PENDING",
              }
            : item
        )
      );
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : "Could not save the payment method. Please try again."
      );
    } finally {
      setChoosingMethodId(null);
    }
  };

  const filteredInvoices = invoices.filter((inv) => {
    if (statusFilter === "ALL") return true;
    if (statusFilter === "PAID") return inv.status === "PAID";
    if (statusFilter === "UNPAID") return isUnpaidStatus(inv.status);
    return true;
  });

  const getStatusBadge = (status: string) => {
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
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Billing & Invoices
          </h1>
          <p className="text-xs text-slate-500">
            Manage your hospital invoices, view service breakdowns, payment
            records, and settle unpaid bills via QR code
          </p>
        </div>
      </div>

      {/* Info Banner */}
      <div className="p-4 rounded-3xl bg-gradient-to-r from-teal-50 via-cyan-50 to-blue-50 border border-teal-200/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs">
        <div className="space-y-1">
          <span className="font-bold text-teal-900 flex items-center gap-1.5 text-sm">
            <ShieldCheck className="w-4 h-4 text-teal-600" />
            Electronic Billing & VietQR Settlement
          </span>
          <p className="text-slate-600 leading-relaxed">
            Use <strong>View Detail</strong> to inspect payment transactions,{" "}
            <strong>View Service</strong> to review billed medical services, and{" "}
            <strong>Pay QRCode</strong> on unpaid invoices to complete payment.
          </p>
        </div>
      </div>

      {/* Status Filter Tabs (All, Paid, Unpaid) */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-2">
        {[
          { key: "ALL" as const, label: "All" },
          { key: "PAID" as const, label: "Paid" },
          { key: "UNPAID" as const, label: "Unpaid" },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => handleTabChange(tab.key)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              statusFilter === tab.key
                ? "bg-teal-600 text-white shadow-xs"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Invoice List */}
      {loading ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-slate-200/80 flex items-center justify-center gap-2 text-sm text-slate-500">
          <Loader2 className="w-5 h-5 animate-spin text-teal-600" />
          <span>Loading your invoices...</span>
        </div>
      ) : filteredInvoices.length > 0 ? (
        <div className="space-y-4">
          {filteredInvoices.map((inv) => {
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
                        {formatDateTime(inv.createdAt)}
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
                        -{Number(inv.discountAmount ?? 0).toLocaleString("en-US")}{" "}
                        / +{Number(inv.vat ?? 0).toLocaleString("en-US")}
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
                    onClick={() => setDetailInvoice(inv)}
                    className="px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Receipt className="w-3.5 h-3.5 text-teal-600" />
                    <span>View Detail</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setServiceInvoice(inv)}
                    className="px-4 py-2 rounded-xl border border-teal-200 bg-teal-50/60 hover:bg-teal-100/80 text-teal-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Stethoscope className="w-3.5 h-3.5" />
                    <span>View Service</span>
                  </button>

                  {unpaid && (() => {
                    const apptId = inv.appointmentId;
                    const status = apptId
                      ? appointmentStatus[apptId] ?? ""
                      : "";
                    const alreadyClosed =
                      Boolean(apptId && closedAppointments.has(apptId)) ||
                      status === "CLOSED";
                    const awaitingClosure = status === "COMPLETED" && !alreadyClosed;

                    if (awaitingClosure) {
                      return (
                        <button
                          type="button"
                          disabled={closingId === inv.invoiceId}
                          onClick={() => handleConfirmClosure(inv)}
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

                    if (!alreadyClosed && status && status !== "CLOSED") {
                      return (
                        <span className="px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-500 text-[11px] font-semibold">
                          Waiting for the doctor to finish the visit
                        </span>
                      );
                    }

                    // The visit is closed: the patient now picks how to pay.
                    if (alreadyClosed && !inv.preferredPaymentMethod) {
                      return (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            disabled={choosingMethodId === inv.invoiceId}
                            onClick={() => handleChooseMethod(inv, "BANK_TRANSFER")}
                            className="px-3 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:opacity-60 text-white text-xs font-bold flex items-center gap-1.5"
                          >
                            {choosingMethodId === inv.invoiceId ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <QrCode className="w-3.5 h-3.5" />
                            )}
                            <span>Pay online (QR)</span>
                          </button>
                          <button
                            type="button"
                            disabled={choosingMethodId === inv.invoiceId}
                            onClick={() => handleChooseMethod(inv, "CASH")}
                            className="px-3 py-2 rounded-xl border border-teal-300 bg-teal-50 hover:bg-teal-100 disabled:opacity-60 text-teal-700 text-xs font-bold flex items-center gap-1.5"
                          >
                            <Receipt className="w-3.5 h-3.5" />
                            <span>Pay cash at the counter</span>
                          </button>
                        </div>
                      );
                    }

                    // Cash chosen: the cashier collects it, the patient has nothing to do.
                    if (inv.preferredPaymentMethod === "CASH" || inv.status === "AWAITING_CASH") {
                      return (
                        <span className="px-3 py-2 rounded-xl border border-teal-200 bg-teal-50 text-teal-700 text-[11px] font-semibold">
                          Please pay at the cashier counter
                          {inv.invoiceCode ? ` (${inv.invoiceCode})` : ""}
                        </span>
                      );
                    }

                    return (
                      <button
                        type="button"
                        disabled={isGeneratingQr}
                        onClick={() => handlePayQrCode(inv)}
                        className="px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:opacity-60 text-white text-xs font-bold shadow-sm shadow-amber-600/20 flex items-center justify-center gap-1.5 transition-all"
                      >
                        {isGeneratingQr ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <QrCode className="w-3.5 h-3.5" />
                        )}
                        <span>Pay QRCode</span>
                      </button>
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
                Showing page <strong className="text-slate-800">{page}</strong>{" "}
                of <strong className="text-slate-800">{totalPages}</strong> (
                {totalElements} total)
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 space-y-3">
          <CreditCard className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="font-bold text-slate-700">No Matching Invoices Found</h3>
          <p className="text-xs text-slate-400">
            All medical fees have been settled or no invoices match your filter
            criteria.
          </p>
        </div>
      )}

      {/* Modal: View Detail (List Payments) */}
      {detailInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 border border-slate-100 shadow-2xl max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="font-bold text-slate-900 text-base">
                  Payment Details
                </h3>
                <p className="text-xs text-slate-400 font-mono">
                  Invoice:{" "}
                  {detailInvoice.invoiceCode || detailInvoice.invoiceId}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDetailInvoice(null)}
                className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="overflow-y-auto space-y-3 flex-1 pr-1">
              {detailInvoice.payments && detailInvoice.payments.length > 0 ? (
                detailInvoice.payments.map((payment, idx) => {
                  const succeeded = Boolean(
                    payment.isSuccess ?? payment.success
                  );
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
                          {formatDateTime(payment.createdAt)}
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
              onClick={() => setDetailInvoice(null)}
              className="w-full py-2.5 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Modal: View Service (List Services) */}
      {serviceInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 border border-slate-100 shadow-2xl max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="font-bold text-slate-900 text-base">
                  Service List
                </h3>
                <p className="text-xs text-slate-400 font-mono">
                  Invoice:{" "}
                  {serviceInvoice.invoiceCode || serviceInvoice.invoiceId}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setServiceInvoice(null)}
                className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="overflow-y-auto space-y-2.5 flex-1 pr-1">
              {serviceInvoice.details && serviceInvoice.details.length > 0 ? (
                serviceInvoice.details.map((item, idx) => (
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
                {formatVndAmount(
                  serviceInvoice.grandTotal ?? serviceInvoice.totalAmount
                )}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setServiceInvoice(null)}
              className="w-full py-2.5 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
