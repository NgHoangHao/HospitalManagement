import type { InvoiceStatus } from '@/features/cashier/types/invoice';

export interface DashboardStat {
    title: string;
    value: string;
    change: string;
    type: 'increase' | 'overdue';
}

export interface CollectionData {
    name: string;
    value: number;
}

export interface PaymentMethod {
    name: string;
    value: number;
    amount: string;
    color: string;
}

export type { InvoiceStatus };

export interface RecentInvoice {
    id: string;
    code: string;
    patient: string;
    amount: string;
    status: InvoiceStatus;
}

export interface TrendingService {
    name: string;
    count: number;
    revenue: string;
}
