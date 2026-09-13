import { invoices } from '@/src/cashier/data/mock/invoices';
import { Invoice } from '@/src/cashier/types/invoice';

export const invoiceService = {
    async getInvoices(): Promise<Invoice[]> {
        return invoices;
    },
};