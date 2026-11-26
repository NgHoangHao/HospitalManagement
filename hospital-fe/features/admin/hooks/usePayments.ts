"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import {
  Transaction,
  DepartmentRevenue,
  PaymentStatusSummary,
  PaymentMetrics,
  PaymentStatus,
  InvoiceDetailView,
} from "@/features/admin/types/payment";
import { paymentService } from "@/features/admin/services/payment.service";
import { toast } from "sonner";

export type StatusTabOption = "All" | PaymentStatus;

export function usePayments() {
  const [metrics, setMetrics] = useState<PaymentMetrics | null>(null);
  const [departmentRevenue, setDepartmentRevenue] = useState<DepartmentRevenue[]>([]);
  const [statusBreakdown, setStatusBreakdown] = useState<PaymentStatusSummary[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [totalElements, setTotalElements] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState("");
  const [activeStatusTab, setActiveStatusTab] = useState<StatusTabOption>("All");
  const [categoryFilter, setCategoryFilter] = useState("All");

  // Detail modal state
  const [selectedInvoice, setSelectedInvoice] = useState<InvoiceDetailView | null>(null);
  const [detailLoading, setDetailLoading] = useState<boolean>(false);
  const [cancelling, setCancelling] = useState<boolean>(false);

  const applyDashboardData = useCallback(
    (data: Awaited<ReturnType<typeof paymentService.getPaymentDashboardData>>) => {
      setMetrics(data.metrics);
      setDepartmentRevenue(
        data.methodRevenue.map((m) => ({
          department: m.method,
          revenue: m.revenue,
        }))
      );
      setStatusBreakdown(data.statusBreakdown);
      setTransactions(data.transactions);
      setTotalElements(data.totalElements);
    },
    []
  );

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await paymentService.getPaymentDashboardData(1, 100);
      applyDashboardData(data);
    } catch (err) {
      console.error("Failed to load payment data:", err);
      setError(err instanceof Error ? err.message : "Failed to load payment data");
    } finally {
      setLoading(false);
    }
  }, [applyDashboardData]);

  useEffect(() => {
    let cancelled = false;
    paymentService
      .getPaymentDashboardData(1, 100)
      .then((data) => {
        if (!cancelled) applyDashboardData(data);
      })
      .catch((err) => {
        if (!cancelled) {
          console.error("Failed to load payment data:", err);
          setError(err instanceof Error ? err.message : "Failed to load payment data");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [applyDashboardData]);

  const filteredTransactions = useMemo(() => {
    return transactions.filter((tx) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesPatient = tx.patientName.toLowerCase().includes(q);
        const matchesInvoice = tx.invoiceId.toLowerCase().includes(q);
        if (!matchesPatient && !matchesInvoice) return false;
      }

      if (activeStatusTab !== "All" && tx.status !== activeStatusTab) {
        return false;
      }

      if (categoryFilter !== "All" && tx.method !== categoryFilter) {
        return false;
      }

      return true;
    });
  }, [transactions, searchQuery, activeStatusTab, categoryFilter]);

  const openInvoiceDetail = useCallback(async (invoiceId: string) => {
    setDetailLoading(true);
    try {
      const detail = await paymentService.getInvoiceDetail(invoiceId);
      setSelectedInvoice(detail);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load invoice details");
    } finally {
      setDetailLoading(false);
    }
  }, []);

  const closeInvoiceDetail = useCallback(() => {
    setSelectedInvoice(null);
  }, []);

  const handleCancelInvoice = useCallback(
    async (invoiceId: string, reason?: string) => {
      setCancelling(true);
      try {
        const updated = await paymentService.cancelInvoice(invoiceId, reason);
        setSelectedInvoice(updated);
        toast.success("Invoice cancelled successfully");
        await loadData();
      } catch (err: unknown) {
        const msg =
          (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
          (err instanceof Error ? err.message : "Failed to cancel invoice");
        toast.error(msg);
      } finally {
        setCancelling(false);
      }
    },
    [loadData]
  );

  const handleExport = () => {
    if (filteredTransactions.length === 0) {
      toast.info("No transactions to export");
      return;
    }
    const headers = ["Invoice ID", "Patient", "Amount (VND)", "Paid (VND)", "Method", "Status", "Date", "Time"];
    const rows = filteredTransactions.map((tx) => [
      `"${tx.invoiceId}"`,
      `"${tx.patientName}"`,
      tx.amount.toString(),
      (tx.paidAmount ?? 0).toString(),
      `"${tx.method}"`,
      `"${tx.status}"`,
      `"${tx.date}"`,
      `"${tx.time}"`,
    ]);
    const csv = [headers, ...rows].map((r) => r.join(",")).join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `transactions-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success("Exported transactions CSV");
  };

  return {
    metrics,
    departmentRevenue,
    statusBreakdown,
    transactions: filteredTransactions,
    allCount: totalElements || transactions.length,
    loading,
    error,
    refresh: loadData,
    searchQuery,
    setSearchQuery,
    activeStatusTab,
    setActiveStatusTab,
    categoryFilter,
    setCategoryFilter,
    handleExport,
    selectedInvoice,
    detailLoading,
    cancelling,
    openInvoiceDetail,
    closeInvoiceDetail,
    handleCancelInvoice,
  };
}
