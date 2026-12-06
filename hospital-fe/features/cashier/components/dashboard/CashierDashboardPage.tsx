"use client";

import { useDashboard } from "@/features/cashier/hooks/useDashboard";
import { useCurrentUser } from "@/features/auth/hooks/use-current-user";
import { CashierPageShell } from "@/features/cashier/components/layout/CashierPageShell";
import { DashboardStats } from "@/features/cashier/components/dashboard/DashboardStats";
import { CollectionOverviewChart } from "@/features/cashier/components/dashboard/CollectionOverviewChart";
import { PaymentMethodsChart } from "@/features/cashier/components/dashboard/PaymentMethodsChart";
import { RecentInvoicesTable } from "@/features/cashier/components/dashboard/RecentInvoicesTable";
import { TrendingServicesTable } from "@/features/cashier/components/dashboard/TrendingServicesTable";
import { DashboardQuickActions } from "@/features/cashier/components/dashboard/DashboardQuickActions";

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export function CashierDashboardPage() {
  const { data, loading } = useDashboard();
  const { data: currentUser } = useCurrentUser();
  const displayName =
    currentUser?.data?.fullName?.trim().split(" ").slice(-1)[0] || "Cashier";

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
              {getGreeting()}, {displayName}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Here&apos;s what&apos;s happening with billing &amp; payments today
            </p>
          </div>

          {data.error && (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-800"
            >
              {data.error}
            </div>
          )}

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
