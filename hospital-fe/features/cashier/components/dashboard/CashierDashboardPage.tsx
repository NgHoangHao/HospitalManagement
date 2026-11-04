"use client";

import { useDashboard } from "@/features/cashier/hooks/useDashboard";
import { CashierPageShell } from "@/features/cashier/components/layout/CashierPageShell";
import { DashboardStats } from "@/features/cashier/components/dashboard/DashboardStats";
import { CollectionOverviewChart } from "@/features/cashier/components/dashboard/CollectionOverviewChart";
import { PaymentMethodsChart } from "@/features/cashier/components/dashboard/PaymentMethodsChart";
import { RecentInvoicesTable } from "@/features/cashier/components/dashboard/RecentInvoicesTable";
import { TrendingServicesTable } from "@/features/cashier/components/dashboard/TrendingServicesTable";
import { DashboardQuickActions } from "@/features/cashier/components/dashboard/DashboardQuickActions";

export function CashierDashboardPage() {
  const { data, loading } = useDashboard();

  return (
    <CashierPageShell>
      {loading || !data ? (
        <div className="flex min-h-[60vh] items-center justify-center text-sm text-muted-foreground">
          Loading dashboard...
        </div>
      ) : (
        <>
          <div>
            <h1 className="text-2xl font-semibold text-foreground">
              Good morning, Sarah 👋
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Here&apos;s what&apos;s happening today
            </p>
          </div>

          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-medium text-amber-800">
            Collection chart and trending services are sample data: no endpoint
            exists for them yet.
          </div>

          <DashboardStats stats={data.stats} />

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <CollectionOverviewChart data={data.collectionData} />
            <PaymentMethodsChart data={data.paymentMethodsData} />
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <RecentInvoicesTable invoices={data.recentInvoices} />
            <TrendingServicesTable services={data.trendingServices} />
          </div>

          <DashboardQuickActions />
        </>
      )}
    </CashierPageShell>
  );
}
