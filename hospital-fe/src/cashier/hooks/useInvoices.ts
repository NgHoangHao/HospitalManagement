'use client';

import {
    useEffect,
    useState,
} from 'react';

import { Invoice } from '@/src/cashier/types/invoice';
import { invoiceService } from '@/src/cashier/services/invoice.service';

export function useInvoices() {
    const [invoices, setInvoices] =
        useState<Invoice[]>([]);

    const [loading, setLoading] =
        useState(true);

    useEffect(() => {
        const loadInvoices = async () => {
            try {
                const data =
                    await invoiceService.getInvoices();

                setInvoices(data);
            } finally {
                setLoading(false);
            }
        };

        loadInvoices();
    }, []);

    return {
        invoices,
        loading,
    };
}