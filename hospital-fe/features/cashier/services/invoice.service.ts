import { invoices } from '@/features/cashier/data/mock/invoices';
import { Invoice } from '@/features/cashier/types/invoice';

export const invoiceService = {
    async getInvoices(): Promise<Invoice[]> {
        return invoices;
    },
};