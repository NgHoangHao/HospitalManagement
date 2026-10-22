"use client";

import React, { useState } from "react";
import { Sidebar } from "@/components/auth/layout/Sidebar";
import { useSidebarStore } from "@/stores/sidebar-store";
import { DashboardHeader } from "@/components/auth/layout/DashboardHeader";
import { Footer } from "@/components/auth/layout/Footer";
import { PaymentSummaryCards } from "@/admin/components/payments/PaymentSummaryCards";
import { RevenueByDepartmentChart } from "@/admin/components/payments/RevenueByDepartmentChart";
import { PaymentStatusBreakdown } from "@/admin/components/payments/PaymentStatusBreakdown";
import { PaymentTableToolbar } from "@/admin/components/payments/PaymentTableToolbar";
import { TransactionsTable } from "@/admin/components/payments/TransactionsTable";
import { usePayments } from "@/features/admin/hooks/usePayments";
import { cn } from "@/lib/utils";

export default function PaymentsPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const collapsed = useSidebarStore((state) => state.collapsed);

  const {
    metrics,
    departmentRevenue,
    statusBreakdown,
    transactions,
    allCount,
    loading,
    searchQuery,
    setSearchQuery,
    activeStatusTab,
    setActiveStatusTab,
    categoryFilter,
    setCategoryFilter,
    handleExport,
  } = usePayments();

  return (
    <div className="min-h-screen bg-[#FAFCFF] font-sans antialiased text-gray-900 flex flex-col">
      {/* Fixed Left Sidebar */}
      <Sidebar
        className={cn(
          "transition-transform duration-300 ease-in-out z-40",
          sidebarOpen ? "translate-x-0" : "-translate-x-full",
          collapsed ? "lg:-translate-x-full" : "lg:translate-x-0"
        )}
      />

      {/* Main Content Area */}
      <div className={`flex flex-col min-h-screen transition-[padding-left] duration-300 ${collapsed ? "lg:pl-0" : "lg:pl-64"}`}>
        <DashboardHeader onMenuClick={() => setSidebarOpen(true)} />

        <main className="flex-1 p-4 sm:p-6 lg:p-7 max-w-[1600px] w-full mx-auto space-y-5 lg:space-y-6">
          {/* Section 1: Page Header Title & Breadcrumb */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">
                Payment Management
              </h1>
              <p className="text-xs text-gray-500 font-medium">
                Admin / Payments • Monitor hospital billing, department revenue, and transactions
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

            <TransactionsTable
              transactions={transactions}
              totalCount={allCount}
            />
          </div>

          {/* Section 5: Footer */}
          <Footer />
        </main>
      </div>

      {/* Mobile Sidebar Overlay Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-gray-900/40 backdrop-blur-xs lg:hidden transition-opacity"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}
    </div>
  );
}
