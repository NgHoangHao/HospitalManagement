"use client";

import React from "react";
import { AlertCircle, RefreshCw } from "lucide-react";
import { PaymentSummaryCards } from "@/features/admin/components/payments/PaymentSummaryCards";
import { RevenueByDepartmentChart } from "@/features/admin/components/payments/RevenueByDepartmentChart";
import { PaymentStatusBreakdown } from "@/features/admin/components/payments/PaymentStatusBreakdown";
import { PaymentTableToolbar } from "@/features/admin/components/payments/PaymentTableToolbar";
import { TransactionsTable } from "@/features/admin/components/payments/TransactionsTable";
import { InvoiceDetailModal } from "@/features/admin/components/payments/InvoiceDetailModal";
import { AdminPageShell } from "@/features/admin/components/layout/AdminPageShell";
import { usePayments } from "@/features/admin/hooks/usePayments";
import { Button } from "@/components/ui/button";

export default function PaymentsPage() {
  const {
    metrics,
    departmentRevenue,
    statusBreakdown,
    transactions,
    allCount,
    loading,
    error,
    refresh,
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
  } = usePayments();

  return (
    <AdminPageShell>
      {/* Section 1: Page Header Title & Refresh */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">
            Payment Management
          </h1>
          <p className="text-xs text-gray-500 font-medium">
            Admin / Payments - Monitor hospital billing, payment channels, and invoices
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => void refresh()}
          disabled={loading}
          className="h-9 px-3.5 rounded-xl border-gray-200 bg-white text-xs font-semibold text-gray-700 self-start sm:self-auto"
        >
          <RefreshCw className={`h-3.5 w-3.5 mr-1.5 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Section 2: Top Summary Metric Cards (4 Columns) */}
      <PaymentSummaryCards metrics={metrics} loading={loading} />

      {/* Section 3: Middle Charts Section (Revenue Chart 2fr | Status Breakdown 1fr) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-stretch">
        <div className="lg:col-span-8 xl:col-span-8">
          <RevenueByDepartmentChart data={departmentRevenue} />
        </div>
        <div className="lg:col-span-4 xl:col-span-4">
          <PaymentStatusBreakdown breakdown={statusBreakdown} />
        </div>
      </div>

      {/* Section 4: All Transactions Section & Toolbar */}
      <div className="rounded-2xl border border-gray-200/80 bg-white p-5 lg:p-6 shadow-xs w-full">
        <PaymentTableToolbar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          activeStatusTab={activeStatusTab}
          onStatusTabChange={setActiveStatusTab}
          categoryFilter={categoryFilter}
          onCategoryFilterChange={setCategoryFilter}
          onExport={handleExport}
        />

        <TransactionsTable
          transactions={transactions}
          totalCount={allCount}
          loading={loading}
          onViewDetail={(id) => void openInvoiceDetail(id)}
        />
      </div>

      {(selectedInvoice || detailLoading) && (
        <InvoiceDetailModal
          invoice={selectedInvoice}
          loading={detailLoading}
          cancelling={cancelling}
          onClose={closeInvoiceDetail}
          onCancelInvoice={handleCancelInvoice}
        />
      )}
    </AdminPageShell>
  );
}
