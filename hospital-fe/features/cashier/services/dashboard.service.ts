import { invoiceService } from '@/features/cashier/services/invoice.service';
import { formatCurrency } from '@/features/cashier/types/invoice';
import {
    CollectionData,
    DashboardStat,
    PaymentMethod,
    RecentInvoice,
    TrendingService,
} from '@/features/cashier/types/dashboard';

const METHOD_COLORS: Record<string, string> = {
    CASH: '#149f87',
    BANK_TRANSFER: '#3b82f6',
    CREDIT_CARD: '#f59e0b',
};

const METHOD_LABELS: Record<string, string> = {
    CASH: 'Cash',
    BANK_TRANSFER: 'Bank Transfer',
    CREDIT_CARD: 'Credit Card',
};

function formatDayLabel(isoDate: string): string {
    const date = new Date(`${isoDate}T00:00:00`);
    if (Number.isNaN(date.getTime())) return isoDate;
    return date.toLocaleDateString('en-US', { weekday: 'short' });
}

/**
 * Cashier dashboard service — backed 100% by real BE endpoints:
 * - GET /api/v1/invoices/stats (KPIs, payment methods, 7-day collection, trending services)
 * - POST /api/v1/invoices/page (latest 5 invoices)
 */
export const dashboardService = {
    async getDashboardData() {
        let stats: DashboardStat[] = [];
        let collectionData: CollectionData[] = [];
        let paymentMethodsData: PaymentMethod[] = [];
        let recentInvoices: RecentInvoice[] = [];
        let trendingServices: TrendingService[] = [];
        let error: string | null = null;

        try {
            const [api, recentPage] = await Promise.all([
                invoiceService.getStats(),
                invoiceService.getPage({ page: 1, size: 5 }),
            ]);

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

            collectionData = (api.dailyCollections ?? []).map((point) => ({
                name: formatDayLabel(point.date),
                value: Number(point.amount ?? 0),
            }));

            const totalPaid = api.paymentMethods.reduce(
                (sum, row) => sum + Number(row.amount ?? 0),
                0
            );
            paymentMethodsData = api.paymentMethods.map((row) => ({
                name: METHOD_LABELS[row.paymentMethod] ?? row.paymentMethod,
                value:
                    totalPaid > 0
                        ? Math.round((Number(row.amount ?? 0) / totalPaid) * 100)
                        : 0,
                amount: formatCurrency(row.amount),
                color: METHOD_COLORS[row.paymentMethod] ?? '#94a3b8',
            }));

            recentInvoices = (recentPage.data ?? []).map((inv) => ({
                id: inv.id,
                code: inv.invoiceCode ?? inv.id.slice(0, 8),
                patient: inv.patient,
                amount: inv.amount,
                status: inv.status,
            }));

            trendingServices = (api.trendingServices ?? []).map((svc) => ({
                name: svc.serviceName,
                count: Number(svc.count ?? 0),
                revenue: formatCurrency(svc.revenue),
            }));
        } catch (err) {
            error =
                err instanceof Error
                    ? err.message
                    : 'Failed to load cashier dashboard data';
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
