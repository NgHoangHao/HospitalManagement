'use client';

import { useEffect, useState } from 'react';
import { dashboardService } from '@/features/cashier/services/dashboard.service';

type DashboardData = Awaited<ReturnType<typeof dashboardService.getDashboardData>>;

export function useDashboard() {
    const [data, setData] = useState<DashboardData | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let cancelled = false;
        const loadDashboard = async () => {
            try {
                const dashboardData = await dashboardService.getDashboardData();
                if (!cancelled) {
                    setData(dashboardData);
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        loadDashboard();
        return () => {
            cancelled = true;
        };
    }, []);

    return {
        data,
        loading,
    };
}
