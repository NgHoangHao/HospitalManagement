import {
    collectionData,
    dashboardStats,
    paymentMethodsData,
    recentInvoices,
    trendingServices,
} from '@/features/cashier/data/mock/dashboard';

export const dashboardService = {
    async getDashboardData() {
        return {
            stats: dashboardStats,
            collectionData,
            paymentMethodsData,
            recentInvoices,
            trendingServices,
        };
    },
};