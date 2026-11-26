export type PaymentStatus = "Paid" | "Pending" | "Failed" | "Refunded" | "Partial" | "Awaiting Cash";

export type PaymentMethod =
  | "QR Pay"
  | "Bank Card"
  | "E-Wallet"
  | "Internet Banking"
  | "BANK_TRANSFER"
  | "CASH"
  | "VNPAY"
  | "MOMO"
  | "OTHER";

/** Raw status values from backend InvoiceStatus enum */
export type InvoiceStatusRaw =
  | "PENDING"
  | "AWAITING_CASH"
  | "PAID"
  | "PARTIAL"
  | "REFUNDED"
  | "CANCELLED"
  | "FAILED";

export interface Transaction {
  id: string;
  invoiceId: string;
  invoiceCode?: string;
  patientName: string;
  patientId?: string;
  department: string;
  doctorName: string;
  amount: number;
  grandTotal?: number;
  paidAmount?: number;
  method: PaymentMethod;
  status: PaymentStatus;
  date: string;
  time: string;
  serviceCount?: number;
  rawStatus?: InvoiceStatusRaw;
}

export interface DepartmentRevenue {
  department: string;
  revenue: number;
}

export interface PaymentMethodRevenue {
  method: string;
  count: number;
  revenue: number;
}

export interface PaymentStatusSummary {
  status: PaymentStatus;
  count: number;
  percentage: number;
  color: string;
}

export interface PaymentMetrics {
  totalRevenue: number;
  revenueTransactions: number;
  revenueChangePercentage: number;
  pendingAmount: number;
  pendingCount: number;
  failedOrRefundedCount: number;
  avgPerVisitAmount: number;
  collectedToday?: number;
  totalBilled?: number;
  totalOutstanding?: number;
  totalInvoices?: number;
}

/** Backend InvoiceStatsResponse */
export interface InvoiceStatsResponse {
  totalInvoices: number;
  pendingInvoices: number;
  paidInvoices: number;
  cancelledInvoices: number;
  totalBilled: number;
  totalCollected: number;
  totalOutstanding: number;
  collectedToday: number;
  paymentMethods: Array<{
    paymentMethod: string;
    count: number;
    amount: number;
    status: string | null;
  }>;
}

/** Backend InvoiceSummaryResponse */
export interface InvoiceSummaryResponse {
  invoiceId: string;
  invoiceCode: string;
  patientId: string;
  patientName: string;
  appointmentId: string;
  totalAmount: number;
  discountAmount: number;
  vat: number;
  grandTotal: number;
  paidAmount: number;
  status: InvoiceStatusRaw;
  preferredPaymentMethod: string | null;
  serviceCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface InvoiceDetailLine {
  invoiceDetailId?: string;
  serviceId?: string;
  serviceName?: string;
  quantity?: number;
  unitPrice?: number;
  lineTotal?: number;
  totalPrice?: number;
  amount?: number;
  description?: string;
}

export interface PaymentEntryResponse {
  paymentId: string;
  amount: number;
  paymentMethod: string | null;
  transactionId: string | null;
  success: boolean;
  reason: string | null;
  status: string | null;
  createdAt: string | null;
}

/** Backend InvoiceDetailViewResponse */
export interface InvoiceDetailView {
  invoiceId: string;
  invoiceCode: string;
  patientId: string | null;
  patientName: string | null;
  patientPhone: string | null;
  patientGender: string | null;
  appointmentId: string | null;
  totalAmount: number;
  discountAmount: number;
  vat: number;
  grandTotal: number;
  paidAmount: number;
  remainingAmount: number;
  status: InvoiceStatusRaw;
  preferredPaymentMethod: string | null;
  note?: string | null;
  createdAt: string | null;
  updatedAt: string | null;
  details: InvoiceDetailLine[];
  payments: PaymentEntryResponse[];
}
