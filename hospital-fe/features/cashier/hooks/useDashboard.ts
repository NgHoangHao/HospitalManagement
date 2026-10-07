'use client';

import { useEffect, useState } from 'react';
import { dashboardService } from '@/features/cashier/services/dashboard.service';

interface DashboardData {
    stats: Awaited<
        ReturnType<typeof dashboardService.getDashboardData>
    >['stats'];

    collectionData: Awaited<
        ReturnType<typeof dashboardService.getDashboardData>
    >['collectionData'];

    paymentMethodsData: Awaited<
        ReturnType<typeof dashboardService.getDashboardData>
    >['paymentMethodsData'];

    recentInvoices: Awaited<
        ReturnType<typeof dashboardService.getDashboardData>
    >['recentInvoices'];

    trendingServices: Awaited<
        ReturnType<typeof dashboardService.getDashboardData>
    >['trendingServices'];
}

export function useDashboard() {
    const [data, setData] =
        useState<DashboardData | null>(null);

    const [loading, setLoading] =
        useState(true);

    useEffect(() => {
        const loadDashboard = async () => {
            try {
                const dashboardData =
                    await dashboardService.getDashboardData();

                setData(dashboardData);
            } finally {
                setLoading(false);
            }
        };

        loadDashboard();
    }, []);

    return {
        data,
        loading,
    };
}