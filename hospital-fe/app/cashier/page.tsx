'use client';

import {
    Bell,
    ChevronDown,
} from 'lucide-react';

import { useDashboard } from '@/src/cashier/hooks/useDashboard';

import { DashboardStats } from '@/components/cashier/dashboard/DashboardStats';
import { CollectionOverviewChart } from '@/components/cashier/dashboard/CollectionOverviewChart';
import { PaymentMethodsChart } from '@/components/cashier/dashboard/PaymentMethodsChart';
import { RecentInvoicesTable } from '@/components/cashier/dashboard/RecentInvoicesTable';
import { TrendingServicesTable } from '@/components/cashier/dashboard/TrendingServicesTable';
import { DashboardQuickActions } from '@/components/cashier/dashboard/DashboardQuickActions';

export default function DashboardPage() {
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
        <div className="flex-1 bg-[#FAFAFB] min-h-screen p-8 font-sans">

            {/* Header */}
            <header className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-2xl font-semibold text-gray-800">
                        Good morning, Sarah 👋
                    </h1>

                    <p className="text-gray-500 text-sm mt-1">
                        Here's what's happening today
                    </p>
                </div>

                <div className="flex items-center gap-6">

                    <button
                        aria-label="Notifications"
                        className="relative"
                    >
                        <Bell className="w-6 h-6 text-gray-500" />

                        <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-rose-500 rounded-full border-2 border-white" />
                    </button>

                    <button className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-teal-600 text-white rounded-full flex items-center justify-center font-medium">
                            SL
                        </div>

                        <div className="text-left">
                            <div className="text-sm font-medium text-gray-800">
                                Sarah Lee
                            </div>

                            <div className="text-xs text-gray-500">
                                Cashier
                            </div>
                        </div>

                        <ChevronDown className="w-4 h-4 text-gray-400" />
                    </button>

                </div>
            </header>

            {/* Stats */}
            <DashboardStats
                stats={data.stats}
            />

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
                <CollectionOverviewChart
                    data={data.collectionData}
                />

                <PaymentMethodsChart
                    data={data.paymentMethodsData}
                />
            </div>

            {/* Tables */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
                <RecentInvoicesTable
                    invoices={data.recentInvoices}
                />

                <TrendingServicesTable
                    services={data.trendingServices}
                />
            </div>

            {/* Quick Actions */}
            <DashboardQuickActions />

        </div>
    );
}