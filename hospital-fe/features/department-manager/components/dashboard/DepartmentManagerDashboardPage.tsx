'use client';

import React from 'react';
import { useDashboard } from '@/features/cashier/hooks/useDashboard';

import { DashboardStats } from '@/features/cashier/components/dashboard/DashboardStats';
import { CollectionOverviewChart } from '@/features/cashier/components/dashboard/CollectionOverviewChart';
import { PaymentMethodsChart } from '@/features/cashier/components/dashboard/PaymentMethodsChart';
import { RecentInvoicesTable } from '@/features/cashier/components/dashboard/RecentInvoicesTable';
import { TrendingServicesTable } from '@/features/cashier/components/dashboard/TrendingServicesTable';
import { DashboardQuickActions } from '@/features/cashier/components/dashboard/DashboardQuickActions';
import { DepartmentManagerPageShell } from '@/features/department-manager/components/layout/DepartmentManagerPageShell';

export function DepartmentManagerDashboardPage() {
    const {
        data,
        loading,
    } = useDashboard();

    if (loading || !data) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                Loading dashboard...
            </div>
        );
    }

    return (
        <DepartmentManagerPageShell>
            <div className="mb-8">
                <h1 className="text-2xl font-semibold text-gray-800">
                    Good morning, Sarah 👋
                </h1>
                <p className="text-gray-500 text-sm mt-1">
                    Here&apos;s what&apos;s happening today
                </p>
            </div>

            <DashboardStats
                stats={data.stats}
            />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
                <CollectionOverviewChart
                    data={data.collectionData}
                />

                <PaymentMethodsChart
                    data={data.paymentMethodsData}
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
                <RecentInvoicesTable
                    invoices={data.recentInvoices}
                />

                <TrendingServicesTable
                    services={data.trendingServices}
                />
            </div>

            <DashboardQuickActions />
        </DepartmentManagerPageShell>
    );
}
