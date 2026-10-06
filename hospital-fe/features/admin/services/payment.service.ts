import {
  Transaction,
  DepartmentRevenue,
  PaymentStatusSummary,
  PaymentMetrics,
} from "@/features/admin/types/payment";
import {
  mockPaymentMetrics,
  mockDepartmentRevenue,
  mockPaymentStatusBreakdown,
  mockTransactions,
} from "@/features/admin/data/mock/payments";

export const paymentService = {
  async getPaymentMetrics(): Promise<PaymentMetrics> {
    return Promise.resolve({ ...mockPaymentMetrics });
  },

  async getDepartmentRevenue(): Promise<DepartmentRevenue[]> {
    return Promise.resolve([...mockDepartmentRevenue]);
  },

  async getPaymentStatusBreakdown(): Promise<PaymentStatusSummary[]> {
    return Promise.resolve([...mockPaymentStatusBreakdown]);
  },

  async getTransactions(): Promise<Transaction[]> {
    return Promise.resolve([...mockTransactions]);
  },
};

/**
 * Currency formatter helper for Vietnamese Dong (VND)
 */
export function formatVND(amount: number): string {
  return `${amount.toLocaleString("vi-VN")}₫`;
}
