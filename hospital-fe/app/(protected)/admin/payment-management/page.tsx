"use client";

import React from "react";
import { PaymentSummaryCards } from "@/features/admin/components/payments/PaymentSummaryCards";
import { RevenueByDepartmentChart } from "@/features/admin/components/payments/RevenueByDepartmentChart";
import { PaymentStatusBreakdown } from "@/features/admin/components/payments/PaymentStatusBreakdown";
import { PaymentTableToolbar } from "@/features/admin/components/payments/PaymentTableToolbar";
import { TransactionsTable } from "@/features/admin/components/payments/TransactionsTable";
import { AdminPageShell } from "@/features/admin/components/layout/AdminPageShell";
import { usePayments } from "@/features/admin/hooks/usePayments";

export default function PaymentsPage() {
  const {
    metrics,
    departmentRevenue,
    statusBreakdown,
    transactions,
    allCount,
    searchQuery,
    setSearchQuery,
    activeStatusTab,
    setActiveStatusTab,
    categoryFilter,
    setCategoryFilter,
    handleExport,
  } = usePayments();

  return (
    <AdminPageShell>
      {/* Data source notice: the backend has no invoice list/stats endpoint yet. */}
      <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-medium text-amber-800">
        Sample data: billing statistics are not yet served by the API (only invoice creation and QR codes exist).
      </div>
`r`n      {/* Section 1: Page Header Title & Breadcrumb */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">
            Payment Management
          </h1>
          <p className="text-xs text-gray-500 font-medium">
            Admin / Payments - Monitor hospital billing, department revenue, and transactions
          </p>
        </div>
      </div>

      {/* Section 2: Top Summary Metric Cards (4 Columns) */}
      <PaymentSummaryCards metrics={metrics} />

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

        <TransactionsTable transactions={transactions} totalCount={allCount} />
      </div>
    </AdminPageShell>
  );
}
