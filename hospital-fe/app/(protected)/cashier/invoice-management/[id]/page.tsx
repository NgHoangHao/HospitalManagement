'use client';

import React, { useState } from 'react';
import { useParams } from 'next/navigation';
import { AlertCircle, CheckCircle2, Loader2, XCircle } from 'lucide-react';
import { useInvoiceDetail } from '@/features/cashier/hooks/useInvoiceDetail';
import { formatCurrency, SERVER_STATUS_LABEL } from '@/features/cashier/types/invoice';

const METHODS = [
    { value: 'CASH', label: 'Cash' },
    { value: 'BANK_TRANSFER', label: 'Bank transfer' },
    { value: 'CREDIT_CARD', label: 'Credit card' },
] as const;

/**
 * Invoice detail + manual payment.
 *
 * This route previously had an edit form; invoices are now only paid or cancelled here,
 * so the separate "update" page was removed.
 */
export default function InvoiceDetailPage() {
    const params = useParams();
    const invoiceId = params.id as string;

    const { invoice, loading, error, saving, recordPayment, cancel } = useInvoiceDetail(invoiceId);
    const [amount, setAmount] = useState('');
    const [method, setMethod] = useState<(typeof METHODS)[number]['value']>('CASH');
    const [reference, setReference] = useState('');
    const [note, setNote] = useState('');
    const [feedback, setFeedback] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);

    const pay = async () => {
        const value = Number(amount);
        if (!Number.isFinite(value) || value <= 0) {
            setFeedback({ kind: 'error', text: 'Enter an amount greater than zero.' });
            return;
        }
        try {
            await recordPayment({
                amount: value,
                paymentMethod: method,
                reference: reference.trim() || undefined,
                note: note.trim() || undefined,
            });
            setFeedback({ kind: 'ok', text: 'Payment recorded.' });
            setAmount('');
            setReference('');
            setNote('');
        } catch (err) {
            setFeedback({
                kind: 'error',
                text: err instanceof Error ? err.message : 'Failed to record the payment',
            });
        }
    };

    const cancelInvoice = async () => {
        const reason = window.prompt('Reason for cancelling this invoice?') ?? '';
        try {
            await cancel(reason.trim() || undefined);
            setFeedback({ kind: 'ok', text: 'Invoice cancelled.' });
        } catch (err) {
            setFeedback({
                kind: 'error',
                text: err instanceof Error ? err.message : 'Failed to cancel the invoice',
            });
        }
    };

    if (loading) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center gap-2 text-sm text-gray-500">
                <Loader2 className="h-4 w-4 animate-spin" /> Loading invoice...
            </div>
        );
    }

    if (error || !invoice) {
        return (
            <div className="mx-auto max-w-md space-y-3 rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
                <AlertCircle className="mx-auto h-8 w-8 text-red-500" />
                <p className="font-semibold text-red-700">Invoice unavailable</p>
                <p className="text-xs text-red-600">{error}</p>
            </div>
        );
    }

    const payable = invoice.status === 'PENDING' || invoice.status === 'PARTIAL';

    return (
        <div className="mx-auto max-w-[1200px] space-y-6 p-4 lg:p-8">
            <header className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h1 className="text-[22px] font-bold text-gray-800">
                        {invoice.invoiceCode ?? invoice.invoiceId}
                    </h1>
                    <p className="text-sm text-gray-500">
                        {invoice.patientName ?? 'Unknown patient'}
                        {invoice.patientPhone ? ` • ${invoice.patientPhone}` : ''}
                    </p>
                </div>
                <span className="rounded-full border border-gray-200 bg-white px-3 py-1 text-xs font-bold text-gray-700">
                    {SERVER_STATUS_LABEL[invoice.status]}
                </span>
            </header>

            {feedback && (
                <div
                    className={
                        feedback.kind === 'ok'
                            ? 'flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700'
                            : 'flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700'
                    }
                >
                    {feedback.kind === 'ok' ? (
                        <CheckCircle2 className="h-4 w-4" />
                    ) : (
                        <XCircle className="h-4 w-4" />
                    )}
                    {feedback.text}
                </div>
            )}

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Lines */}
                <section className="lg:col-span-7 space-y-4">
                    <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
                        <table className="w-full text-sm">
                            <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                                <tr>
                                    <th className="px-4 py-3 text-left font-semibold">Service</th>
                                    <th className="px-4 py-3 text-right font-semibold">Unit price</th>
                                    <th className="px-4 py-3 text-right font-semibold">Qty</th>
                                    <th className="px-4 py-3 text-right font-semibold">Line total</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {invoice.details.length === 0 && (
                                    <tr>
                                        <td colSpan={4} className="px-4 py-6 text-center text-xs text-gray-400">
                                            No services on this invoice.
                                        </td>
                                    </tr>
                                )}
                                {invoice.details.map((line) => (
                                    <tr key={line.invoiceDetailId}>
                                        <td className="px-4 py-3 font-medium text-gray-800">
                                            {line.serviceName}
                                        </td>
                                        <td className="px-4 py-3 text-right text-gray-600">
                                            {formatCurrency(line.unitPrice)}
                                        </td>
                                        <td className="px-4 py-3 text-right text-gray-600">
                                            {line.quantity}
                                        </td>
                                        <td className="px-4 py-3 text-right font-semibold text-gray-800">
                                            {formatCurrency(line.lineTotal ?? line.unitPrice)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="rounded-2xl border border-gray-200 bg-white p-5 text-sm">
                        <Row label="Subtotal" value={formatCurrency(invoice.totalAmount)} />
                        <Row label="Discount" value={`- ${formatCurrency(invoice.discountAmount)}`} />
                        <Row label="VAT" value={formatCurrency(invoice.vat)} />
                        <div className="mt-2 flex items-center justify-between border-t border-gray-100 pt-2 text-base font-bold text-gray-900">
                            <span>Grand total</span>
                            <span>{formatCurrency(invoice.grandTotal)}</span>
                        </div>
                        <Row label="Paid" value={formatCurrency(invoice.paidAmount)} />
                        <Row label="Remaining" value={formatCurrency(invoice.remainingAmount)} />
                    </div>
                </section>

                {/* Payment / history */}
                <section className="lg:col-span-5 space-y-4">
                    {payable && (
                        <div className="space-y-3 rounded-2xl border border-gray-200 bg-white p-5">
                            <h2 className="text-sm font-bold text-gray-800">Record a manual payment</h2>

                            <label className="block text-xs font-semibold text-gray-600">
                                Amount
                                <input
                                    type="number"
                                    min="0"
                                    value={amount}
                                    onChange={(event) => setAmount(event.target.value)}
                                    className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-teal-500/20"
                                    placeholder={String(invoice.remainingAmount ?? 0)}
                                />
                            </label>

                            <label className="block text-xs font-semibold text-gray-600">
                                Method
                                <select
                                    value={method}
                                    onChange={(event) =>
                                        setMethod(event.target.value as (typeof METHODS)[number]['value'])
                                    }
                                    className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
                                >
                                    {METHODS.map((option) => (
                                        <option key={option.value} value={option.value}>
                                            {option.label}
                                        </option>
                                    ))}
                                </select>
                            </label>

                            <label className="block text-xs font-semibold text-gray-600">
                                Reference
                                <input
                                    value={reference}
                                    onChange={(event) => setReference(event.target.value)}
                                    className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
                                    placeholder="Receipt number (optional)"
                                />
                            </label>

                            <label className="block text-xs font-semibold text-gray-600">
                                Note
                                <input
                                    value={note}
                                    onChange={(event) => setNote(event.target.value)}
                                    className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
                                    placeholder="Note (optional)"
                                />
                            </label>

                            <button
                                onClick={() => void pay()}
                                disabled={saving}
                                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#149f87] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#11826e] disabled:opacity-60"
                            >
                                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                                Confirm payment
                            </button>

                            <button
                                onClick={() => void cancelInvoice()}
                                disabled={saving}
                                className="w-full rounded-xl border border-red-200 px-4 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-60"
                            >
                                Cancel invoice
                            </button>
                        </div>
                    )}

                    <div className="rounded-2xl border border-gray-200 bg-white p-5">
                        <h2 className="mb-3 text-sm font-bold text-gray-800">
                            Payment history ({invoice.payments.length})
                        </h2>
                        {invoice.payments.length === 0 ? (
                            <p className="text-xs text-gray-400">No payments recorded yet.</p>
                        ) : (
                            <ol className="space-y-3 border-l border-gray-200 pl-4">
                                {invoice.payments.map((payment) => (
                                    <li key={payment.paymentId} className="text-xs">
                                        <div className="font-semibold text-gray-800">
                                            {formatCurrency(payment.amount)} • {payment.paymentMethod}
                                        </div>
                                        <div className="text-gray-500">
                                            {payment.status}
                                            {payment.transactionId ? ` • ${payment.transactionId}` : ''}
                                            {payment.createdAt
                                                ? ` • ${new Date(payment.createdAt).toLocaleString('vi-VN')}`
                                                : ''}
                                        </div>
                                        {payment.reason && (
                                            <div className="text-gray-400">{payment.reason}</div>
                                        )}
                                    </li>
                                ))}
                            </ol>
                        )}
                    </div>
                </section>
            </div>
        </div>
    );
}

function Row({ label, value }: { label: string; value: string }) {
    return (
        <div className="flex items-center justify-between py-1 text-gray-600">
            <span>{label}</span>
            <span className="font-medium text-gray-800">{value}</span>
        </div>
    );
}
