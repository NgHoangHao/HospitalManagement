'use client';

import React, { useState } from 'react';
import { useDashboard } from '@/features/cashier/hooks/useDashboard';

import { DashboardStats } from '@/cashier/components/dashboard/DashboardStats';
import { CollectionOverviewChart } from '@/cashier/components/dashboard/CollectionOverviewChart';
import { PaymentMethodsChart } from '@/cashier/components/dashboard/PaymentMethodsChart';
import { RecentInvoicesTable } from '@/cashier/components/dashboard/RecentInvoicesTable';
import { TrendingServicesTable } from '@/cashier/components/dashboard/TrendingServicesTable';
import { DashboardQuickActions } from '@/cashier/components/dashboard/DashboardQuickActions';
import { Sidebar } from '@/components/cashier/layout/Sidebar';
import { DashboardHeader } from '@/components/cashier/layout/Header';
import { Footer } from '@/components/cashier/layout/Footer';

export default function DashboardPage() {
    const {
        data,
        loading,
    } = useDashboard();
    
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    if (loading || !data) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                Loading dashboard...
            </div>
        );
    }

    return (
        <div className="flex min-h-screen bg-[#FAFAFB] font-sans">
            <Sidebar className={`lg:block ${mobileMenuOpen ? 'block' : 'hidden'}`} />
            
            <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
                <DashboardHeader onMenuClick={() => setMobileMenuOpen(!mobileMenuOpen)} />

                <main className="flex-1 p-4 lg:p-8">
                    <div className="mb-8">
                        <h1 className="text-2xl font-semibold text-gray-800">
                            Good morning, Sarah 👋
                        </h1>
                        <p className="text-gray-500 text-sm mt-1">
                            Here's what's happening today
                        </p>
                    </div>

                    <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-medium text-amber-800">
                        Collection chart and trending services are sample data: no endpoint exists for them yet.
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
                </main>
                
                <div className="px-4 lg:px-8 pb-8">
                    <Footer />
                </div>
            </div>
        </div>
    );
}