"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  CreditCard,
  CheckCircle2,
  Clock,
  AlertCircle,
  FileText,
  ChevronRight,
  QrCode,
  ShieldCheck,
  Receipt,
} from "lucide-react";
import { patientService } from "@/features/patient/services/patientService";
import { Invoice, InvoiceType, InvoiceStatus } from "@/features/patient/types";

export default function BillingListPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [typeFilter, setTypeFilter] = useState<"ALL" | InvoiceType>("ALL");
  const [statusFilter, setStatusFilter] = useState<"ALL" | InvoiceStatus>("ALL");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    patientService.getInvoices().then((data) => {
      setInvoices(data);
      setLoading(false);
    });
  }, []);

  const filteredInvoices = invoices.filter((inv) => {
    if (typeFilter !== "ALL" && inv.type !== typeFilter) return false;
    if (statusFilter !== "ALL" && inv.status !== statusFilter) return false;
    return true;
  });

  const getStatusBadge = (status: InvoiceStatus) => {
    switch (status) {
      case "PAID":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Paid
          </span>
        );
      case "PENDING":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200 animate-pulse">
            <Clock className="w-3.5 h-3.5" />
            Pending Payment
          </span>
        );
      case "CANCELLED":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600">
            Cancelled
          </span>
        );
    }
  };

  const getTypeBadge = (type: InvoiceType) => {
    if (type === "INITIAL") {
      return (
        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-teal-50 text-teal-700 border border-teal-200">
          STAGE 1: Consultation Deposit
        </span>
      );
    }
    return (
      <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-purple-50 text-purple-700 border border-purple-200">
        STAGE 2: Treatment & Pharmacy Settlement
      </span>
    );
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Billing & Invoices</h1>
          <p className="text-xs text-slate-500">
            Transparent two-phase payment management: Initial consultation fee (ticket issuance) and Post-visit settlement
          </p>
        </div>
      </div>

      {/* Explanatory Info Card on the 2-Stage Payment */}
      <div className="p-4 rounded-3xl bg-gradient-to-r from-teal-50 via-cyan-50 to-blue-50 border border-teal-200/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs">
        <div className="space-y-1">
          <span className="font-bold text-teal-900 flex items-center gap-1.5 text-sm">
            <ShieldCheck className="w-4 h-4 text-teal-600" />
            Medlink Two-Phase Payment Protocol
          </span>
          <p className="text-slate-600 leading-relaxed">
            • <strong>Stage 1 - Initial Consultation:</strong> Pay upfront to confirm your booking and generate your electronic queue number.
            <br />
            • <strong>Stage 2 - Treatment Settlement:</strong> Following doctor examination, prescribed medications & tests are ordered ➔ Scan VietQR to finalize settlement.
          </p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-2">
        <span className="text-xs font-bold text-slate-400 mr-2">Phase:</span>
        {[
          { key: "ALL", label: "All Phases" },
          { key: "INITIAL", label: "Consultation Deposit (Stage 1)" },
          { key: "FINAL", label: "Treatment Settlement (Stage 2)" },
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTypeFilter(t.key as any)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              typeFilter === t.key
                ? "bg-teal-600 text-white shadow-xs"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Invoice List */}
      {filteredInvoices.length > 0 ? (
        <div className="space-y-3">
          {filteredInvoices.map((inv) => (
            <div
              key={inv.id}
              className={`bg-white rounded-3xl border p-5 sm:p-6 shadow-xs transition-all flex flex-col md:flex-row md:items-center justify-between gap-5 ${
                inv.status === "PENDING"
                  ? "border-amber-300 ring-2 ring-amber-100"
                  : "border-slate-200/80 hover:border-teal-300"
              }`}
            >
              <div className="space-y-2 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  {getTypeBadge(inv.type)}
                  {getStatusBadge(inv.status)}
                  <span className="text-xs text-slate-400 font-mono">Code: {inv.code}</span>
                </div>

                <h3 className="font-bold text-slate-900 text-base">{inv.title}</h3>

                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                  <span>Department: <strong>{inv.departmentName || "General Medicine"}</strong></span>
                  <span>Attending: <strong>{inv.doctorName || "Staff Specialist"}</strong></span>
                  <span>Date: {inv.createdAt}</span>
                </div>

                {/* Items Summary */}
                <div className="text-xs text-slate-500 bg-slate-50 p-2.5 rounded-xl space-y-1">
                  <span className="font-semibold text-slate-700 block text-[11px]">Itemized breakdown ({inv.items.length} items):</span>
                  {inv.items.map((itm) => (
                    <div key={itm.id} className="flex justify-between">
                      <span>• {itm.name} (x{itm.quantity})</span>
                      <span className="font-medium text-slate-700">{itm.totalPrice.toLocaleString("en-US")} VND</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Amount & Actions */}
              <div className="flex md:flex-col items-center md:items-end justify-between border-t md:border-t-0 pt-3 md:pt-0 border-slate-100 gap-3">
                <div className="text-left md:text-right">
                  <span className="text-xs text-slate-400 block">Total Amount</span>
                  <span className={`text-xl font-black ${inv.status === "PENDING" ? "text-rose-600" : "text-slate-900"}`}>
                    {inv.totalAmount.toLocaleString("en-US")} VND
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    href={`/patient/billing/${inv.id}`}
                    className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                      inv.status === "PENDING"
                        ? "bg-amber-600 hover:bg-amber-700 text-white shadow-md shadow-amber-600/20"
                        : "bg-teal-50 hover:bg-teal-600 hover:text-white text-teal-700"
                    }`}
                  >
                    {inv.status === "PENDING" ? (
                      <>
                        <QrCode className="w-3.5 h-3.5" />
                        <span>Scan VietQR to Pay</span>
                      </>
                    ) : (
                      <>
                        <Receipt className="w-3.5 h-3.5" />
                        <span>View Receipt</span>
                      </>
                    )}
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 space-y-3">
          <CreditCard className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="font-bold text-slate-700">No Matching Invoices Found</h3>
          <p className="text-xs text-slate-400">All medical fees have been settled or no invoices match your filter criteria.</p>
        </div>
      )}
    </div>
  );
}
