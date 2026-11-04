"use client";

import { useState } from "react";
import { AlertCircle, CheckCircle2, Loader2, XCircle } from "lucide-react";

import { useInvoiceDetail } from "@/features/cashier/hooks/useInvoiceDetail";
import { formatCurrency, SERVER_STATUS_LABEL } from "@/features/cashier/types/invoice";
import { CashierPageShell } from "@/features/cashier/components/layout/CashierPageShell";

const METHODS = [
  { value: "CASH", label: "Cash" },
  { value: "BANK_TRANSFER", label: "Bank transfer" },
  { value: "CREDIT_CARD", label: "Credit card" },
] as const;

type PaymentMethod = (typeof METHODS)[number]["value"];

interface InvoiceDetailPageProps {
  invoiceId: string;
}

/**
 * Invoice detail + manual payment.
 *
 * Invoices are only paid or cancelled here; there is no edit form.
 */
export function InvoiceDetailPage({ invoiceId }: InvoiceDetailPageProps) {
  const { invoice, loading, error, saving, recordPayment, cancel } =
    useInvoiceDetail(invoiceId);

  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState<PaymentMethod>("CASH");
  const [reference, setReference] = useState("");
  const [note, setNote] = useState("");
  const [feedback, setFeedback] = useState<{ kind: "ok" | "error"; text: string } | null>(
    null
  );

  const pay = async () => {
    const value = Number(amount);
    if (!Number.isFinite(value) || value <= 0) {
      setFeedback({ kind: "error", text: "Enter an amount greater than zero." });
      return;
    }
    try {
      await recordPayment({
        amount: value,
        paymentMethod: method,
        reference: reference.trim() || undefined,
        note: note.trim() || undefined,
      });
      setFeedback({ kind: "ok", text: "Payment recorded." });
      setAmount("");
      setReference("");
      setNote("");
    } catch (err) {
      setFeedback({
        kind: "error",
        text: err instanceof Error ? err.message : "Failed to record the payment",
      });
    }
  };

  const cancelInvoice = async () => {
    const reason = window.prompt("Reason for cancelling this invoice?") ?? "";
    try {
      await cancel(reason.trim() || undefined);
      setFeedback({ kind: "ok", text: "Invoice cancelled." });
    } catch (err) {
      setFeedback({
        kind: "error",
        text: err instanceof Error ? err.message : "Failed to cancel the invoice",
      });
    }
  };

  return (
    <CashierPageShell>
      <div className="mx-auto w-full max-w-[1200px] space-y-6">
        {loading ? (
          <div className="flex min-h-[60vh] items-center justify-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading invoice...
          </div>
        ) : error || !invoice ? (
          <div className="mx-auto max-w-md space-y-3 rounded-2xl border border-destructive/30 bg-destructive/5 p-8 text-center">
            <AlertCircle className="mx-auto h-8 w-8 text-destructive" />
            <p className="font-semibold text-destructive">Invoice unavailable</p>
            <p className="text-xs text-destructive/80">{error}</p>
          </div>
        ) : (
          <InvoiceDetailContent
            invoice={invoice}
            amount={amount}
            onAmountChange={setAmount}
            method={method}
            onMethodChange={setMethod}
            reference={reference}
            onReferenceChange={setReference}
            note={note}
            onNoteChange={setNote}
            saving={saving}
            feedback={feedback}
            onPay={pay}
            onCancel={cancelInvoice}
          />
        )}
      </div>
    </CashierPageShell>
  );
}

type InvoiceDetailContentProps = {
  invoice: NonNullable<ReturnType<typeof useInvoiceDetail>["invoice"]>;
  amount: string;
  onAmountChange: (value: string) => void;
  method: PaymentMethod;
  onMethodChange: (value: PaymentMethod) => void;
  reference: string;
  onReferenceChange: (value: string) => void;
  note: string;
  onNoteChange: (value: string) => void;
  saving: boolean;
  feedback: { kind: "ok" | "error"; text: string } | null;
  onPay: () => Promise<void>;
  onCancel: () => Promise<void>;
};

function InvoiceDetailContent({
  invoice,
  amount,
  onAmountChange,
  method,
  onMethodChange,
  reference,
  onReferenceChange,
  note,
  onNoteChange,
  saving,
  feedback,
  onPay,
  onCancel,
}: InvoiceDetailContentProps) {
  const payable = invoice.status === "PENDING" || invoice.status === "PARTIAL";

  return (
    <>
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-bold text-foreground">
            {invoice.invoiceCode ?? invoice.invoiceId}
          </h1>
          <p className="text-sm text-muted-foreground">
            {invoice.patientName ?? "Unknown patient"}
            {invoice.patientPhone ? ` • ${invoice.patientPhone}` : ""}
          </p>
        </div>
        <span className="rounded-full border border-border bg-card px-3 py-1 text-xs font-bold text-foreground">
          {SERVER_STATUS_LABEL[invoice.status]}
        </span>
      </header>

      {feedback && (
        <div
          className={
            feedback.kind === "ok"
              ? "flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
              : "flex items-center gap-2 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
          }
        >
          {feedback.kind === "ok" ? (
            <CheckCircle2 className="h-4 w-4" />
          ) : (
            <XCircle className="h-4 w-4" />
          )}
          {feedback.text}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="space-y-4 lg:col-span-7">
          <div className="overflow-hidden rounded-2xl border border-border bg-card">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold">Service</th>
                  <th className="px-4 py-3 text-right font-semibold">Unit price</th>
                  <th className="px-4 py-3 text-right font-semibold">Qty</th>
                  <th className="px-4 py-3 text-right font-semibold">Line total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {invoice.details.length === 0 && (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-4 py-6 text-center text-xs text-muted-foreground"
                    >
                      No services on this invoice.
                    </td>
                  </tr>
                )}
                {invoice.details.map((line) => (
                  <tr key={line.invoiceDetailId}>
                    <td className="px-4 py-3 font-medium text-foreground">
                      {line.serviceName}
                    </td>
                    <td className="px-4 py-3 text-right text-muted-foreground">
                      {formatCurrency(line.unitPrice)}
                    </td>
                    <td className="px-4 py-3 text-right text-muted-foreground">
                      {line.quantity}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-foreground">
                      {formatCurrency(line.lineTotal ?? line.unitPrice)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="rounded-2xl border border-border bg-card p-5 text-sm">
            <Row label="Subtotal" value={formatCurrency(invoice.totalAmount)} />
            <Row label="Discount" value={`- ${formatCurrency(invoice.discountAmount)}`} />
            <Row label="VAT" value={formatCurrency(invoice.vat)} />
            <div className="mt-2 flex items-center justify-between border-t border-border pt-2 text-base font-bold text-foreground">
              <span>Grand total</span>
              <span>{formatCurrency(invoice.grandTotal)}</span>
            </div>
            <Row label="Paid" value={formatCurrency(invoice.paidAmount)} />
            <Row label="Remaining" value={formatCurrency(invoice.remainingAmount)} />
          </div>
        </section>

        <section className="space-y-4 lg:col-span-5">
          {payable && (
            <div className="space-y-3 rounded-2xl border border-border bg-card p-5">
              <h2 className="text-sm font-bold text-foreground">Record a manual payment</h2>

              <label className="block text-xs font-semibold text-muted-foreground">
                Amount
                <input
                  type="number"
                  min="0"
                  value={amount}
                  onChange={(event) => onAmountChange(event.target.value)}
                  className="mt-1 w-full rounded-xl border border-border bg-card px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/20"
                  placeholder={String(invoice.remainingAmount ?? 0)}
                />
              </label>

              <label className="block text-xs font-semibold text-muted-foreground">
                Method
                <select
                  value={method}
                  onChange={(event) => onMethodChange(event.target.value as PaymentMethod)}
                  className="mt-1 w-full rounded-xl border border-border bg-card px-3 py-2 text-sm text-foreground"
                >
                  {METHODS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block text-xs font-semibold text-muted-foreground">
                Reference
                <input
                  value={reference}
                  onChange={(event) => onReferenceChange(event.target.value)}
                  className="mt-1 w-full rounded-xl border border-border bg-card px-3 py-2 text-sm text-foreground"
                  placeholder="Receipt number (optional)"
                />
              </label>

              <label className="block text-xs font-semibold text-muted-foreground">
                Note
                <input
                  value={note}
                  onChange={(event) => onNoteChange(event.target.value)}
                  className="mt-1 w-full rounded-xl border border-border bg-card px-3 py-2 text-sm text-foreground"
                  placeholder="Note (optional)"
                />
              </label>

              <button
                onClick={() => void onPay()}
                disabled={saving}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
              >
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                Confirm payment
              </button>

              <button
                onClick={() => void onCancel()}
                disabled={saving}
                className="w-full rounded-xl border border-destructive/30 px-4 py-2 text-xs font-semibold text-destructive hover:bg-destructive/10 disabled:opacity-60"
              >
                Cancel invoice
              </button>
            </div>
          )}

          <div className="rounded-2xl border border-border bg-card p-5">
            <h2 className="mb-3 text-sm font-bold text-foreground">
              Payment history ({invoice.payments.length})
            </h2>
            {invoice.payments.length === 0 ? (
              <p className="text-xs text-muted-foreground">No payments recorded yet.</p>
            ) : (
              <ol className="space-y-3 border-l border-border pl-4">
                {invoice.payments.map((payment) => (
                  <li key={payment.paymentId} className="text-xs">
                    <div className="font-semibold text-foreground">
                      {formatCurrency(payment.amount)} • {payment.paymentMethod}
                    </div>
                    <div className="text-muted-foreground">
                      {payment.status}
                      {payment.transactionId ? ` • ${payment.transactionId}` : ""}
                      {payment.createdAt
                        ? ` • ${new Date(payment.createdAt).toLocaleString("vi-VN")}`
                        : ""}
                    </div>
                    {payment.reason && (
                      <div className="text-muted-foreground/70">{payment.reason}</div>
                    )}
                  </li>
                ))}
              </ol>
            )}
          </div>
        </section>
      </div>
    </>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between py-1 text-muted-foreground">
      <span>{label}</span>
      <span className="font-medium text-foreground">{value}</span>
    </div>
  );
}
