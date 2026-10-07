export type InvoiceStatus =
    | 'Paid'
    | 'Pending'
    | 'Overdue';

export type PaymentStatus =
    | 'Paid'
    | 'Unpaid';

export interface Invoice {
    id: string;
    date: string;
    patient: string;
    department: string;
    amount: string;
    status: InvoiceStatus;
    paymentStatus: PaymentStatus;
}