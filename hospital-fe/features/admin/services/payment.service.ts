import {
  Transaction,
  DepartmentRevenue,
  PaymentMethodRevenue,
  PaymentStatusSummary,
  PaymentMetrics,
  InvoiceStatsResponse,
  InvoiceSummaryResponse,
  InvoiceDetailView,
  InvoiceStatusRaw,
  PaymentStatus,
  PaymentMethod,
} from "@/features/admin/types/payment";
import { api } from "@/lib/axios";
import { ApiResponse } from "@/components/types/ApiResponse";

// ── Status & method mapping ─────────────────────────────────────────────────

export function mapInvoiceStatus(raw: InvoiceStatusRaw): PaymentStatus {
  switch (raw) {
    case "PAID":
      return "Paid";
    case "AWAITING_CASH":
      return "Awaiting Cash";
    case "PENDING":
      return "Pending";
    case "PARTIAL":
      return "Partial";
    case "REFUNDED":
      return "Refunded";
    case "CANCELLED":
    case "FAILED":
      return "Failed";
    default:
      return "Pending";
  }
}

export function mapPaymentMethod(raw: string | null | undefined): PaymentMethod {
  if (!raw) return "QR Pay";
  switch (raw.toUpperCase()) {
    case "BANK_TRANSFER":
      return "QR Pay";
    case "VNPAY":
      return "Internet Banking";
    case "CASH":
      return "Bank Card";
    case "MOMO":
      return "E-Wallet";
    default:
      return "QR Pay";
  }
}

export function formatMethodLabel(raw: string): string {
  switch (raw.toUpperCase()) {
    case "BANK_TRANSFER":
      return "QR / Bank Transfer";
    case "CASH":
      return "Cash (Counter)";
    case "VNPAY":
      return "VNPay";
    case "MOMO":
      return "MoMo";
    default:
      return raw;
  }
}

function mapInvoiceSummaryToTransaction(inv: InvoiceSummaryResponse): Transaction {
  const createdAt = inv.createdAt ? new Date(inv.createdAt) : null;
  const isValidDate = createdAt && !Number.isNaN(createdAt.getTime());

  return {
    id: inv.invoiceId,
    invoiceId: inv.invoiceCode || inv.invoiceId.slice(0, 12).toUpperCase(),
    invoiceCode: inv.invoiceCode,
    patientName: inv.patientName || "—",
    patientId: inv.patientId,
    department: `${inv.serviceCount ?? 0} service(s)`,
    doctorName: `Paid: ${formatVND(Number(inv.paidAmount ?? 0))}`,
    amount: Number(inv.grandTotal ?? inv.totalAmount ?? 0),
    grandTotal: Number(inv.grandTotal ?? 0),
    paidAmount: Number(inv.paidAmount ?? 0),
    method: mapPaymentMethod(inv.preferredPaymentMethod),
    status: mapInvoiceStatus(inv.status),
    rawStatus: inv.status,
    date: isValidDate
      ? createdAt!.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" })
      : "—",
    time: isValidDate
      ? createdAt!.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })
      : "—",
    serviceCount: inv.serviceCount,
  };
}

function buildMetricsFromStats(stats: InvoiceStatsResponse): PaymentMetrics {
  const avgPerVisit =
    stats.paidInvoices > 0
      ? Math.round(Number(stats.totalCollected) / stats.paidInvoices)
      : 0;

  return {
    totalRevenue: Number(stats.totalCollected ?? 0),
    revenueTransactions: stats.paidInvoices ?? 0,
    revenueChangePercentage: 0,
    pendingAmount: Number(stats.totalOutstanding ?? 0),
    pendingCount: stats.pendingInvoices ?? 0,
    failedOrRefundedCount: stats.cancelledInvoices ?? 0,
    avgPerVisitAmount: avgPerVisit,
    collectedToday: Number(stats.collectedToday ?? 0),
    totalBilled: Number(stats.totalBilled ?? 0),
    totalOutstanding: Number(stats.totalOutstanding ?? 0),
    totalInvoices: stats.totalInvoices ?? 0,
  };
}

function buildStatusBreakdown(stats: InvoiceStatsResponse): PaymentStatusSummary[] {
  const paid = stats.paidInvoices ?? 0;
  const pending = stats.pendingInvoices ?? 0;
  const cancelled = stats.cancelledInvoices ?? 0;
  const other = Math.max(0, (stats.totalInvoices ?? 0) - paid - pending - cancelled);
  const total = paid + pending + cancelled + other;

  const pct = (n: number) => (total > 0 ? Math.round((n / total) * 100) : 0);

  const result: PaymentStatusSummary[] = [
    { status: "Paid", count: paid, percentage: pct(paid), color: "#00BBA7" },
    { status: "Pending", count: pending, percentage: pct(pending), color: "#F59E0B" },
    { status: "Failed", count: cancelled, percentage: pct(cancelled), color: "#EF4444" },
  ];

  if (other > 0) {
    result.push({ status: "Awaiting Cash", count: other, percentage: pct(other), color: "#64748B" });
  }

  return result;
}

function buildMethodRevenue(stats: InvoiceStatsResponse): PaymentMethodRevenue[] {
  const map = new Map<string, { count: number; revenue: number }>();
  for (const pm of stats.paymentMethods ?? []) {
    const label = formatMethodLabel(pm.paymentMethod);
    const existing = map.get(label) ?? { count: 0, revenue: 0 };
    existing.count += pm.count ?? 0;
    existing.revenue += Number(pm.amount ?? 0);
    map.set(label, existing);
  }
  return Array.from(map.entries()).map(([method, v]) => ({
    method,
    count: v.count,
    revenue: v.revenue,
  }));
}

// ── Page response type (matches backend) ───────────────────────────────────

interface InvoicePageResponse {
  data: InvoiceSummaryResponse[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  isLast: boolean;
}

export const paymentService = {
  async getInvoiceStats(): Promise<InvoiceStatsResponse> {
    const res = await api.get<ApiResponse<InvoiceStatsResponse>>("/invoices/stats");
    return res.data.data;
  },

  async getPaymentMetrics(): Promise<PaymentMetrics> {
    const stats = await paymentService.getInvoiceStats();
    return buildMetricsFromStats(stats);
  },

  async getDepartmentRevenue(): Promise<DepartmentRevenue[]> {
    const stats = await paymentService.getInvoiceStats();
    return buildMethodRevenue(stats).map((m) => ({
      department: m.method,
      revenue: m.revenue,
    }));
  },

  async getPaymentStatusBreakdown(): Promise<PaymentStatusSummary[]> {
    const stats = await paymentService.getInvoiceStats();
    return buildStatusBreakdown(stats);
  },

  async getTransactions(page = 1, size = 100, search?: string): Promise<Transaction[]> {
    const payload: Record<string, unknown> = { page, size, sortDirection: "DESC" };
    if (search?.trim()) payload.search = search.trim();

    const res = await api.post<ApiResponse<InvoicePageResponse>>("/invoices/page", payload);
    const items = res.data.data?.data ?? [];
    return items.map(mapInvoiceSummaryToTransaction);
  },

  /** Fetches stats and recent invoices in parallel with a single /invoices/stats call. */
  async getPaymentDashboardData(page = 1, size = 100, search?: string) {
    const payload: Record<string, unknown> = { page, size, sortDirection: "DESC" };
    if (search?.trim()) payload.search = search.trim();

    const [statsRes, pageRes] = await Promise.all([
      api.get<ApiResponse<InvoiceStatsResponse>>("/invoices/stats"),
      api.post<ApiResponse<InvoicePageResponse>>("/invoices/page", payload),
    ]);

    const stats = statsRes.data.data;
    const pageData = pageRes.data.data;

    return {
      metrics: buildMetricsFromStats(stats),
      statusBreakdown: buildStatusBreakdown(stats),
      methodRevenue: buildMethodRevenue(stats),
      transactions: (pageData?.data ?? []).map(mapInvoiceSummaryToTransaction),
      totalElements: pageData?.totalElements ?? 0,
      totalPages: pageData?.totalPages ?? 1,
    };
  },

  async getInvoiceDetail(invoiceId: string): Promise<InvoiceDetailView> {
    const res = await api.get<ApiResponse<InvoiceDetailView>>(`/invoices/${invoiceId}`);
    return res.data.data;
  },

  async cancelInvoice(invoiceId: string, reason?: string): Promise<InvoiceDetailView> {
    const res = await api.post<ApiResponse<InvoiceDetailView>>(
      `/invoices/${invoiceId}/cancel`,
      null,
      { params: reason ? { reason } : undefined }
    );
    return res.data.data;
  },
};

/**
 * Currency formatter helper for Vietnamese Dong (VND)
 */
export function formatVND(amount: number): string {
  return `${amount.toLocaleString("vi-VN")}₫`;
}
