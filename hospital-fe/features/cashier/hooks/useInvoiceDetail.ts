'use client';

import { useCallback, useEffect, useState } from 'react';
import { InvoiceDetailDTO } from '@/features/cashier/types/invoice';
import { invoiceService } from '@/features/cashier/services/invoice.service';

/**
 * Invoice detail straight from GET /invoices/{id}. The page renders the DTO directly,
 * so no mock data is involved.
 */
/** Reference to the payment payload type without re-deriving it inside the callback. */
type PaymentPayload = Parameters<typeof invoiceService.confirmCashPayment>[1];

export const useInvoiceDetail = (invoiceId: string) => {
    const [invoice, setInvoice] = useState<InvoiceDetailDTO | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);

    const load = useCallback(async () => {
        if (!invoiceId) {
            setLoading(false);
            return;
        }
        setLoading(true);
        setError(null);
        try {
            setInvoice(await invoiceService.getById(invoiceId));
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to load the invoice');
            setInvoice(null);
        } finally {
            setLoading(false);
        }
    }, [invoiceId]);

    useEffect(() => {
        // State is only set inside the async callback, never synchronously in this effect.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        void load();
    }, [load]);

    const confirmCashPayment = useCallback(
        async (payload: PaymentPayload) => {
            setSaving(true);
            setError(null);
            try {
                const updated = await invoiceService.confirmCashPayment(invoiceId, payload);
                setInvoice(updated);
                return updated;
            } catch (err) {
                const message =
                    err instanceof Error ? err.message : 'Failed to confirm the cash payment';
                setError(message);
                throw new Error(message);
            } finally {
                setSaving(false);
            }
        },
        [invoiceId]
    );

    const chooseMethod = useCallback(
        async (method: 'CASH' | 'BANK_TRANSFER') => {
            setSaving(true);
            setError(null);
            try {
                const updated = await invoiceService.choosePaymentMethod(invoiceId, method);
                setInvoice(updated);
                return updated;
            } catch (err) {
                const message =
                    err instanceof Error ? err.message : 'Failed to set the payment method';
                setError(message);
                throw new Error(message);
            } finally {
                setSaving(false);
            }
        },
        [invoiceId]
    );

    const cancel = useCallback(
        async (reason?: string) => {
            setSaving(true);
            setError(null);
            try {
                const updated = await invoiceService.cancel(invoiceId, reason);
                setInvoice(updated);
                return updated;
            } catch (err) {
                const message = err instanceof Error ? err.message : 'Failed to cancel the invoice';
                setError(message);
                throw new Error(message);
            } finally {
                setSaving(false);
            }
        },
        [invoiceId]
    );

    return { invoice, loading, error, saving, refresh: load, chooseMethod, confirmCashPayment, cancel };
};
