import {
    collectionData,
    recentInvoices,
    trendingServices,
} from '@/features/cashier/data/mock/dashboard';
import { invoiceService } from '@/features/cashier/services/invoice.service';
import { formatCurrency } from '@/features/cashier/types/invoice';
import {
    DashboardStat,
    PaymentMethod,
} from '@/features/cashier/types/dashboard';

const METHOD_COLORS: Record<string, string> = {
    CASH: '#149f87',
    BANK_TRANSFER: '#3b82f6',
    CREDIT_CARD: '#f59e0b',
};

/**
 * Cashier dashboard.
 *
 * Stats and the payment-method split come from GET /invoices/stats. The daily collection
 * chart and the trending-services table have no endpoint yet, so those two widgets stay
 * on sample data and are labelled as such in the UI.
 */
export const dashboardService = {
    async getDashboardData() {
        let stats: DashboardStat[] = [];
        let paymentMethodsData: PaymentMethod[] = [];
        let error: string | null = null;

        try {
            const api = await invoiceService.getStats();

            stats = [
                {
                    title: 'Total invoices',
                    value: String(api.totalInvoices ?? 0),
                    change: `${api.paidInvoices ?? 0} paid`,
                    type: 'increase',
                },
                {
                    title: 'Collected today',
                    value: formatCurrency(api.collectedToday),
                    change: 'Since midnight',
                    type: 'increase',
                },
                {
                    title: 'Outstanding',
                    value: formatCurrency(api.totalOutstanding),
                    change: `${api.pendingInvoices ?? 0} open`,
                    type: 'overdue',
                },
                {
                    title: 'Cancelled',
                    value: String(api.cancelledInvoices ?? 0),
                    change: 'All time',
                    type: 'overdue',
                },
            ];

            const totalPaid = api.paymentMethods.reduce((sum, row) => sum + (row.amount ?? 0), 0);
            paymentMethodsData = api.paymentMethods.map((row) => ({
                name: row.paymentMethod,
                value: totalPaid > 0 ? Math.round(((row.amount ?? 0) / totalPaid) * 100) : 0,
                amount: formatCurrency(row.amount),
                color: METHOD_COLORS[row.paymentMethod] ?? '#94a3b8',
            }));
        } catch (err) {
            error = err instanceof Error ? err.message : 'Failed to load invoice statistics';
        }

        return {
            stats,
            collectionData,
            paymentMethodsData,
            recentInvoices,
            trendingServices,
            error,
        };
    },
};
