import { PageRequestParams } from "./common";

export interface InvoiceItem {
  id: string;
  name: string;
  category: "CONSULTATION" | "LAB_TEST" | "MEDICINE" | "TREATMENT";
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export type InvoiceType = "INITIAL" | "FINAL";
export type InvoiceStatus = "PENDING" | "PAID" | "CANCELLED";
export type BillingStatusTab = "ALL" | "PAID" | "UNPAID";

export interface Invoice {
  id: string;
  code: string; // e.g. "INV-INIT-2026-001"
  appointmentId: string;
  patientId: string;
  patientName: string;
  type: InvoiceType;
  title: string;
  totalAmount: number;
  status: InvoiceStatus;
  createdAt: string;
  paidAt?: string;
  paymentMethod?: string;
  items: InvoiceItem[];
  qrCodeUrl?: string;
  doctorName?: string;
  departmentName?: string;
}

export interface PatientPaymentDTO {
  paymentId: string;
  paymentMethod: string;
  transactionId: string | null;
  isSuccess?: boolean;
  success?: boolean;
  createdAt: string | null;
}

export interface PatientInvoiceDetailDTO {
  invoiceDetailId: string;
  serviceId: string | null;
  serviceName: string | null;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
  createdAt: string | null;
}

export interface PatientInvoiceDTO {
  invoiceId: string;
  invoiceCode: string | null;
  patientId: string | null;
  appointmentId: string | null;
  preferredPaymentMethod: "CASH" | "BANK_TRANSFER" | null;
  totalAmount: number;
  discountAmount: number;
  vat: number;
  grandTotal: number;
  status:
    | "PENDING"
    | "AWAITING_CASH"
    | "PAID"
    | "PARTIAL"
    | "REFUNDED"
    | "CANCELLED"
    | "FAILED"
    | string;
  createdAt: string | null;
  updatedAt: string | null;
  payments: PatientPaymentDTO[];
  details: PatientInvoiceDetailDTO[];
}

export type InvoicePageRequest = PageRequestParams;

