'use client';

import { useCallback, useEffect, useState } from 'react';

import { Invoice } from '@/features/cashier/types/invoice';
import { invoiceService } from '@/features/cashier/services/invoice.service';

export function useInvoices() {
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [page, setPage] = useState(1);
    const [size, setSize] = useState(10);
    const [search, setSearch] = useState('');
    const [status, setStatus] = useState('All');
    const [fromDate, setFromDate] = useState('');
    const [toDate, setToDate] = useState('');
    const [totalElements, setTotalElements] = useState(0);
    const [totalPages, setTotalPages] = useState(1);

    const load = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const result = await invoiceService.getPage({
                page,
                size,
                search,
                status,
                fromDate: fromDate || undefined,
                toDate: toDate || undefined,
            });
            setInvoices(result.data);
            setTotalElements(result.totalElements);
            setTotalPages(result.totalPages || 1);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to load invoices');
            setInvoices([]);
            setTotalElements(0);
            setTotalPages(1);
        } finally {
            setLoading(false);
        }
    }, [page, size, search, status, fromDate, toDate]);

    useEffect(() => {
        // State is only set inside the async callback, never synchronously in this effect.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        void load();
    }, [load]);

    return {
        invoices,
        loading,
        error,
        refresh: load,
        page,
        setPage,
        size,
        setSize,
        search,
        setSearch,
        status,
        setStatus,
        fromDate,
        setFromDate,
        toDate,
        setToDate,
        totalElements,
        totalPages,
    };
}
