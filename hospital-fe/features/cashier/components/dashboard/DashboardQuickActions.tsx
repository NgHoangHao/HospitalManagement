'use client';

import Link from 'next/link';
import {
    CreditCard,
    Eye,
    FilePlus2,
    FileText,
} from 'lucide-react';

const actions = [
    {
        label: 'Create Invoice',
        href: '/cashier/invoice-management/create',
        icon: FilePlus2,
    },
    {
        label: 'All Invoices',
        href: '/cashier/invoice-management',
        icon: FileText,
    },
    {
        label: 'Awaiting Cash',
        href: '/cashier/invoice-management?status=AWAITING_CASH',
        icon: CreditCard,
    },
    {
        label: 'Pending Invoices',
        href: '/cashier/invoice-management?status=PENDING',
        icon: Eye,
    },
];

export function DashboardQuickActions() {
    return (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <div className="flex flex-wrap justify-between items-center gap-4">
                {actions.map((action) => {
                    const Icon = action.icon;

                    return (
                        <Link
                            key={action.label}
                            href={action.href}
                            className="flex flex-col items-center gap-3 group flex-1 min-w-[120px]"
                        >
                            <div className="w-12 h-12 rounded-full bg-teal-50 text-teal-600 flex items-center justify-center group-hover:bg-teal-100 transition-colors">
                                <Icon className="w-5 h-5" aria-hidden="true" />
                            </div>

                            <span className="text-sm font-medium text-gray-600 group-hover:text-teal-600 text-center">
                                {action.label}
                            </span>
                        </Link>
                    );
                })}
            </div>
        </div>
    );
}
