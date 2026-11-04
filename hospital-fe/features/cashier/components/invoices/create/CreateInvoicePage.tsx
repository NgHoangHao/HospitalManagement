"use client";

import Link from "next/link";
import { AlertCircle, Loader2, Plus, Trash2 } from "lucide-react";

import { useCreateInvoice } from "@/features/cashier/hooks/useCreateInvoice";
import { formatCurrency } from "@/features/cashier/types/invoice";
import { CashierPageShell } from "@/features/cashier/components/layout/CashierPageShell";

/**
 * Creates an invoice against the real API: pick a patient and one row per
 * service. The server recomputes the totals, so the sums shown here are only a
 * preview.
 */
export function CreateInvoicePage() {
  const {
    patients,
    services,
    patientId,
    setPatientId,
    appointmentId,
    setAppointmentId,
    discount,
    setDiscount,
    vat,
    setVat,
    note,
    setNote,
    lines,
    loading,
    saving,
    error,
    createdCode,
    subtotal,
    grandTotal,
    addLine,
    changeService,
    removeLine,
    submit,
  } = useCreateInvoice();

  return (
    <CashierPageShell>
      <div className="mx-auto w-full max-w-[1100px] space-y-5">
        <h1 className="text-[22px] font-bold text-foreground">Create invoice</h1>

        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {createdCode ? (
          <div className="mx-auto max-w-lg space-y-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-8 text-center">
            <p className="text-sm font-semibold text-emerald-800">Invoice created</p>
            <p className="font-mono text-lg font-bold text-emerald-900">{createdCode}</p>
            <Link
              href="/cashier/invoice-management"
              className="inline-block rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
            >
              Back to invoice list
            </Link>
          </div>
        ) : loading ? (
          <div className="flex items-center justify-center gap-2 py-16 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading patients and services...
          </div>
        ) : (
          <>
            <div className="grid gap-3 rounded-2xl border border-border bg-card p-5 sm:grid-cols-2">
              <label className="block text-xs font-semibold text-muted-foreground">
                Patient
                <select
                  value={patientId}
                  onChange={(event) => setPatientId(event.target.value)}
                  className="mt-1 w-full rounded-xl border border-border bg-card px-3 py-2 text-sm text-foreground"
                >
                  {patients.length === 0 && <option value="">No patients</option>}
                  {patients.map((patient) => (
                    <option key={patient.id} value={patient.id}>
                      {patient.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block text-xs font-semibold text-muted-foreground">
                Appointment id (optional)
                <input
                  value={appointmentId}
                  onChange={(event) => setAppointmentId(event.target.value)}
                  className="mt-1 w-full rounded-xl border border-border bg-card px-3 py-2 font-mono text-xs text-foreground"
                  placeholder="UUID of the visit"
                />
              </label>

              <label className="block text-xs font-semibold text-muted-foreground">
                Discount amount
                <input
                  type="number"
                  min="0"
                  value={discount}
                  onChange={(event) => setDiscount(event.target.value)}
                  className="mt-1 w-full rounded-xl border border-border bg-card px-3 py-2 text-sm text-foreground"
                />
              </label>

              <label className="block text-xs font-semibold text-muted-foreground">
                VAT amount
                <input
                  type="number"
                  min="0"
                  value={vat}
                  onChange={(event) => setVat(event.target.value)}
                  className="mt-1 w-full rounded-xl border border-border bg-card px-3 py-2 text-sm text-foreground"
                />
              </label>

              <label className="block text-xs font-semibold text-muted-foreground sm:col-span-2">
                Note
                <input
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  className="mt-1 w-full rounded-xl border border-border bg-card px-3 py-2 text-sm text-foreground"
                  placeholder="Optional"
                />
              </label>
            </div>

            <div className="rounded-2xl border border-border bg-card p-5">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-bold text-foreground">
                  Services ({lines.length})
                </h2>
                <button
                  onClick={addLine}
                  disabled={lines.length >= services.length}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-border px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-muted disabled:opacity-40"
                >
                  <Plus className="h-3.5 w-3.5" /> Add service
                </button>
              </div>

              {lines.length === 0 ? (
                <p className="py-6 text-center text-xs text-muted-foreground">
                  No services added yet.
                </p>
              ) : (
                <div className="space-y-2">
                  {lines.map((line) => (
                    <div key={line.key} className="flex items-center gap-2">
                      <select
                        value={line.serviceId}
                        onChange={(event) => changeService(line.key, event.target.value)}
                        className="flex-1 rounded-xl border border-border bg-card px-3 py-2 text-sm text-foreground"
                      >
                        {services.map((service) => (
                          <option key={service.serviceId} value={service.serviceId}>
                            {service.serviceName}
                          </option>
                        ))}
                      </select>
                      <span className="w-32 text-right text-sm font-medium text-foreground">
                        {formatCurrency(line.price)}
                      </span>
                      <button
                        onClick={() => removeLine(line.key)}
                        className="rounded-lg p-1.5 text-destructive hover:bg-destructive/10"
                        aria-label="Remove service"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-4 space-y-1 border-t border-border pt-3 text-sm">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal</span>
                  <span>{formatCurrency(subtotal)}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Discount</span>
                  <span>- {formatCurrency(Number(discount || 0))}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>VAT</span>
                  <span>{formatCurrency(Number(vat || 0))}</span>
                </div>
                <div className="flex justify-between text-base font-bold text-foreground">
                  <span>Grand total</span>
                  <span>{formatCurrency(grandTotal)}</span>
                </div>
              </div>

              <button
                onClick={() => void submit()}
                disabled={saving || lines.length === 0}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
              >
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                Create invoice
              </button>
            </div>
          </>
        )}
      </div>
    </CashierPageShell>
  );
}
