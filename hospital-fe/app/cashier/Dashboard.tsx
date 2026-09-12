'use client';

import React from 'react';
import {
    Bell, ChevronDown, ArrowUp, Clock,
    FileText, CreditCard, RotateCcw, Eye, BarChart2
} from 'lucide-react';
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell
} from 'recharts';

// --- Mock Data ---

const collectionData = [
    { name: 'Mon', value: 12000 },
    { name: 'Tue', value: 8500 },
    { name: 'Wed', value: 15200 },
    { name: 'Thu', value: 10800 },
    { name: 'Fri', value: 18800 },
    { name: 'Sat', value: 14000 },
    { name: 'Sun', value: 16500 },
];

const paymentMethodsData = [
    { name: 'Cash', value: 40, amount: '$7,980', color: '#0d9488' }, // teal-600
    { name: 'Card', value: 34, amount: '$6,650', color: '#4f46e5' }, // indigo-600
    { name: 'Insurance', value: 16, amount: '$2,770', color: '#f59e0b' }, // amber-500
    { name: 'Online', value: 10, amount: '$1,600', color: '#ec4899' }, // pink-500
];

const recentInvoices = [
    { id: 'INV-2035-0404', patient: 'John Doe', amount: '$165.00', status: 'Paid' },
    { id: 'INV-2035-0437', patient: 'Jane Smith', amount: '$360.00', status: 'Pending' },
    { id: 'INV-2035-0458', patient: 'Robert Brown', amount: '$210.00', status: 'Pending' },
    { id: 'INV-2035-0469', patient: 'Emily Davis', amount: '$300.00', status: 'Overdue' },
];

const trendingServices = [
    { name: 'Consultation', count: 120, revenue: '$12,000' },
    { name: 'Laboratory', count: 95, revenue: '$4,750' },
    { name: 'Radiology', count: 80, revenue: '$6,300' },
    { name: 'Pharmacy', count: 90, revenue: '$3,400' },
    { name: 'Others', count: 45, revenue: '$2,250' },
];

// --- Helper Components ---

const Card = ({ children, className = '' }: { children: React.ReactNode, className?: string }) => (
    <div className={`bg-white rounded-2xl shadow-sm border border-gray-100 p-6 ${className}`}>
        {children}
    </div>
);

const StatusBadge = ({ status }: { status: string }) => {
    const styles: Record<string, string> = {
        'Paid': 'bg-emerald-50 text-emerald-600 font-medium',
        'Pending': 'bg-amber-50 text-amber-600 font-medium',
        'Overdue': 'bg-rose-50 text-rose-600 font-medium',
    };

    return (
        <span className={`px-3 py-1 text-xs rounded-full ${styles[status] || 'bg-gray-50 text-gray-600'}`}>
            {status}
        </span>
    );
};

export default function Dashboard() {
    return (
        <div className="flex-1 bg-[#FAFAFB] min-h-screen p-8 font-sans">

            {/* Header */}
            <header className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-2xl font-semibold text-gray-800">Good morning, Sarah 👋</h1>
                    <p className="text-gray-500 text-sm mt-1">Here's what's happening today</p>
                </div>

                <div className="flex items-center gap-6">
                    <div className="relative cursor-pointer">
                        <Bell className="w-6 h-6 text-gray-500" />
                        <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-rose-500 rounded-full border-2 border-white"></span>
                    </div>

                    <div className="flex items-center gap-3 cursor-pointer">
                        <div className="w-10 h-10 bg-teal-600 text-white rounded-full flex items-center justify-center font-medium">
                            SL
                        </div>
                        <div>
                            <div className="text-sm font-medium text-gray-800">Sarah Lee</div>
                            <div className="text-xs text-gray-500">Cashier</div>
                        </div>
                        <ChevronDown className="w-4 h-4 text-gray-400 ml-1" />
                    </div>
                </div>
            </header>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <Card>
                    <div className="text-sm font-medium text-gray-500 mb-2">Today's Collection</div>
                    <div className="text-3xl font-bold text-gray-800 mb-3">$18,450.00</div>
                    <div className="flex items-center text-sm text-emerald-600 font-medium">
                        <ArrowUp className="w-4 h-4 mr-1" />
                        +12.5% from yesterday
                    </div>
                </Card>

                <Card>
                    <div className="text-sm font-medium text-gray-500 mb-2">Invoices Generated</div>
                    <div className="text-3xl font-bold text-gray-800 mb-3">32</div>
                    <div className="flex items-center text-sm text-emerald-600 font-medium">
                        <ArrowUp className="w-4 h-4 mr-1" />
                        +4 from yesterday
                    </div>
                </Card>

                <Card>
                    <div className="text-sm font-medium text-gray-500 mb-2">Payments Received</div>
                    <div className="text-3xl font-bold text-gray-800 mb-3">28</div>
                    <div className="flex items-center text-sm text-emerald-600 font-medium">
                        <ArrowUp className="w-4 h-4 mr-1" />
                        +6 from yesterday
                    </div>
                </Card>

                <Card>
                    <div className="text-sm font-medium text-gray-500 mb-2">Outstanding Amount</div>
                    <div className="text-3xl font-bold text-gray-800 mb-3">$42,780.00</div>
                    <div className="flex items-center text-sm text-rose-500 font-medium">
                        <Clock className="w-4 h-4 mr-1" />
                        12 Overdue
                    </div>
                </Card>
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
                {/* Collection Overview */}
                <Card className="lg:col-span-2">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-lg font-semibold text-gray-800">Collection Overview</h2>
                        <div className="flex items-center gap-1 text-sm text-gray-500 border border-gray-200 rounded-lg px-3 py-1.5 cursor-pointer hover:bg-gray-50">
                            This Week <ChevronDown className="w-4 h-4" />
                        </div>
                    </div>
                    <div className="h-[250px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={collectionData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={true} horizontal={false} stroke="#f0f0f0" />
                                <XAxis
                                    dataKey="name"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fill: '#9ca3af', fontSize: 12 }}
                                    dy={10}
                                />
                                <YAxis
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fill: '#9ca3af', fontSize: 12 }}
                                    tickFormatter={(value) => `$${value / 1000}k`}
                                />
                                <Tooltip
                                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                    formatter={(value) => [
                                        `$${value ?? 0}`,
                                        'Collection'
                                    ]}
                                />
                                <Line
                                    type="monotone"
                                    dataKey="value"
                                    stroke="#0d9488"
                                    strokeWidth={3}
                                    dot={{ r: 4, strokeWidth: 2, fill: '#fff', stroke: '#0d9488' }}
                                    activeDot={{ r: 6, fill: '#0d9488', stroke: '#fff' }}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </Card>

                {/* Payment Methods */}
                <Card className="lg:col-span-1">
                    <h2 className="text-lg font-semibold text-gray-800 mb-6">Payment Methods</h2>
                    <div className="flex flex-col items-center">
                        <div className="h-[180px] w-full relative mb-4">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={paymentMethodsData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={55}
                                        outerRadius={80}
                                        paddingAngle={5}
                                        dataKey="value"
                                        stroke="none"
                                    >
                                        {paymentMethodsData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                        ))}
                                    </Pie>
                                    <Tooltip
                                        formatter={(value) => [
                                            `${value ?? 0}%`,
                                            'Share'
                                        ]}
                                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                    />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>

                        <div className="w-full space-y-3">
                            {paymentMethodsData.map((method, index) => (
                                <div key={index} className="flex items-center justify-between text-sm">
                                    <div className="flex items-center gap-2">
                                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: method.color }}></span>
                                        <span className="text-gray-600">{method.name}</span>
                                        <span className="text-gray-400">{method.value}%</span>
                                    </div>
                                    <span className="font-semibold text-gray-800">{method.amount}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </Card>
            </div>

            {/* Tables Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
                {/* Recent Invoices */}
                <Card className="lg:col-span-2">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-lg font-semibold text-gray-800">Recent Invoices</h2>
                        <button className="text-sm font-medium text-teal-600 hover:text-teal-700">View All</button>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="text-left text-sm font-medium text-gray-500 border-b border-gray-100">
                                    <th className="pb-3 font-medium">Invoice ID</th>
                                    <th className="pb-3 font-medium">Patient</th>
                                    <th className="pb-3 font-medium">Amount</th>
                                    <th className="pb-3 font-medium">Status</th>
                                </tr>
                            </thead>
                            <tbody className="text-sm divide-y divide-gray-50">
                                {recentInvoices.map((invoice, idx) => (
                                    <tr key={idx} className="hover:bg-gray-50/50 transition-colors">
                                        <td className="py-4">
                                            <a href="#" className="text-teal-600 font-medium hover:underline">{invoice.id}</a>
                                        </td>
                                        <td className="py-4 text-gray-700">{invoice.patient}</td>
                                        <td className="py-4 font-semibold text-gray-800">{invoice.amount}</td>
                                        <td className="py-4">
                                            <StatusBadge status={invoice.status} />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Card>

                {/* Trending Services */}
                <Card className="lg:col-span-1">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-lg font-semibold text-gray-800">Trending Services</h2>
                        <div className="flex items-center gap-1 text-sm text-gray-500 border border-gray-200 rounded-lg px-2 py-1 cursor-pointer hover:bg-gray-50">
                            This Month <ChevronDown className="w-4 h-4" />
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="text-left text-sm text-gray-500 border-b border-gray-100">
                                    <th className="pb-3 font-medium">Service</th>
                                    <th className="pb-3 font-medium">Count</th>
                                    <th className="pb-3 font-medium text-right">Revenue</th>
                                </tr>
                            </thead>
                            <tbody className="text-sm divide-y divide-gray-50">
                                {trendingServices.map((service, idx) => (
                                    <tr key={idx} className="hover:bg-gray-50/50 transition-colors">
                                        <td className="py-3 text-gray-700">{service.name}</td>
                                        <td className="py-3 text-gray-500">{service.count}</td>
                                        <td className="py-3 font-semibold text-gray-800 text-right">{service.revenue}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Card>
            </div>

            {/* Quick Actions */}
            <Card>
                <div className="flex flex-wrap justify-between items-center gap-4">

                    <button className="flex flex-col items-center gap-3 group flex-1 min-w-[120px]">
                        <div className="w-12 h-12 rounded-full bg-teal-50 text-teal-600 flex items-center justify-center group-hover:bg-teal-100 transition-colors">
                            <FileText className="w-5 h-5" />
                        </div>
                        <span className="text-sm font-medium text-gray-600 group-hover:text-teal-600 transition-colors text-center">Generate Invoice</span>
                    </button>

                    <button className="flex flex-col items-center gap-3 group flex-1 min-w-[120px]">
                        <div className="w-12 h-12 rounded-full bg-teal-50 text-teal-600 flex items-center justify-center group-hover:bg-teal-100 transition-colors">
                            <CreditCard className="w-5 h-5" />
                        </div>
                        <span className="text-sm font-medium text-gray-600 group-hover:text-teal-600 transition-colors text-center">Receive Payment</span>
                    </button>

                    <button className="flex flex-col items-center gap-3 group flex-1 min-w-[120px]">
                        <div className="w-12 h-12 rounded-full bg-teal-50 text-teal-600 flex items-center justify-center group-hover:bg-teal-100 transition-colors">
                            <RotateCcw className="w-5 h-5" />
                        </div>
                        <span className="text-sm font-medium text-gray-600 group-hover:text-teal-600 transition-colors text-center">Refund Payment</span>
                    </button>

                    <button className="flex flex-col items-center gap-3 group flex-1 min-w-[120px]">
                        <div className="w-12 h-12 rounded-full bg-teal-50 text-teal-600 flex items-center justify-center group-hover:bg-teal-100 transition-colors">
                            <Eye className="w-5 h-5" />
                        </div>
                        <span className="text-sm font-medium text-gray-600 group-hover:text-teal-600 transition-colors text-center">Check Outstanding</span>
                    </button>

                    <button className="flex flex-col items-center gap-3 group flex-1 min-w-[120px]">
                        <div className="w-12 h-12 rounded-full bg-teal-50 text-teal-600 flex items-center justify-center group-hover:bg-teal-100 transition-colors">
                            <BarChart2 className="w-5 h-5" />
                        </div>
                        <span className="text-sm font-medium text-gray-600 group-hover:text-teal-600 transition-colors text-center">End of Day Report</span>
                    </button>

                </div>
            </Card>

        </div>
    );
}