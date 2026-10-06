import {
    CollectionData,
    DashboardStat,
    PaymentMethod,
    RecentInvoice,
    TrendingService,
} from '@/features/cashier/types/dashboard';

export const dashboardStats: DashboardStat[] = [
    {
        title: "Today's Collection",
        value: '$18,450.00',
        change: '+12.5% from yesterday',
        type: 'increase',
    },
    {
        title: 'Invoices Generated',
        value: '32',
        change: '+4 from yesterday',
        type: 'increase',
    },
    {
        title: 'Payments Received',
        value: '28',
        change: '+6 from yesterday',
        type: 'increase',
    },
    {
        title: 'Outstanding Amount',
        value: '$42,780.00',
        change: '12 Overdue',
        type: 'overdue',
    },
];

export const collectionData: CollectionData[] = [
    { name: 'Mon', value: 12000 },
    { name: 'Tue', value: 8500 },
    { name: 'Wed', value: 15200 },
    { name: 'Thu', value: 10800 },
    { name: 'Fri', value: 18800 },
    { name: 'Sat', value: 14000 },
    { name: 'Sun', value: 16500 },
];

export const paymentMethodsData: PaymentMethod[] = [
    {
        name: 'Cash',
        value: 40,
        amount: '$7,980',
        color: '#0d9488',
    },
    {
        name: 'Card',
        value: 34,
        amount: '$6,650',
        color: '#4f46e5',
    },
    {
        name: 'Insurance',
        value: 16,
        amount: '$2,770',
        color: '#f59e0b',
    },
    {
        name: 'Online',
        value: 10,
        amount: '$1,600',
        color: '#ec4899',
    },
];

export const recentInvoices: RecentInvoice[] = [
    {
        id: 'INV-2035-0404',
        patient: 'John Doe',
        amount: '$165.00',
        status: 'Paid',
    },
    {
        id: 'INV-2035-0437',
        patient: 'Jane Smith',
        amount: '$360.00',
        status: 'Pending',
    },
    {
        id: 'INV-2035-0458',
        patient: 'Robert Brown',
        amount: '$210.00',
        status: 'Pending',
    },
    {
        id: 'INV-2035-0469',
        patient: 'Emily Davis',
        amount: '$300.00',
        status: 'Overdue',
    },
];

export const trendingServices: TrendingService[] = [
    {
        name: 'Consultation',
        count: 120,
        revenue: '$12,000',
    },
    {
        name: 'Laboratory',
        count: 95,
        revenue: '$4,750',
    },
    {
        name: 'Radiology',
        count: 80,
        revenue: '$6,300',
    },
    {
        name: 'Pharmacy',
        count: 90,
        revenue: '$3,400',
    },
    {
        name: 'Others',
        count: 45,
        revenue: '$2,250',
    },
];