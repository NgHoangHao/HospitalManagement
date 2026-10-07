export type PaymentStatus = "Paid" | "Pending" | "Failed" | "Refunded";

export type PaymentMethod =
  | "QR Pay"
  | "Bank Card"
  | "E-Wallet"
  | "Internet Banking";

export interface Transaction {
  id: string;
  invoiceId: string;
  patientName: string;
  department: string;
  doctorName: string;
  amount: number;
  method: PaymentMethod;
  status: PaymentStatus;
  date: string;
  time: string;
}

export interface DepartmentRevenue {
  department: string;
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
}
