export type InvoiceStatus =
    | 'Paid'
    | 'Pending'
    | 'Partial'
    | 'Cancelled'
    | 'Refunded'
    | 'Failed'
    | 'Overdue'
    | 'Awaiting cash';

export type PaymentStatus =
    | 'Paid'
    | 'Unpaid';

export interface Invoice {
    id: string;
    invoiceCode: string | null;
    date: string;
    patientId: string | null;
    patient: string;
    department: string;
    amount: string;
    paidAmount: string;
    status: InvoiceStatus;
    paymentStatus: PaymentStatus;
    preferredPaymentMethod: 'CASH' | 'BANK_TRANSFER' | null;
    serviceCount: number;
}

/** Raw server status values (InvoiceStatus enum). */
export type ServerInvoiceStatus =
    | 'PENDING'
    | 'AWAITING_CASH'
    | 'PAID'
    | 'PARTIAL'
    | 'REFUNDED'
    | 'CANCELLED'
    | 'FAILED';

export interface InvoiceSummaryDTO {
    invoiceId: string;
    invoiceCode: string | null;
    patientId: string | null;
    patientName: string | null;
    appointmentId: string | null;
    totalAmount: number | null;
    discountAmount: number | null;
    vat: number | null;
    grandTotal: number | null;
    paidAmount: number | null;
    status: ServerInvoiceStatus;
    preferredPaymentMethod: 'CASH' | 'BANK_TRANSFER' | null;
    serviceCount: number;
    createdAt: string | null;
    updatedAt: string | null;
}

export interface InvoiceLineDTO {
    invoiceDetailId: string;
    serviceId: string;
    serviceName: string;
    unitPrice: number | null;
    quantity: number;
    lineTotal: number | null;
    createdAt: string | null;
}

export interface InvoicePaymentDTO {
    paymentId: string;
    amount: number | null;
    paymentMethod: string | null;
    transactionId: string | null;
    success: boolean;
    reason: string | null;
    status: string | null;
    createdAt: string | null;
}

export interface InvoiceDetailDTO extends Omit<InvoiceSummaryDTO, 'serviceCount'> {
    patientPhone: string | null;
    patientGender: string | null;
    remainingAmount: number | null;
    note: string | null;
    details: InvoiceLineDTO[];
    payments: InvoicePaymentDTO[];
}

export interface InvoiceStatsDTO {
    totalInvoices: number;
    pendingInvoices: number;
    paidInvoices: number;
    cancelledInvoices: number;
    totalBilled: number;
    totalCollected: number;
    totalOutstanding: number;
    collectedToday: number;
    paymentMethods: {
        paymentMethod: string;
        count: number;
        amount: number;
    }[];
    dailyCollections?: {
        date: string;
        amount: number;
    }[];
    trendingServices?: {
        serviceId: string;
        serviceName: string;
        count: number;
        revenue: number;
    }[];
}

export const SERVER_STATUS_LABEL: Record<ServerInvoiceStatus, InvoiceStatus> = {
    PENDING: 'Pending',
    AWAITING_CASH: 'Awaiting cash',
    PAID: 'Paid',
    PARTIAL: 'Partial',
    REFUNDED: 'Refunded',
    CANCELLED: 'Cancelled',
    FAILED: 'Failed',
};

export function formatCurrency(value: number | null | undefined): string {
    const amount = value ?? 0;
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
}

/** Formats an ISO date from the API as dd/MM/yyyy. Returns '-' for missing values. */
export function formatInvoiceDate(value: string | null | undefined): string {
    if (!value) return '-';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '-';
    return date.toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
    });
}

/** Formats an ISO timestamp from the API as dd/MM/yyyy HH:mm. */
export function formatInvoiceDateTime(value: string | null | undefined): string {
    if (!value) return '-';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '-';
    return date.toLocaleString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}
