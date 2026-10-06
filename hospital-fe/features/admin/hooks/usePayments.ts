"use client";

import { useState, useEffect, useMemo } from "react";
import {
  Transaction,
  DepartmentRevenue,
  PaymentStatusSummary,
  PaymentMetrics,
  PaymentStatus,
} from "@/features/admin/types/payment";
import { paymentService } from "@/features/admin/services/payment.service";

export type StatusTabOption = "All" | PaymentStatus;

export function usePayments() {
  const [metrics, setMetrics] = useState<PaymentMetrics | null>(null);
  const [departmentRevenue, setDepartmentRevenue] = useState<DepartmentRevenue[]>([]);
  const [statusBreakdown, setStatusBreakdown] = useState<PaymentStatusSummary[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState("");
  const [activeStatusTab, setActiveStatusTab] = useState<StatusTabOption>("All");
  const [categoryFilter, setCategoryFilter] = useState("All");

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const [m, rev, sb, txs] = await Promise.all([
          paymentService.getPaymentMetrics(),
          paymentService.getDepartmentRevenue(),
          paymentService.getPaymentStatusBreakdown(),
          paymentService.getTransactions(),
        ]);
        setMetrics(m);
        setDepartmentRevenue(rev);
        setStatusBreakdown(sb);
        setTransactions(txs);
      } catch (err) {
        console.error("Failed to load payment data:", err);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  const filteredTransactions = useMemo(() => {
    return transactions.filter((tx) => {
      // 1. Search Query filter (patientName or invoiceId)
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesPatient = tx.patientName.toLowerCase().includes(q);
        const matchesInvoice = tx.invoiceId.toLowerCase().includes(q);
        if (!matchesPatient && !matchesInvoice) return false;
      }

      // 2. Status Tab Filter
      if (activeStatusTab !== "All" && tx.status !== activeStatusTab) {
        return false;
      }

      // 3. Category Filter (Department)
      if (categoryFilter !== "All" && tx.department !== categoryFilter) {
        return false;
      }

      return true;
    });
  }, [transactions, searchQuery, activeStatusTab, categoryFilter]);

  const handleExport = () => {
    console.log("Exporting transaction report...");
    alert("Exporting payment transaction report...");
  };

  return {
    metrics,
    departmentRevenue,
    statusBreakdown,
    transactions: filteredTransactions,
    allCount: transactions.length,
    loading,
    searchQuery,
    setSearchQuery,
    activeStatusTab,
    setActiveStatusTab,
    categoryFilter,
    setCategoryFilter,
    handleExport,
  };
}
